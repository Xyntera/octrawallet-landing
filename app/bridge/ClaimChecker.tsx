'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import {
  checkBurnTx,
  formatRaw,
  parseHumanAmount,
  refreshClaim,
  type ClaimEntry,
  type ClaimStatus,
} from './claim';

const STORAGE_KEY = 'octrawallet_bridge_claims_v1';
const MAX_ENTRIES = 50; // same cap as webcli's bridge_history
const POLL_MS = 30000; // webcli polls every 10 s; the public mainnet
// gateway rate-limits aggressively, so this page polls every 30 s.

type Msg = { type: 'ok' | 'err' | 'info'; text: string } | null;

const STATUS_META: Record<
  ClaimStatus,
  { label: string; className: string; blurb: string }
> = {
  burning: {
    label: 'Confirming on Ethereum',
    className: 'claim-badge-amber',
    blurb: 'Waiting for the burn transaction to confirm on Ethereum.',
  },
  burned: {
    label: 'Burned — unlock pending',
    className: 'claim-badge-blue',
    blurb: 'Burn confirmed. Watching the recipient\u2019s Octra balance for the unlock.',
  },
  unlocked: {
    label: 'Unlocked — OCT landed',
    className: 'claim-badge-green',
    blurb: 'The recipient\u2019s balance shows the unlock has landed.',
  },
  failed: {
    label: 'Failed — burn reverted',
    className: 'claim-badge-red',
    blurb: 'The burn transaction reverted on Ethereum. No OCT will unlock.',
  },
};

function loadEntries(): ClaimEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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

function saveEntries(entries: ClaimEntry[]) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_ENTRIES)),
    );
  } catch {
    /* storage full/blocked — tracking continues in memory */
  }
}

function shortHash(hash: string): string {
  return `${hash.slice(0, 10)}…${hash.slice(-8)}`;
}

function shortAddr(addr: string): string {
  return addr.length > 20 ? `${addr.slice(0, 12)}…${addr.slice(-6)}` : addr;
}

