// Bridge claim tracking (Ethereum -> Octra), ported from the webcli
// bridge claim build (webcli-bridge/static/bridge.js: checkBurn,
// decodeBurnCalldata, fetchBurnReceipt, historyCheckE2o /
// lazyBalanceBefore) and the Flutter core's refreshBridgeBackEntry
// (octra-work/lib/wallet.dart).
//
// The flow: a user burns wOCT on Ethereum through the bridge
// contract; the OCT unlock on Octra is automatic (~2 min) — there is
// no claim transaction. This module only *tracks* a burn: it verifies
// the Ethereum receipt over the public ETH RPC and watches the
// recipient's Octra balance (octra_balance on the mainnet gateway)
// until the unlock lands.
//
// Amounts are handled as micro-OCT integer strings (6 decimals) and
// compared with BigInt — the same exact-integer discipline as webcli.
// The one place floats appear in the wallet core (human OCT doubles
// in refreshBridgeBackEntry) is replaced by decimal-string parsing
// of the same octra_balance result.

export const ETH_RPC_URL = 'https://ethereum-rpc.publicnode.com';
export const OCTRA_RPC_URL = 'https://octra.network/rpc';
export const ETH_BRIDGE = '0xE7eD69b852fd2a1406080B26A37e8E04e7dA4caE';
export const BURN_SELECTOR = '0xe3e3aed0';
export const OCT_DECIMALS = 6;

const MICRO = BigInt(1000000);
const AGED_SECONDS = 600; // unlock window (~2 min) long past

export type FetchFn = typeof fetch;

/* ── Shared tracked-burn store ───────────────────────────────────────
 * One localStorage store for every burn tracked on this page: burns
 * made in the bridge-back panel and burns added by hash in the
 * transfer-status tracker land in the same list, in the same shape. */

export const CLAIM_STORAGE_KEY = 'octrawallet_bridge_claims_v1';
export const CLAIMS_UPDATED_EVENT = 'octrawallet:bridge-claims-updated';
export const MAX_CLAIM_ENTRIES = 50; // same cap as webcli's bridge_history

export function loadClaimEntries(): ClaimEntry[] {
  try {
    const raw = localStorage.getItem(CLAIM_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as ClaimEntry[];
    if (!Array.isArray(arr)) return [];
    // Mirror webcli's historyClearOld: failed entries drop after a
    // day; everything else is kept (capped on save).
    const now = Date.now();
    return arr.filter(
      (e) => e && e.burnTxHash && !(e.status === 'failed' && now - e.createdAt > 86400000),
    );
  } catch {
    return [];
  }
}

export function saveClaimEntries(entries: ClaimEntry[]): void {
  try {
    localStorage.setItem(
      CLAIM_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_CLAIM_ENTRIES)),
    );
  } catch {
    /* storage full/blocked — tracking continues in memory */
  }
  try {
    window.dispatchEvent(new Event(CLAIMS_UPDATED_EVENT));
  } catch {
    /* non-browser context */
  }
}

/** Prepend a freshly recorded burn (bridge-back panel) to the store. */
export function recordClaimEntry(entry: ClaimEntry): void {
  const existing = loadClaimEntries().filter(
    (e) => e.burnTxHash.toLowerCase() !== entry.burnTxHash.toLowerCase(),
  );
  saveClaimEntries([entry, ...existing]);
}

/** Patch one tracked burn in place (bridge-back panel progress). */
export function updateClaimEntry(id: string, patch: Partial<ClaimEntry>): void {
  const entries = loadClaimEntries().map((e) =>
    e.id === id ? { ...e, ...patch } : e,
  );
  saveClaimEntries(entries);
}

export type ClaimStatus = 'burning' | 'burned' | 'unlocked' | 'failed';

export interface ClaimEntry {
  id: string;
  burnTxHash: string;
  recipient: string;
  /** micro-OCT integer string, decoded from the burn calldata */
  amountRaw: string;
  status: ClaimStatus;
  /** micro-OCT integer string; null while no baseline could be read */
  balanceBeforeRaw: string | null;
  createdAt: number;
  lastChecked: number | null;
  lastError: string | null;
}

/* ── JSON-RPC plumbing ─────────────────────────────────────────────── */

async function rpcCall(
  url: string,
  method: string,
  params: unknown[],
  fetchFn: FetchFn,
): Promise<unknown> {
  const res = await fetchFn(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`rpc http ${res.status}`);
  const data = (await res.json()) as {
    result?: unknown;
    error?: { message?: string } | string;
  };
  if (data && data.error) {
    const msg =
      typeof data.error === 'string'
        ? data.error
        : data.error.message || 'rpc error';
    throw new Error(msg);
  }
  return data ? (data.result ?? null) : null;
}

