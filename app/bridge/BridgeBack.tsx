'use client';

// Bridge back: Ethereum -> Octra. A faithful React port of webcli's
// doReverse flow (bridge.js): connect wallet, check the bridge
// contract's burn capacity, approve wOCT (only when the allowance is
// short), burn it naming the Octra recipient, record the burn, and
// hand the unlock watch to the transfer-status tracker below — the
// OCT unlock itself is automatic, there is no second transaction.
//
// Two deliberate adaptations, both forced by the medium (a public
// page, no Octra wallet session):
//  - webcli approves unconditionally; this panel first reads the
//    existing allowance and skips the approve when it already covers
//    the burn (one less signature, same result on-chain).
//  - webcli captures the unlock baseline only when the recipient is
//    its own connected Octra wallet; here any recipient's public
//    Octra balance can be read, so the baseline is captured for
//    every burn whose balance read succeeds, and left null
//    (receipt-only tracking) when it does not.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, RefreshCw, ExternalLink, ShieldCheck } from 'lucide-react';
import {
  formatRaw,
  octraBalanceMicro,
  recordClaimEntry,
  updateClaimEntry,
  type ClaimEntry,
} from './claim';
import {
  CAPS_LOADING,
  ETH_BRIDGE,
  WOCT_ADDR,
  buildApproveCalldata,
  buildBurnCalldata,
  burnCapError,
  getSafeGas,
  isOctraAddress,
  parseBridgeAmount,
  readBridgeAllowance,
  readBridgeCaps,
  readWoctBalance,
  waitForReceipt,
  type BridgeCaps,
} from './bridgeBack';
import { useEthWallet, WalletConnect } from './EthWallet';

type Msg = { type: 'ok' | 'err' | 'info'; text: React.ReactNode } | null;
type StepState = 'idle' | 'active' | 'done' | 'fail' | 'skip';

const STEPS = [
  { id: 'approve', label: 'Approve wOCT spend' },
  { id: 'burn', label: 'Burn wOCT on Ethereum' },
  { id: 'unlock', label: 'OCT unlocks on Octra (automatic)' },
] as const;

