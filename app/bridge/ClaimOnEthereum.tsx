'use client';

// Claim on Ethereum: the second half of the Octra -> Ethereum
// bridge. Locking OCT in the wallet app does NOT mint wOCT by
// itself — the wOCT is claimed on Ethereum with a signed bridge
// header, and this panel is that step. It is a port of webcli's
// forward-claim machinery (bridge.js): recoveryFetch (find locks
// for the connected wallet in the relayer's recovery feed),
// historyCheckOne (epoch -> bridge header -> verified claim
// calldata -> simulation), and historyClaim (simulate, submit,
// wait). The Flutter wallet core performs the same checks and marks
// locks "claimable", but leaves this transaction to an EVM wallet —
// here, this page plus the visitor's own wallet.
//
// Deliberate deviations from webcli, flagged for review:
//  - webcli's history poller marks entries "expired" after 24 h.
//    This panel never expires a lock: the relayer's recovery feed
//    exists precisely because old locks stay claimable, and hiding
//    one behind an "expired" label would strand real funds in the
//    UI. Entries stay until claimed or removed by hand.
//  - Without a connected wallet webcli cannot verify claimability
//    (its check simulates through the wallet provider). Here a lock
//    whose signer calldata validates locally is shown "ready to
//    claim" before connection; the simulation still runs before
//    any claim is submitted.

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Coins, ExternalLink, RefreshCw, ScanSearch, Trash2,
} from 'lucide-react';
import { formatRaw, parseHumanAmount } from './claim';
import {
  buildClaimCalldata,
  fetchBridgeHeader,
  fetchRecoveryEntries,
  loadLockEntries,
  resolveEpochFromLockTx,
  saveLockEntries,
  simulateClaim,
  type LockEntry,
  type LockStatus,
} from './bridgeClaim';
import { ETH_BRIDGE, getSafeGas, waitForReceipt } from './bridgeBack';
import { useEthWallet, WalletConnect } from './EthWallet';

type Msg = { type: 'ok' | 'err' | 'info'; text: React.ReactNode } | null;

const POLL_MS = 30000;

const STATUS_META: Record<LockStatus, { label: string; className: string; blurb: string }> = {
  pending_header: {
    label: 'Waiting for bridge header',
    className: 'claim-badge-amber',
    blurb: 'Locked on Octra. The relayer has not published this epoch\u2019s signed header yet — claims open once it lands.',
  },
  claimable: {
    label: 'Ready to claim',
    className: 'claim-badge-blue',
    blurb: 'Verified claim data is ready. Claiming submits one Ethereum transaction and mints the wOCT to the recipient.',
  },
  claiming: {
    label: 'Claiming…',
    className: 'claim-badge-amber',
    blurb: 'Claim transaction in flight.',
  },
  claimed: {
    label: 'Claimed — wOCT received',
    className: 'claim-badge-green',
    blurb: 'The claim confirmed on Ethereum and the wOCT was minted to the recipient.',
  },
};

function shortHash(hash: string): string {
  return hash ? `${hash.slice(0, 10)}…${hash.slice(-8)}` : '';
}