export function ethRpc(
  method: string,
  params: unknown[],
  fetchFn: FetchFn = fetch,
): Promise<unknown> {
  return rpcCall(ETH_RPC_URL, method, params, fetchFn);
}

interface EthTx {
  to?: string | null;
  input?: string;
  [key: string]: unknown;
}

interface EthReceipt {
  status?: string;
  blockNumber?: string;
  [key: string]: unknown;
}

/** Receipt for a burn via the public Ethereum RPC (webcli's
 *  fetchBurnReceipt used the same endpoint first, the injected
 *  provider only as fallback — on this page there is no provider,
 *  so the public RPC is the only source). Never throws. */
export async function fetchBurnReceipt(
  hash: string,
  fetchFn: FetchFn = fetch,
): Promise<EthReceipt | null> {
  try {
    const r = await ethRpc('eth_getTransactionReceipt', [hash], fetchFn);
    return (r as EthReceipt) || null;
  } catch {
    return null;
  }
}

/* ── Amount helpers (ports of webcli fmtU / parseAmount) ──────────── */

function addCommas(s: string): string {
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Format a micro-unit integer string as a human amount (fmtU). */
export function formatRaw(raw: string | bigint): string {
  const s = raw.toString().padStart(OCT_DECIMALS + 1, '0');
  const intPart = s.slice(0, s.length - OCT_DECIMALS) || '0';
  const frac = s.slice(s.length - OCT_DECIMALS).replace(/0+$/, '');
  return frac ? `${addCommas(intPart)}.${frac}` : addCommas(intPart);
}

/** Parse a human amount ("1.5", "1,000.25") to a micro-unit integer
 *  string, or null. Port of webcli's parseAmount (without the bridge
 *  capacity cap, which does not apply to a cross-check field). */
export function parseHumanAmount(value: string): string | null {
  const text = String(value || '').trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,6})?$/.test(text)) return null;
  const normalized = text.replace(/,/g, '');
  const parts = normalized.split('.');
  if (parts[0].length > 33) return null;
  const fraction = (parts[1] || '').padEnd(OCT_DECIMALS, '0');
  const raw = BigInt(parts[0]) * MICRO + BigInt(fraction || '0');
  return raw.toString();
}

/** Convert the human-OCT balance returned by octra_balance (a decimal
 *  string or JSON number, e.g. "12.500000") to a micro-unit BigInt.
 *  Extra precision beyond 6 decimals is truncated — Octra balances
 *  carry exactly 6. Returns null on anything unparseable. */
export function humanToMicro(value: unknown): bigint | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const [whole, frac = ''] = text.split('.');
  const frac6 = (frac + '000000').slice(0, OCT_DECIMALS);
  try {
    return BigInt(whole) * MICRO + BigInt(frac6);
  } catch {
    return null;
  }
}

/** Current public OCT balance of any address, in micro-OCT, via the
 *  mainnet gateway's octra_balance — the same call the wallet core's
 *  getBalanceAndNonce makes (lib/rpc.dart). Returns null when the
 *  node is unreachable or rate-limited; callers treat that as
 *  "balance check unavailable", never as zero. */
export async function octraBalanceMicro(
  address: string,
  fetchFn: FetchFn = fetch,
): Promise<bigint | null> {
  try {
    const result = await rpcCall(
      OCTRA_RPC_URL,
      'octra_balance',
      [address],
      fetchFn,
    );
    if (result && typeof result === 'object') {
      return humanToMicro((result as { balance?: unknown }).balance);
    }
    // Defensive: a bare number/string result is the balance itself.
    return humanToMicro(result);
  } catch {
    return null;
  }
}

/* ── Burn calldata decode (port of webcli decodeBurnCalldata) ─────── */

export interface DecodedBurn {
  recipient: string;
  amountRaw: string;
}

/** Inverse of the burn calldata built by the bridge send flow:
 *  selector + abiEncodeStringUint(recipient, amount) with ABI
 *  (string, uint). Returns null when the input is not a bridge burn. */