export default function BridgeBack() {
  const wallet = useEthWallet();
  const [caps, setCaps] = useState<BridgeCaps>(CAPS_LOADING);
  const [woctBalance, setWoctBalance] = useState<string | null>(null);
  const [recipient, setRecipient] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [steps, setSteps] = useState<Record<string, StepState>>({});
  const [msg, setMsg] = useState<Msg>(null);
  const capsRef = useRef<BridgeCaps>(CAPS_LOADING);
  const busyRef = useRef(false);

  const applyCaps = useCallback((next: BridgeCaps) => {
    capsRef.current = next;
    setCaps(next);
  }, []);

  const refreshCaps = useCallback(async () => {
    try {
      applyCaps(await readBridgeCaps());
    } catch {
      applyCaps({ status: 'error', mint: null, burn: null });
    }
  }, [applyCaps]);

  useEffect(() => {
    void refreshCaps();
    const t = setInterval(() => void refreshCaps(), 60000); // webcli: 60 s
    return () => clearInterval(t);
  }, [refreshCaps]);

  const refreshBalance = useCallback(async () => {
    if (!wallet.provider || !wallet.address) return;
    try {
      setWoctBalance(await readWoctBalance(wallet.provider, wallet.address));
    } catch {
      setWoctBalance('0');
    }
  }, [wallet.provider, wallet.address]);

  useEffect(() => {
    if (wallet.address) void refreshBalance();
    else setWoctBalance(null);
  }, [wallet.address, wallet.chainId, refreshBalance]);

  /* ── validation, mirroring webcli validateForm (e2o branch) ── */
  const amount = parseBridgeAmount(amountStr);
  const capErr = amount ? burnCapError(amount.raw, caps) : '';
  let buttonLabel = 'Bridge back to Octra';
  let buttonDisabled = busy;
  if (!wallet.address) {
    buttonDisabled = true;
    buttonLabel = 'connect ethereum wallet';
  } else if (!amount || amount.raw <= BigInt(0)) {
    buttonDisabled = true;
    buttonLabel = 'enter valid amount';
  } else if (capErr) {
    buttonDisabled = true;
    buttonLabel = capErr;
  } else if (woctBalance !== null && amount.raw > BigInt(woctBalance)) {
    buttonDisabled = true;
    buttonLabel = 'insufficient wOCT';
  } else if (!isOctraAddress(recipient.trim())) {
    buttonDisabled = true;
    buttonLabel = 'enter valid octra address';
  } else if (wallet.chainId && wallet.chainId !== '0x1') {
    buttonDisabled = false;
    buttonLabel = 'switch to ethereum mainnet';
  } else {
    buttonLabel = `bridge ${amountStr.trim()} wOCT`;
  }

  function setMax() {
    if (woctBalance === null) return;
    const balance = BigInt(woctBalance);
    const cap = caps.status === 'ready' ? caps.burn : null;
    const allowed =
      cap !== null
        ? [balance, cap.perTx, cap.remaining].reduce((a, b) => (a < b ? a : b))
        : balance;
    setAmountStr(formatRaw(allowed));
  }

  function failStep() {
    setSteps((s) => {
      const next = { ...s };
      for (const k of Object.keys(next)) if (next[k] === 'active') next[k] = 'fail';
      return next;
    });
  }

  /* ── the bridge itself: webcli doBridge (confirm) + doReverse ── */
  async function runBridge() {
    if (busyRef.current || !wallet.provider || !wallet.address) return;
    if (!(await wallet.ensureMainnet())) return;
    await refreshCaps();
    const amt = parseBridgeAmount(amountStr);
    const recip = recipient.trim();
    const capErrorNow = amt ? burnCapError(amt.raw, capsRef.current) : 'enter valid amount';
    if (!amt || capErrorNow) {
      setMsg({ type: 'err', text: capErrorNow || 'enter valid amount' });
      return;
    }
    const rawAmt = amt.raw;
    const provider = wallet.provider;
    const from = wallet.address;
    busyRef.current = true;
    setBusy(true);
    setConfirming(false);
    setMsg(null);
    setSteps({ approve: 'active', burn: 'idle', unlock: 'idle' });
    let entryId: string | null = null;
    try {
      // Unlock baseline: the recipient's Octra balance before the
      // burn, so the tracker can recognise the unlock landing.
      const baseline = await octraBalanceMicro(recip);

      const allowance = await readBridgeAllowance(from);
      if (allowance === null || allowance < rawAmt) {
        const gas1 = await getSafeGas(provider);
        const approveTx = (await provider.request({
          method: 'eth_sendTransaction',
          params: [
            {
              from,
              to: WOCT_ADDR,
              data: buildApproveCalldata(rawAmt),
              gas: '0x30000',
              maxFeePerGas: gas1.maxFeePerGas,
              maxPriorityFeePerGas: gas1.maxPriorityFeePerGas,
            },
          ],
        })) as string;
        const approveReceipt = await waitForReceipt(provider, approveTx, 300000);
        if (!approveReceipt || approveReceipt.status !== '0x1') {
          setMsg({
            type: 'err',
            text: 'approve tx failed or dropped. your wOCT is still in the wallet - try again.',
          });
          failStep();
          return;
        }
        setSteps((s) => ({ ...s, approve: 'done', burn: 'active' }));
      } else {
        setSteps((s) => ({ ...s, approve: 'skip', burn: 'active' }));
      }

      const gas2 = await getSafeGas(provider);
      const burnTx = (await provider.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from,
            to: ETH_BRIDGE,
            data: buildBurnCalldata(recip, rawAmt),
            gas: '0x40000',
            maxFeePerGas: gas2.maxFeePerGas,
            maxPriorityFeePerGas: gas2.maxPriorityFeePerGas,
          },
        ],
      })) as string;

      entryId = `burn_${burnTx.slice(2, 10)}_${Date.now()}`;
      const entry: ClaimEntry = {
        id: entryId,
        burnTxHash: burnTx.toLowerCase(),
        recipient: recip,
        amountRaw: rawAmt.toString(),
        status: 'burning',
        balanceBeforeRaw: baseline !== null ? baseline.toString() : null,
        createdAt: Date.now(),
        lastChecked: null,
        lastError: null,
      };
      recordClaimEntry(entry);
      setMsg({
        type: 'info',
        text: (
          <>
            burn tx submitted:{' '}
            <a href={`https://etherscan.io/tx/${burnTx}`} target="_blank" rel="noreferrer noopener">
              {burnTx.slice(0, 10)}... <ExternalLink className="icon-sm" aria-hidden="true" />
            </a>{' '}
            waiting for confirmation
          </>
        ),
      });

      const burnReceipt = await waitForReceipt(provider, burnTx, 300000);
      if (!burnReceipt) {
        updateClaimEntry(entryId, { status: 'failed', lastError: 'not confirmed in 5 min' });
        setMsg({
          type: 'err',
          text: 'burn tx not confirmed in 5 min. may still land later or was dropped. your wOCT is still in the wallet - try again.',
        });
        failStep();
        return;
      }
      if (burnReceipt.status !== '0x1') {
        updateClaimEntry(entryId, { status: 'failed', lastError: 'tx reverted' });
        setMsg({
          type: 'err',
          text: (
            <>
              burn tx reverted on-chain.{' '}
              <a href={`https://etherscan.io/tx/${burnTx}`} target="_blank" rel="noreferrer noopener">
                view on etherscan <ExternalLink className="icon-sm" aria-hidden="true" />
              </a>{' '}
              - your wOCT is still in the wallet.
            </>
          ),
        });
        failStep();
        return;
      }
      updateClaimEntry(entryId, { status: 'burned' });
      await refreshCaps();
      void refreshBalance();
      setSteps((s) => ({ ...s, burn: 'done', unlock: 'active' }));
      setMsg({
        type: 'ok',
        text: (
          <>
            wOCT burned. the OCT unlock on Octra is automatic (~2 min) — there is
            nothing else to sign. watch it land under{' '}
            <strong>Transfer status</strong> below.
          </>
        ),
      });
    } catch (e) {
      setMsg({ type: 'err', text: e instanceof Error ? e.message : 'bridge failed' });
      failStep();
      if (entryId) {
        updateClaimEntry(entryId, {
          status: 'failed',
          lastError: e instanceof Error ? e.message : 'unknown',
        });
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  const burnCap = caps.status === 'ready' ? caps.burn : null;
  const capPct =
    burnCap && burnCap.daily > BigInt(0)
      ? Math.max(0, Math.min(100, Number((burnCap.remaining * BigInt(10000)) / burnCap.daily) / 100))
      : 0;

  return (
    <div className="bridge-panel reveal">
      <div className="bridge-panel-head">
        <h3>
          <Flame className="icon-sm" aria-hidden="true" /> Burn wOCT → unlock OCT
        </h3>
        <WalletConnect />
      </div>

      {wallet.notice && (
        <p className={`claim-msg claim-msg-${wallet.notice.type}`} role="status">
          {wallet.notice.text}
        </p>
      )}

      <div className="bridge-stats">
        <div className="bridge-stat">
          <span className="bridge-stat-label">
            your wOCT balance
            <button
              type="button"
              className="bridge-icon-btn"
              onClick={() => void refreshBalance()}
              aria-label="Refresh wOCT balance"
              disabled={!wallet.address}
            >
              <RefreshCw className="icon-sm" aria-hidden="true" />
            </button>
          </span>
          <strong>{woctBalance !== null ? `${formatRaw(woctBalance)} wOCT` : '—'}</strong>
        </div>
        <div className="bridge-stat">
          <span className="bridge-stat-label">ethereum burn left today</span>
          <strong>
            {caps.status === 'loading'
              ? 'loading...'
              : burnCap
                ? `${formatRaw(burnCap.remaining)} wOCT`
                : 'unavailable'}
          </strong>
          <span className="bridge-stat-sub">
            per tx: {burnCap ? `${formatRaw(burnCap.perTx)} wOCT` : '-'}
          </span>
          <div className="capacity-meter" aria-hidden="true">
            <div style={{ width: `${capPct}%` }} />
          </div>
        </div>
      </div>

      <div className="bridge-field">
        <label htmlFor="bb-recipient">Octra recipient</label>
        <input
          id="bb-recipient"
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="oct..."
          autoComplete="off"
          spellCheck={false}
          className="mono"
          disabled={busy}
        />
      </div>
      <div className="bridge-field">
        <label htmlFor="bb-amount">Amount (wOCT)</label>
        <div className="bridge-amount-row">
          <input
            id="bb-amount"
            type="text"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            placeholder="0.0"
            inputMode="decimal"
            autoComplete="off"
            disabled={busy}
          />
          <button type="button" className="button button-ghost button-sm" onClick={setMax} disabled={busy || woctBalance === null}>
            MAX
          </button>
        </div>
        <span className="bridge-output">
          you receive ≈ <strong>{amount && amount.raw > BigInt(0) ? formatRaw(amount.raw) : '0'} OCT</strong> on Octra
        </span>
      </div>

      {Object.keys(steps).length > 0 && (
        <ol className="bridge-steps">
          {STEPS.map((s) => (
            <li key={s.id} className={`bridge-step step-${steps[s.id] || 'idle'}`}>
              <span className="bridge-step-dot" aria-hidden="true" />
              {s.label}
              {s.id === 'approve' && steps[s.id] === 'skip' && (
                <span className="bridge-step-note">already approved — skipped</span>
              )}
              {s.id === 'unlock' && steps[s.id] === 'active' && (
                <span className="bridge-step-note">watch Transfer status below</span>
              )}
            </li>
          ))}
        </ol>
      )}

      {confirming ? (
        <div className="bridge-confirm" role="group" aria-label="Confirm bridge back">
          <h4>confirm: burn wOCT</h4>
          <dl className="claim-meta mono">
            <div><dt>action</dt><dd>burn wOCT → unlock OCT</dd></div>
            <div><dt>amount</dt><dd>{amountStr.trim()} wOCT</dd></div>
            <div><dt>from</dt><dd>{wallet.address ? `${wallet.address.substring(0, 10)}...` : ''}</dd></div>
            <div><dt>to</dt><dd>{recipient.trim()}</dd></div>
            <div><dt>receive</dt><dd>{amountStr.trim()} OCT</dd></div>
          </dl>
          <p className="bridge-note">
            wOCT will be burned on ethereum. OCT will be unlocked on octra (~2 min).
          </p>
          <div className="bridge-confirm-actions">
            <button type="button" className="button button-primary" onClick={() => void runBridge()}>
              burn &amp; bridge
            </button>
            <button type="button" className="button button-ghost" onClick={() => setConfirming(false)}>
              cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="button button-primary"
          disabled={buttonDisabled}
          onClick={() => {
            if (wallet.chainId && wallet.chainId !== '0x1') {
              void wallet.ensureMainnet();
            } else {
              setConfirming(true);
            }
          }}
        >
          <Flame aria-hidden="true" />
          {busy ? 'bridging...' : buttonLabel}
        </button>
      )}

      {msg && (
        <p className={`claim-msg claim-msg-${msg.type}`} role="status">
          {msg.text}
        </p>
      )}

      <p className="bridge-note">
        <ShieldCheck className="icon-sm" aria-hidden="true" /> This moves real funds on
        Ethereum mainnet. You sign the transactions in your own wallet — this page
        never sees a key. The burn is the whole trip: once it confirms, the bridge
        unlocks the OCT on Octra automatically (~2 minutes). There is no claim
        transaction on this direction and nothing further to sign.
      </p>
    </div>
  );
}
