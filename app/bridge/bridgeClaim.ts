// Claim on Ethereum (Octra -> Ethereum direction), ported from the
// upstream webcli bridge (webcli-bridge/static/bridge.js):
// buildClaimCalldata, claimCalldataMatches, historyClaim,
// historyCheckOne and recoveryFetch — cross-checked against the
// Flutter wallet core (octra-work/lib/rpc.dart bridgeSignerCall,
// lib/wallet.dart refreshBridgeEntry), which talks to the same
// service.
//
// How the claim works (recon, from the code — nothing invented):
//
//  1. Locking OCT in the wallet app sends a `lock_to_eth` call to the
//     bridge vault naming the Ethereum recipient. The lock lands in
//     an Octra epoch; the epoch is read back from the lock
//     transaction (octra_transaction -> epoch).
//  2. A bridge signer/relayer service watches epochs and publishes a
//     signed bridge header per epoch. Claim data comes from that
//     service (JSON-RPC, https://relayer-002838819188.octra.network —
//     webcli proxies it at /api/bridge/signer, the wallet core calls
//     it directly):
//       bridgeHeader(epoch)          -> { message_count, ... }
//       bridgeMessagesByEpoch(epoch) -> the epoch's lock messages
//       bridgeClaimCalldata(epoch, leaf_index)
//                                    -> verifyAndMint calldata for
//                                       one message (Merkle proof +
//                                       validator-signed header)
//  3. The claim is an ordinary Ethereum transaction: that calldata
//     sent to the bridge contract (selector 0x5d5158ed,
//     verifyAndMint). The wOCT is minted to the recipient encoded in
//     the calldata — the caller only pays the gas. webcli validates
//     the calldata locally (claimCalldataMatches) and simulates with
//     eth_call before sending; this port does the same.
//  4. Locks the user no longer has a reference for are recovered from
//     the relayer's public recovery feed (recovery.json, keyed by
//     recipient address) — webcli's recoveryFetch.
//
// The Flutter wallet, notably, never submits this transaction: it
// marks entries "claimable" and leaves the claim to an EVM wallet.
// This panel is that EVM-wallet step.

import { OCTRA_RPC_URL, type FetchFn } from './claim';
import { ETH_BRIDGE } from './bridgeBack';

export const SIGNER_URL = 'https://relayer-002838819188.octra.network';
export const RECOVERY_URL = `${SIGNER_URL}/recovery.json`;
export const VERIFY_AND_MINT_SELECTOR = '0x5d5158ed';

/* ── Signer / relayer JSON-RPC ─────────────────────────────────────── */

let signerId = 0;

/** One JSON-RPC call to the bridge signer service. Returns the
 *  result, or null on any failure (the wallet core's bridgeSignerCall
 *  has the same contract). */
export async function signerCall(
  method: string,
  params: unknown[],
  fetchFn: FetchFn = fetch,
): Promise<unknown> {
  try {
    const res = await fetchFn(SIGNER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method, params, id: ++signerId }),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: unknown } | null;
    if (!body || body.result === undefined || body.result === null) return null;
    return body.result;
  } catch {
    return null;
  }
}

export interface BridgeHeader {
  messageCount: number;
  raw: Record<string, unknown>;
}

/** bridgeHeader(epoch) — null while the signer is unreachable. */
export async function fetchBridgeHeader(
  epoch: number,
  fetchFn: FetchFn = fetch,
): Promise<BridgeHeader | null> {
  const result = await signerCall('bridgeHeader', [epoch], fetchFn);
  if (!result || typeof result !== 'object') return null;
  const raw = result as Record<string, unknown>;
  const count = Number.parseInt(String(raw.message_count ?? '0'), 10) || 0;
  return { messageCount: count, raw };
}

/* ── Epoch resolution from the Octra lock transaction ──────────────── */

/** The epoch a lock landed in, from its Octra tx hash — mirrors the
 *  wallet core's refreshBridgeEntry (octra_transaction, epoch read
 *  from result / result.tx / result.transaction). Null while the tx
 *  is not finalized or the node is unreachable. */
export async function resolveEpochFromLockTx(
  lockTxHash: string,
  fetchFn: FetchFn = fetch,
): Promise<number | null> {
  try {
    const res = await fetchFn(OCTRA_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'octra_transaction',
        params: [lockTxHash],
      }),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: unknown } | null;
    const result = body?.result as Record<string, unknown> | null;
    if (!result || typeof result !== 'object') return null;
    const pick = (o: unknown): unknown =>
      o && typeof o === 'object' ? (o as Record<string, unknown>).epoch : undefined;
    const epoch = result.epoch ?? pick(result.tx) ?? pick(result.transaction);
    const n = typeof epoch === 'number' ? epoch : Number.parseInt(String(epoch ?? ''), 10);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/* ── Claim calldata: validation + assembly (webcli ports) ─────────── */