export function decodeBurnCalldata(data: unknown): DecodedBurn | null {
  if (typeof data !== 'string' || data.slice(0, 10).toLowerCase() !== BURN_SELECTOR) {
    return null;
  }
  const hex = data.slice(10);
  if (hex.length < 192 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  try {
    if (BigInt('0x' + hex.slice(0, 64)) !== BigInt(64)) return null;
    const amount = BigInt('0x' + hex.slice(64, 128));
    const len = Number(BigInt('0x' + hex.slice(128, 192)));
    if (!Number.isSafeInteger(len) || len <= 0 || len > 128) return null;
    const strHex = hex.slice(192, 192 + len * 2);
    if (strHex.length < len * 2) return null;
    let recipient = '';
    for (let i = 0; i < len; i++) {
      recipient += String.fromCharCode(parseInt(strHex.substr(i * 2, 2), 16));
    }
    if (!/^oct[1-9A-HJ-NP-Za-km-z]{44}$/.test(recipient)) return null;
    if (amount <= BigInt(0)) return null;
    return { recipient, amountRaw: amount.toString() };
  } catch {
    return null;
  }
}

/* ── Check an existing burn (port of webcli checkBurn, minus DOM) ─── */

export type CheckBurnResult =
  | { ok: true; recipient: string; amountRaw: string }
  | { ok: false; error: string };

/** Fetch a transaction over the public Ethereum RPC, require it to
 *  be a burn call to the bridge contract, and decode recipient +
 *  amount from the calldata itself — the chain is the source of
 *  truth. */
export async function checkBurnTx(
  hash: string,
  fetchFn: FetchFn = fetch,
): Promise<CheckBurnResult> {
  let tx: EthTx | null = null;
  try {
    tx = (await ethRpc('eth_getTransactionByHash', [hash], fetchFn)) as EthTx | null;
  } catch (e) {
    return { ok: false, error: `check failed: ${e instanceof Error ? e.message : 'unknown'}` };
  }
  if (!tx) {
    return { ok: false, error: 'transaction not found on ethereum mainnet (yet)' };
  }
  if (!tx.to || tx.to.toLowerCase() !== ETH_BRIDGE.toLowerCase()) {
    return { ok: false, error: 'that transaction was not sent to the octra bridge contract' };
  }
  const decoded = decodeBurnCalldata(tx.input);
  if (!decoded) {
    return { ok: false, error: 'that transaction is not a wOCT burn (burn calldata not found)' };
  }
  return { ok: true, recipient: decoded.recipient, amountRaw: decoded.amountRaw };
}

/* ── The unlock watch (port of historyCheckE2o + lazyBalanceBefore,
 *      mirroring the Flutter core's refreshBridgeBackEntry) ───────── */

/** One watch cycle for an entry: receipt -> burned, then (once a
 *  balance baseline exists) balance >= baseline + amount -> unlocked.
 *
 *  Baseline rules, exactly as webcli established them for burns added
 *  after the fact: if the burn is aged (its Ethereum block is more
 *  than ~10 minutes old, or — when the block cannot be read — the
 *  entry is), the unlock has long had time to land, so the baseline
 *  sits one amount below the current balance and a landed unlock
 *  flips the entry on the same check; for a fresh burn the baseline
 *  is the current balance and the watch waits for the real increase.
 *  When the Octra balance cannot be read (node busy/rate-limited)
 *  the entry stays at receipt status — receipt-only tracking — and
 *  the baseline is retried on the next cycle. */
export async function refreshClaim(
  entry: ClaimEntry,
  fetchFn: FetchFn = fetch,
): Promise<ClaimEntry> {
  const e: ClaimEntry = { ...entry, lastChecked: Date.now() };
  if (e.status === 'unlocked' || e.status === 'failed') return e;

  const receipt = await fetchBurnReceipt(e.burnTxHash, fetchFn);
  if (!receipt) {
    e.lastError = 'waiting for ETH confirmation';
    return e;
  }
  if (receipt.status === '0x0') {
    e.status = 'failed';
    e.lastError = 'burn tx reverted';
    return e;
  }
  if (receipt.status !== '0x1') {
    e.lastError = 'waiting for ETH confirmation';
    return e;
  }
  if (e.status === 'burning') e.status = 'burned';
  e.lastError = null;

  const amount = BigInt(e.amountRaw);
  let current: bigint | null = null;

  if (e.balanceBeforeRaw === null) {
    current = await octraBalanceMicro(e.recipient, fetchFn);
    if (current !== null) {
      let aged = Date.now() - e.createdAt > AGED_SECONDS * 1000;
      try {
        if (receipt.blockNumber) {
          const blk = (await ethRpc(
            'eth_getBlockByNumber',
            [receipt.blockNumber, false],
            fetchFn,
          )) as { timestamp?: string } | null;
          if (blk && blk.timestamp) {
            aged = Date.now() / 1000 - parseInt(blk.timestamp, 16) > AGED_SECONDS;
          }
        }
      } catch {
        /* keep the entry-age fallback */
      }
      e.balanceBeforeRaw = (aged && current > amount
        ? current - amount
        : current
      ).toString();
    }
  }

  if (e.balanceBeforeRaw !== null && e.status === 'burned') {
    if (current === null) current = await octraBalanceMicro(e.recipient, fetchFn);
    if (current !== null) {
      if (current >= BigInt(e.balanceBeforeRaw) + amount) {
        e.status = 'unlocked';
      }
    } else {
      e.lastError = 'octra balance check unavailable — will retry';
    }
  }
  return e;
}