export default function ClaimOnEthereum() {
  const wallet = useEthWallet();
  const [entries, setEntries] = useState<LockEntry[]>([]);
  const [msg, setMsg] = useState<Msg>(null);
  const [scanning, setScanning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [lockHashIn, setLockHashIn] = useState('');
  const [lockAmtIn, setLockAmtIn] = useState('');
  const entriesRef = useRef<LockEntry[]>([]);
  const refreshingRef = useRef(false);
  const scannedForRef = useRef<string | null>(null);

  const applyEntries = useCallback((next: LockEntry[]) => {
    entriesRef.current = next;
    setEntries(next);
    saveLockEntries(next);
  }, []);

  /* One status pass over a lock, mirroring webcli historyCheckOne
   * (forward path) and the wallet core's refreshBridgeEntry. */
  const refreshEntry = useCallback(
    async (entry: LockEntry): Promise<LockEntry> => {
      const e: LockEntry = { ...entry, lastChecked: Date.now() };
      if (e.status === 'claimed' || e.status === 'claiming') return e;
      try {
        if (e.epoch === null) {
          if (!e.lockTxHash) return e;
          const epoch = await resolveEpochFromLockTx(e.lockTxHash);
          if (epoch === null) {
            e.lastError = 'tx not finalized yet';
            return e;
          }
          e.epoch = epoch;
        }
        const header = await fetchBridgeHeader(e.epoch);
        if (!header) {
          e.lastError = 'signer unreachable';
          return e;
        }
        if (!header.messageCount) {
          e.lastError = null;
          return e;
        }
        const claimData = await buildClaimCalldata(e.epoch, e.recipient, e.amountRaw);
        if (!claimData) {
          e.lastError = 'no claim calldata';
          return e;
        }
        if (wallet.provider && wallet.address) {
          const sim = await simulateClaim(wallet.provider, wallet.address, claimData.calldata);
          if (sim.outcome === 'ok') {
            e.status = 'claimable';
            e.lastError = null;
          } else if (sim.outcome === 'already-claimed') {
            e.status = 'claimed';
            e.lastError = null;
          } else {
            e.lastError = sim.message;
          }
        } else {
          e.status = 'claimable';
          e.lastError = null;
        }
      } catch (err) {
        e.lastError = err instanceof Error ? err.message : 'check failed';
      }
      return e;
    },
    [wallet.provider, wallet.address],
  );

  const refreshAll = useCallback(async () => {
    if (refreshingRef.current) return;
    const pending = entriesRef.current.filter(
      (e) => e.status === 'pending_header' || e.status === 'claimable',
    );
    if (pending.length === 0) return;
    refreshingRef.current = true;
    setChecking(true);
    try {
      let next = entriesRef.current;
      for (const entry of pending) {
        const updated = await refreshEntry(entry);
        next = next.map((x) => (x.id === updated.id ? updated : x));
      }
      applyEntries(next);
    } finally {
      refreshingRef.current = false;
      setChecking(false);
    }
  }, [applyEntries, refreshEntry]);

  /* Recovery scan: webcli recoveryFetch. Finds locks made for the
   * connected wallet — in any app or browser — from the relayer's
   * public feed and imports the ones not already tracked. */
  const scanRecovery = useCallback(
    async (silent: boolean) => {
      if (!wallet.address) {
        if (!silent) setMsg({ type: 'err', text: 'connect your ethereum wallet first to scan for recoverable bridges' });
        return;
      }
      setScanning(true);
      try {
        const found = await fetchRecoveryEntries(wallet.address);
        if (found === null) {
          if (!silent) setMsg({ type: 'err', text: 'recovery feed unreachable' });
          return;
        }
        if (found.length === 0) {
          if (!silent) {
            setMsg({
              type: 'info',
              text: `no recoverable bridges found for ${wallet.address.substring(0, 8)}...${wallet.address.slice(-4)}`,
            });
          }
          return;
        }
        const target = wallet.address.toLowerCase();
        const known = (m: { messageId: string; epoch: number; amountRaw: string }) =>
          entriesRef.current.some(
            (e) =>
              (m.messageId && e.messageId && e.messageId.toLowerCase() === m.messageId.toLowerCase()) ||
              (e.epoch === m.epoch &&
                e.recipient.toLowerCase() === target &&
                String(e.amountRaw) === String(m.amountRaw)),
          );
        const fresh: LockEntry[] = [];
        found.forEach((m, i) => {
          if (known(m)) return;
          fresh.push({
            id: `recovered_${m.messageId ? m.messageId.substring(2, 12) : `${m.epoch}_${i}`}_${Date.now()}`,
            lockTxHash: m.lockTxHash,
            epoch: m.epoch,
            recipient: wallet.address as string,
            amountRaw: m.amountRaw,
            status: 'pending_header',
            claimTxHash: null,
            messageId: m.messageId,
            recovered: true,
            createdAt: m.lockedAt,
            lastChecked: null,
            lastError: null,
          });
        });
        if (fresh.length === 0) {
          if (!silent) setMsg({ type: 'info', text: 'all found bridges are already in your list below' });
          return;
        }
        applyEntries([...fresh, ...entriesRef.current]);
        if (!silent) {
          setMsg({ type: 'ok', text: `imported ${fresh.length} recoverable bridge${fresh.length === 1 ? '' : 's'}, checking status...` });
        }
        void refreshAll();
      } finally {
        setScanning(false);
      }
    },
    [wallet.address, applyEntries, refreshAll],
  );

  useEffect(() => {
    const loaded = loadLockEntries();
    entriesRef.current = loaded;
    setEntries(loaded);
    const t = setInterval(() => void refreshAll(), POLL_MS);
    return () => clearInterval(t);
  }, [refreshAll]);

  /* webcli auto-scans the recovery feed on wallet connect. */
  useEffect(() => {
    if (wallet.address && scannedForRef.current !== wallet.address) {
      scannedForRef.current = wallet.address;
      void scanRecovery(true).then(() => refreshAll());
    }
  }, [wallet.address, scanRecovery, refreshAll]);

  useEffect(() => {
    if (entriesRef.current.some((e) => e.status === 'pending_header')) {
      void refreshAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.address]);

  /* ── the claim itself: webcli historyClaim ── */
  async function claim(entry: LockEntry) {
    if (!wallet.provider || !wallet.address) {
      setMsg({ type: 'err', text: 'connect your ethereum wallet first' });
      return;
    }
    if (entry.epoch === null) return;
    if (!(await wallet.ensureMainnet())) return;
    const provider = wallet.provider;
    const from = wallet.address;
    setClaimingId(entry.id);
    setMsg(null);
    applyEntries(
      entriesRef.current.map((e) => (e.id === entry.id ? { ...e, status: 'claiming' as LockStatus } : e)),
    );
    const settle = (patch: Partial<LockEntry>) =>
      applyEntries(
        entriesRef.current.map((e) => (e.id === entry.id ? { ...e, ...patch } : e)),
      );
    try {
      const claimData = await buildClaimCalldata(entry.epoch, entry.recipient, entry.amountRaw);
      if (!claimData) {
        settle({ status: 'claimable', lastError: 'verified claim data unavailable' });
        setMsg({ type: 'err', text: 'verified claim data unavailable' });
        return;
      }
      const sim = await simulateClaim(provider, from, claimData.calldata);
      if (sim.outcome === 'already-claimed') {
        settle({ status: 'claimed', lastError: null });
        setMsg({ type: 'info', text: 'already claimed on-chain (detected during sim). marked as claimed.' });
        return;
      }
      if (sim.outcome !== 'ok') {
        settle({ status: 'claimable', lastError: sim.message });
        setMsg({ type: 'err', text: `claim would revert: ${sim.message}` });
        return;
      }
      const gasFees = await getSafeGas(provider);
      const txHash = (await provider.request({
        method: 'eth_sendTransaction',
        params: [{ from, to: ETH_BRIDGE, data: claimData.calldata, ...gasFees }],
      })) as string;
      settle({ claimTxHash: txHash });
      setMsg({
        type: 'info',
        text: (
          <>
            tx submitted:{' '}
            <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer noopener">
              {txHash.slice(0, 10)}... <ExternalLink className="icon-sm" aria-hidden="true" />
            </a>
          </>
        ),
      });
      const receipt = await waitForReceipt(provider, txHash, 300000);
      if (!receipt) {
        settle({ status: 'claimable' });
        setMsg({ type: 'err', text: 'tx not confirmed in 5 min, will retry on refresh' });
        return;
      }
      if (receipt.status === '0x0') {
        settle({ status: 'claimable', lastError: 'tx reverted' });
        setMsg({
          type: 'err',
          text: (
            <>
              tx reverted.{' '}
              <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer noopener">
                view <ExternalLink className="icon-sm" aria-hidden="true" />
              </a>
            </>
          ),
        });
        return;
      }
      settle({ status: 'claimed', claimTxHash: txHash, lastError: null });
      setMsg({
        type: 'ok',
        text: (
          <>
            wOCT claimed!{' '}
            <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer noopener">
              view <ExternalLink className="icon-sm" aria-hidden="true" />
            </a>
          </>
        ),
      });
    } catch (e) {
      const text = e instanceof Error ? e.message : 'unknown';
      settle({ status: 'claimable', lastError: text });
      setMsg({ type: 'err', text: `claim failed: ${text}` });
    } finally {
      setClaimingId(null);
    }
  }

  function addManual(ev: React.FormEvent) {
    ev.preventDefault();
    if (!wallet.address) {
      setMsg({ type: 'err', text: 'connect your ethereum wallet first — a lock is claimed to its recipient address' });
      return;
    }
    const hash = lockHashIn.trim();
    if (!/^[0-9a-fA-F]{64}$/.test(hash)) {
      setMsg({ type: 'err', text: 'enter the Octra lock tx hash (64 hex characters, no 0x)' });
      return;
    }
    const raw = parseHumanAmount(lockAmtIn);
    if (!raw || BigInt(raw) <= BigInt(0)) {
      setMsg({ type: 'err', text: 'enter the locked amount' });
      return;
    }
    if (entriesRef.current.some((e) => e.lockTxHash.toLowerCase() === hash.toLowerCase())) {
      setMsg({ type: 'info', text: 'that lock is already in your list below' });
      return;
    }
    const entry: LockEntry = {
      id: `lock_${hash.substring(0, 10)}_${Date.now()}`,
      lockTxHash: hash,
      epoch: null,
      recipient: wallet.address,
      amountRaw: raw,
      status: 'pending_header',
      claimTxHash: null,
      messageId: '',
      recovered: false,
      createdAt: Date.now(),
      lastChecked: null,
      lastError: null,
    };
    applyEntries([entry, ...entriesRef.current]);
    setLockHashIn('');
    setLockAmtIn('');
    setMsg({ type: 'info', text: 'lock added — resolving its epoch and header...' });
    void refreshAll();
  }

  function removeEntry(id: string) {
    applyEntries(entriesRef.current.filter((e) => e.id !== id));
  }

  return (
    <div className="bridge-panel reveal">
      <div className="bridge-panel-head">
        <h3>
          <Coins className="icon-sm" aria-hidden="true" /> Claim wOCT on Ethereum
        </h3>
        <WalletConnect />
      </div>

      <p className="bridge-note">
        Locked OCT in the wallet app? The wOCT does <strong>not</strong> arrive by
        itself — it is minted when the claim transaction below is submitted on
        Ethereum. Connect the wallet that was named as the lock&rsquo;s recipient:
        this panel finds its unclaimed locks in the relayer&rsquo;s recovery feed,
        assembles the signed claim data, verifies it, and submits the claim. You
        sign in your wallet and pay the Ethereum gas; the wOCT lands with the
        recipient encoded in the claim itself.
      </p>

      <div className="bridge-confirm-actions">
        <button
          type="button"
          className="button button-ghost"
          disabled={!wallet.address || scanning}
          onClick={() => void scanRecovery(false)}
        >
          <ScanSearch aria-hidden="true" />
          {scanning ? 'Scanning…' : 'Scan for unclaimed locks'}
        </button>
        <span className="claim-checking">
          {checking ? (
            <>
              <RefreshCw className="icon-sm claim-spin" aria-hidden="true" /> checking…
            </>
          ) : (
            'auto-checks while this page is open'
          )}
        </span>
      </div>

      {msg && (
        <p className={`claim-msg claim-msg-${msg.type}`} role="status">
          {msg.text}
        </p>
      )}

      {entries.length === 0 ? (
        <p className="bridge-empty">
          No locks tracked yet. Connect your wallet and scan, or add a lock by its
          Octra transaction hash below.
        </p>
      ) : (
        <div className="claim-list lock-list">
          {entries.map((entry) => {
            const meta = STATUS_META[entry.status];
            return (
              <article key={entry.id} className="claim-card">
                <div className="claim-card-top">
                  <strong className="claim-amount">
                    {formatRaw(entry.amountRaw)} <span>OCT → wOCT</span>
                  </strong>
                  <span className={`badge claim-badge ${meta.className}`}>{meta.label}</span>
                </div>
                <dl className="claim-meta mono">
                  <div>
                    <dt>lock tx</dt>
                    <dd>
                      {entry.lockTxHash ? (
                        <a
                          href={`https://octrascan.io/tx.html?hash=${entry.lockTxHash}`}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {shortHash(entry.lockTxHash)} <ExternalLink className="icon-sm" aria-hidden="true" />
                        </a>
                      ) : (
                        '—'
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>epoch</dt>
                    <dd>{entry.epoch !== null ? entry.epoch : 'pending'}</dd>
                  </div>
                  <div>
                    <dt>recipient</dt>
                    <dd title={entry.recipient}>
                      {entry.recipient.substring(0, 10)}...{entry.recipient.slice(-4)}
                    </dd>
                  </div>
                  {entry.claimTxHash && (
                    <div>
                      <dt>claim tx</dt>
                      <dd>
                        <a
                          href={`https://etherscan.io/tx/${entry.claimTxHash}`}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {shortHash(entry.claimTxHash)} <ExternalLink className="icon-sm" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
                <p className="claim-blurb">
                  {entry.lastError && entry.status !== 'claimed' ? entry.lastError : meta.blurb}
                </p>
                <div className="bridge-confirm-actions">
                  {entry.status === 'claimable' && (
                    <button
                      type="button"
                      className="button button-primary button-sm"
                      disabled={claimingId !== null}
                      onClick={() => void claim(entry)}
                    >
                      <Coins aria-hidden="true" />
                      {claimingId === entry.id ? 'claiming...' : `claim ${formatRaw(entry.amountRaw)} wOCT`}
                    </button>
                  )}
                  <button
                    type="button"
                    className="claim-remove"
                    onClick={() => {
                      void (async () => {
                        const updated = await refreshEntry(entry);
                        applyEntries(
                          entriesRef.current.map((e) => (e.id === updated.id ? updated : e)),
                        );
                      })();
                    }}
                  >
                    <RefreshCw className="icon-sm" aria-hidden="true" /> Refresh status
                  </button>
                  <button
                    type="button"
                    className="claim-remove"
                    onClick={() => removeEntry(entry.id)}
                    aria-label={`Stop tracking lock ${shortHash(entry.lockTxHash)}`}
                  >
                    <Trash2 className="icon-sm" aria-hidden="true" /> Stop tracking
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <form className="bridge-manual" onSubmit={addManual}>
        <div className="bridge-field">
          <label htmlFor="lock-hash">Octra lock tx hash</label>
          <input
            id="lock-hash"
            type="text"
            value={lockHashIn}
            onChange={(e) => setLockHashIn(e.target.value)}
            placeholder="64 hex characters"
            autoComplete="off"
            spellCheck={false}
            className="mono"
          />
        </div>
        <div className="bridge-field">
          <label htmlFor="lock-amount">Locked amount (OCT)</label>
          <input
            id="lock-amount"
            type="text"
            value={lockAmtIn}
            onChange={(e) => setLockAmtIn(e.target.value)}
            placeholder="0.0"
            inputMode="decimal"
            autoComplete="off"
          />
        </div>
        <button type="submit" className="button button-ghost">
          Add lock
        </button>
      </form>
      <p className="bridge-note">
        Adding a lock by hand needs the amount because the claim is assembled by
        matching your lock among the epoch&rsquo;s bridge messages — the page
        verifies the assembled calldata word-by-word against the epoch, recipient
        and amount before anything is signed, and simulates the claim before
        submitting it. A claim that already went through is detected and marked
        claimed instead of being sent twice.
      </p>
    </div>
  );
}