export interface BridgeMessage {
  recipient: string;
  amount: string;
  leaf_index: number;
  message_id?: string;
  [key: string]: unknown;
}

export interface ClaimData {
  calldata: string;
  epochId: number;
  message: BridgeMessage;
}

/** webcli claimCalldataMatches, verbatim: the calldata must be a
 *  verifyAndMint call whose words encode exactly this epoch,
 *  recipient, amount and leaf index, with a well-formed siblings
 *  array — anything else from the signer is rejected. */
export function claimCalldataMatches(
  calldata: unknown,
  epochId: number,
  recipient: string,
  rawAmt: string,
  leafIndex: number,
): boolean {
  if (typeof calldata !== 'string' || !/^0x[0-9a-fA-F]+$/.test(calldata)) return false;
  if (calldata.slice(0, 10).toLowerCase() !== VERIFY_AND_MINT_SELECTOR) return false;
  if (!Number.isSafeInteger(epochId) || epochId <= 0) return false;
  if (!Number.isSafeInteger(leafIndex) || leafIndex < 0 || leafIndex > 0xffffffff) return false;
  if (!/^0x[0-9a-fA-F]{40}$/.test(recipient) || !/^[1-9]\d{0,38}$/.test(String(rawAmt))) return false;
  const payload = calldata.slice(10);
  const word = (index: number) => payload.slice(index * 64, (index + 1) * 64);
  if (payload.length < 14 * 64 || payload.length % 64 !== 0) return false;
  try {
    const siblingsOffset = BigInt('0x' + word(11));
    const siblingsCount = BigInt('0x' + word(13));
    const expectedWords = BigInt(14) + siblingsCount;
    const encodedRecipient = '0x' + word(8).slice(24);
    return (
      siblingsOffset === BigInt(13 * 32) &&
      siblingsCount <= BigInt(64) &&
      BigInt(payload.length) === expectedWords * BigInt(64) &&
      BigInt('0x' + word(0)) === BigInt(epochId) &&
      encodedRecipient.toLowerCase() === recipient.toLowerCase() &&
      BigInt('0x' + word(9)) === BigInt(rawAmt) &&
      BigInt('0x' + word(12)) === BigInt(leafIndex)
    );
  } catch {
    return false;
  }
}

/** webcli buildClaimCalldata: find this recipient + amount among the
 *  epoch's bridge messages, ask the signer for that leaf's claim
 *  calldata, and accept it only if it validates locally. */
export async function buildClaimCalldata(
  epochId: number,
  recipient: string,
  rawAmt: string,
  fetchFn: FetchFn = fetch,
): Promise<ClaimData | null> {
  try {
    const msgResult = await signerCall('bridgeMessagesByEpoch', [epochId], fetchFn);
    const messages = (msgResult as { messages?: unknown } | null)?.messages;
    if (!Array.isArray(messages)) return null;
    const myMsg = messages.find(
      (m): m is BridgeMessage =>
        !!m &&
        typeof m === 'object' &&
        typeof (m as BridgeMessage).recipient === 'string' &&
        (m as BridgeMessage).recipient.toLowerCase() === recipient.toLowerCase() &&
        String((m as BridgeMessage).amount) === String(rawAmt),
    );
    if (!myMsg) return null;
    const cdResult = await signerCall(
      'bridgeClaimCalldata',
      [epochId, myMsg.leaf_index],
      fetchFn,
    );
    const calldata = (cdResult as { calldata?: unknown } | null)?.calldata;
    const leafIndex = Number(myMsg.leaf_index);
    if (claimCalldataMatches(calldata, epochId, recipient, rawAmt, leafIndex)) {
      return { calldata: calldata as string, epochId, message: myMsg };
    }
    return null;
  } catch {
    return null;
  }
}

/* ── Simulation error classification (webcli historyClaim /
 *      historyCheckOne revert-selector table) ─────────────────────── */

export type SimOutcome =
  | 'ok'
  | 'already-claimed' // 0xb5a78004 / "already" / "replay"
  | 'unknown-header' //  0xa2ad39b9
  | 'cap-exceeded' //    0xa4875a49
  | 'invalid-proof' //   0x09bde339
  | 'revert';

export function classifySimError(err: unknown): { outcome: SimOutcome; message: string } {
  const e = err as { message?: unknown; data?: unknown } | null;
  const m = e && typeof e.message === 'string' ? e.message : String(err ?? '');
  const dRaw = e?.data;
  const d =
    typeof dRaw === 'string'
      ? dRaw
      : dRaw && typeof dRaw === 'object'
        ? String(
            (dRaw as { data?: unknown }).data ??
              (dRaw as { originalError?: { data?: unknown } }).originalError?.data ??
              '',
          )
        : '';
  const ml = m.toLowerCase();
  if (ml.includes('already') || ml.includes('replay') || d === '0xb5a78004' || m.includes('0xb5a78004')) {
    return { outcome: 'already-claimed', message: m };
  }
  if (d === '0xa2ad39b9' || m.includes('0xa2ad39b9')) {
    return { outcome: 'unknown-header', message: 'header not yet on ethereum' };
  }
  if (d === '0xa4875a49' || m.includes('0xa4875a49')) {
    return { outcome: 'cap-exceeded', message: 'bridge mint cap too low for this amount' };
  }
  if (d === '0x09bde339' || m.includes('0x09bde339')) {
    return { outcome: 'invalid-proof', message: 'merkle proof invalid (signer out of sync)' };
  }
  return { outcome: 'revert', message: m };
}