export default function ClaimChecker() {
  const [entries, setEntries] = useState<ClaimEntry[]>([]);
  const [hash, setHash] = useState('');
  const [recipientIn, setRecipientIn] = useState('');
  const [amountIn, setAmountIn] = useState('');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const entriesRef = useRef<ClaimEntry[]>([]);
  const refreshingRef = useRef(false);

  const applyEntries = useCallback((next: ClaimEntry[]) => {
    entriesRef.current = next;
    setEntries(next);
    saveEntries(next);
  }, []);

  const refreshAll = useCallback(async () => {
    if (refreshingRef.current) return;
    const pending = entriesRef.current.filter(
      (e) => e.status === 'burning' || e.status === 'burned',
    );
    if (pending.length === 0) return;
    refreshingRef.current = true;
    setChecking(true);
    try {
      // Sequential on purpose: the Octra gateway rate-limits, and a
      // burst of parallel balance reads helps no one.
      let next = entriesRef.current;
      for (const entry of pending) {
        const updated = await refreshClaim(entry);
        next = next.map((e) => (e.id === updated.id ? updated : e));
      }
      applyEntries(next);
    } finally {
      refreshingRef.current = false;
      setChecking(false);
    }
  }, [applyEntries]);

  useEffect(() => {
    const loaded = loadEntries();
    entriesRef.current = loaded;
    setEntries(loaded);
    if (loaded.some((e) => e.status === 'burning' || e.status === 'burned')) {
      void refreshAll();
    }
    const t = setInterval(() => void refreshAll(), POLL_MS);
    return () => clearInterval(t);
  }, [refreshAll]);

  async function onCheck(e: React.FormEvent) {
    e.preventDefault();
    const h = hash.trim().toLowerCase();
    if (!/^0x[0-9a-f]{64}$/.test(h)) {
      setMsg({ type: 'err', text: 'enter a valid ethereum tx hash (0x + 64 hex)' });
      return;
    }
    if (entriesRef.current.some((x) => x.burnTxHash.toLowerCase() === h)) {
      setMsg({ type: 'info', text: 'that burn is already tracked in your list below' });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await checkBurnTx(h);
      if (!res.ok) {
        setMsg({ type: 'err', text: res.error });
        return;
      }
      const recipTyped = recipientIn.trim();
      if (recipTyped && recipTyped !== res.recipient) {
        setMsg({
          type: 'err',
          text: `recipient does not match the burn — it went to ${res.recipient}`,
        });
        return;
      }
      const amtTyped = amountIn.trim();
      if (amtTyped) {
        const pa = parseHumanAmount(amtTyped);
        if (!pa || pa !== res.amountRaw) {
          setMsg({
            type: 'err',
            text: `amount does not match the burn — it was ${formatRaw(res.amountRaw)} wOCT`,
          });
          return;
        }
      }
      const entry: ClaimEntry = {
        id: `burn_${h.slice(2, 10)}_${Date.now()}`,
        burnTxHash: h,
        recipient: res.recipient,
        amountRaw: res.amountRaw,
        status: 'burning',
        balanceBeforeRaw: null,
        createdAt: Date.now(),
        lastChecked: null,
        lastError: null,
      };
      const settled = await refreshClaim(entry);
      applyEntries([settled, ...entriesRef.current]);
      setHash('');
      setRecipientIn('');
      setAmountIn('');
      if (settled.status === 'failed') {
        setMsg({ type: 'err', text: 'burn found, but the transaction reverted on ethereum' });
      } else if (settled.status === 'burned' || settled.status === 'unlocked') {
        setMsg({
          type: 'ok',
          text: `burn confirmed: ${formatRaw(res.amountRaw)} wOCT → ${res.recipient}. unlock watch is on — the entry below flips to unlocked when the OCT lands.`,
        });
      } else {
        setMsg({
          type: 'info',
          text: 'burn found, still confirming on ethereum. tracked in your list below.',
        });
      }
    } catch (err) {
      setMsg({
        type: 'err',
        text: `check failed: ${err instanceof Error ? err.message : 'unknown'}`,
      });
    } finally {
      setBusy(false);
    }
  }

  function removeEntry(id: string) {
    applyEntries(entriesRef.current.filter((e) => e.id !== id));
  }

  return (
    <div className="bridge-checker">
      <form className="bridge-panel reveal" onSubmit={onCheck}>
        <div className="bridge-field">
          <label htmlFor="claim-hash">Burn tx hash (Ethereum)</label>
          <input
            id="claim-hash"
            type="text"
            value={hash}
            onChange={(ev) => setHash(ev.target.value)}
            placeholder="0x…"
            autoComplete="off"
            spellCheck={false}
            className="mono"
          />
        </div>
        <div className="bridge-field-row">
          <div className="bridge-field">
            <label htmlFor="claim-recipient">Octra recipient (optional — read from the burn itself)</label>
            <input
              id="claim-recipient"
              type="text"
              value={recipientIn}
              onChange={(ev) => setRecipientIn(ev.target.value)}
              placeholder="oct…"
              autoComplete="off"
              spellCheck={false}
              className="mono"
            />
          </div>
          <div className="bridge-field">
            <label htmlFor="claim-amount">Amount in wOCT (optional — read from the burn itself)</label>
            <input
              id="claim-amount"
              type="text"
              value={amountIn}
              onChange={(ev) => setAmountIn(ev.target.value)}
              placeholder="0.0"
              inputMode="decimal"
              autoComplete="off"
            />
          </div>
        </div>
        <button className="button button-primary" type="submit" disabled={busy}>
          <Search aria-hidden="true" />
          {busy ? 'Checking…' : 'Check burn & track unlock'}
        </button>
        {msg && (
          <p className={`claim-msg claim-msg-${msg.type}`} role="status">
            {msg.text}
          </p>
        )}
        <p className="bridge-note">
          Already burned wOCT outside this page — in the Octra Wallet app, the web
          wallet, or another browser? Paste the burn transaction hash above to track
          it here. The OCT unlock on Octra is automatic (~2 minutes): no second
          transaction is needed or possible — there is nothing to sign and nothing
          to claim by hand. Status checks run over the public Ethereum RPC and the
          Octra node; no wallet connection is required. When a burn is added after
          the fact, the unlock baseline is inferred from the recipient&rsquo;s
          current balance and the burn&rsquo;s age, so read &ldquo;unlocked&rdquo; as
          &ldquo;the balance shows the unlock has landed&rdquo;. If the Octra node
          is busy, an entry stays at receipt status and keeps retrying while this
          page is open. Entries are stored only in your browser.
        </p>
      </form>

      {entries.length > 0 && (
        <div className="claim-list-wrap reveal">
          <div className="claim-list-head">
            <h3>Tracked burns</h3>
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
          <div className="claim-list">
            {entries.map((entry) => {
              const meta = STATUS_META[entry.status];
              return (
                <article key={entry.id} className="claim-card">
                  <div className="claim-card-top">
                    <strong className="claim-amount">
                      {formatRaw(entry.amountRaw)} <span>wOCT → OCT</span>
                    </strong>
                    <span className={`badge claim-badge ${meta.className}`}>{meta.label}</span>
                  </div>
                  <dl className="claim-meta mono">
                    <div>
                      <dt>burn tx</dt>
                      <dd>
                        <a
                          href={`https://etherscan.io/tx/${entry.burnTxHash}`}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {shortHash(entry.burnTxHash)} <ExternalLink className="icon-sm" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt>recipient</dt>
                      <dd title={entry.recipient}>
                        {entry.status === 'unlocked' ? (
                          <a
                            href={`https://octrascan.io/address.html?addr=${entry.recipient}`}
                            target="_blank"
                            rel="noreferrer noopener"
                          >
                            {shortAddr(entry.recipient)} <ExternalLink className="icon-sm" aria-hidden="true" />
                          </a>
                        ) : (
                          shortAddr(entry.recipient)
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>added</dt>
                      <dd>{new Date(entry.createdAt).toLocaleString()}</dd>
                    </div>
                    {entry.lastChecked && (
                      <div>
                        <dt>checked</dt>
                        <dd>{new Date(entry.lastChecked).toLocaleTimeString()}</dd>
                      </div>
                    )}
                  </dl>
                  <p className="claim-blurb">
                    {entry.lastError && entry.status !== 'failed'
                      ? entry.lastError
                      : meta.blurb}
                  </p>
                  <button
                    type="button"
                    className="claim-remove"
                    onClick={() => removeEntry(entry.id)}
                    aria-label={`Stop tracking burn ${shortHash(entry.burnTxHash)}`}
                  >
                    <Trash2 className="icon-sm" aria-hidden="true" /> Stop tracking
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