/* ── Recovery feed (webcli recoveryFetch parsing rules) ───────────── */

export interface RecoveryEntry {
  messageId: string;
  epoch: number;
  amountRaw: string;
  lockTxHash: string;
  lockedAt: number;
}

/** The relayer's public recovery feed: unclaimed locks grouped by
 *  recipient. Parsing follows webcli's recoveryFetch exactly —
 *  entries with a bad message id, epoch or amount are skipped. */
export async function fetchRecoveryEntries(
  ethAddress: string,
  fetchFn: FetchFn = fetch,
): Promise<RecoveryEntry[] | null> {
  try {
    const resp = await fetchFn(RECOVERY_URL, { method: 'GET', cache: 'no-store' });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      by_recipient?: Record<string, unknown>;
    } | null;
    const by = data && data.by_recipient ? data.by_recipient : {};
    const bucket = by[ethAddress.toLowerCase()] || by[ethAddress] || [];
    if (!Array.isArray(bucket)) return [];
    const out: RecoveryEntry[] = [];
    for (const m of bucket.slice(0, 100)) {
      if (!m || typeof m !== 'object') continue;
      const rec = m as Record<string, unknown>;
      const mid =
        typeof rec.message_id === 'string' && /^0x[0-9a-fA-F]{64}$/.test(rec.message_id)
          ? rec.message_id
          : '';
      const ep = typeof rec.epoch === 'number' ? rec.epoch : Number.parseInt(String(rec.epoch), 10);
      const amtRaw = String(rec.amount_raw || '');
      if (!Number.isSafeInteger(ep) || ep <= 0 || !/^[1-9]\d{0,38}$/.test(amtRaw)) continue;
      const foundAt = Number(rec.found_at);
      const lockedAt = Number.isSafeInteger(foundAt) && foundAt > 0 ? foundAt * 1000 : Date.now();
      const txHash =
        typeof rec.tx_hash === 'string' && /^[0-9a-fA-F]{64}$/.test(rec.tx_hash)
          ? rec.tx_hash
          : '';
      out.push({ messageId: mid, epoch: ep, amountRaw: amtRaw, lockTxHash: txHash, lockedAt });
    }
    return out;
  } catch {
    return null;
  }
}

/* ── Claim-panel entry store ───────────────────────────────────────── */

export type LockStatus =
  | 'pending_header'
  | 'claimable'
  | 'claiming'
  | 'claimed';

export interface LockEntry {
  id: string;
  /** Octra lock tx hash (bare hex, no 0x); may be '' for recovered
   *  entries whose feed record carried no hash. */
  lockTxHash: string;
  epoch: number | null;
  /** Ethereum recipient the wOCT will be minted to. */
  recipient: string;
  /** micro-OCT integer string */
  amountRaw: string;
  status: LockStatus;
  claimTxHash: string | null;
  messageId: string;
  recovered: boolean;
  createdAt: number;
  lastChecked: number | null;
  lastError: string | null;
}

export const LOCK_STORAGE_KEY = 'octrawallet_bridge_locks_v1';
export const MAX_LOCK_ENTRIES = 50;

export function loadLockEntries(): LockEntry[] {
  try {
    const raw = localStorage.getItem(LOCK_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as LockEntry[];
    return Array.isArray(arr) ? arr.filter((e) => e && e.recipient && e.amountRaw) : [];
  } catch {
    return [];
  }
}

export function saveLockEntries(entries: LockEntry[]): void {
  try {
    localStorage.setItem(
      LOCK_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_LOCK_ENTRIES)),
    );
  } catch {
    /* storage full/blocked — state continues in memory */
  }
}

/** Simulate a claim exactly as webcli does before sending: an
 *  eth_call of the claim calldata against the bridge contract. */
export async function simulateClaim(
  provider: { request(args: { method: string; params?: unknown[] }): Promise<unknown> },
  from: string,
  calldata: string,
): Promise<{ outcome: SimOutcome; message: string }> {
  try {
    await provider.request({
      method: 'eth_call',
      params: [{ from, to: ETH_BRIDGE, data: calldata }, 'latest'],
    });
    return { outcome: 'ok', message: '' };
  } catch (err) {
    return classifySimError(err);
  }
}
