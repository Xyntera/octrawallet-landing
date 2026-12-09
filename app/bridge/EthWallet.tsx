'use client';

// Shared Ethereum wallet state for the bridge panels, ported from
// webcli's connectEth / connectWithProvider / ensureCorrectChain:
// EIP-6963 provider discovery with a window.ethereum fallback,
// eth_requestAccounts, Ethereum-mainnet enforcement (switch, adding
// the chain on 4902), and accounts/chain change listeners. One
// context instance serves both the bridge-back and claim panels, so
// the user connects once for the whole page.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ETHEREUM_MAINNET_PARAMS,
  ETH_CHAIN_NAMES,
  MAINNET_CHAIN_ID,
  type EthProvider,
  type WalletInfo,
} from './bridgeBack';
import {
  classifyEthAddress,
  toChecksumAddress,
  ETH_CHECKSUM_BLOCK_MESSAGE,
} from './ethAddress';

interface Eip6963Detail {
  info: { name: string; icon?: string; rdns?: string };
  provider: EthProvider;
}

export interface EthWalletState {
  wallets: WalletInfo[];
  provider: EthProvider | null;
  walletName: string | null;
  address: string | null;
  chainId: string | null;
  connecting: boolean;
  /** Mirrors webcli's showStatus for the wallet layer. */
  notice: { type: 'ok' | 'err' | 'info'; text: string } | null;
  connect: (wallet?: WalletInfo) => Promise<void>;
  ensureMainnet: () => Promise<boolean>;
  clearNotice: () => void;
}

const EthWalletContext = createContext<EthWalletState | null>(null);

export function useEthWallet(): EthWalletState {
  const ctx = useContext(EthWalletContext);
  if (!ctx) throw new Error('useEthWallet must be used inside EthWalletProvider');
  return ctx;
}

export function shortEthAddr(addr: string): string {
  return addr.length > 12 ? `${addr.substring(0, 8)}...${addr.slice(-4)}` : addr;
}

export function chainName(chainId: string | null): string {
  if (!chainId) return '';
  return ETH_CHAIN_NAMES[chainId] || `chain ${chainId}`;
}

export function EthWalletProvider({ children }: { children: ReactNode }) {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [provider, setProvider] = useState<EthProvider | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [notice, setNotice] = useState<EthWalletState['notice']>(null);
  const providerRef = useRef<EthProvider | null>(null);
  const listenersRef = useRef<EthProvider | null>(null);
  const unchecksummedWarnedRef = useRef<string | null>(null);

  /* R-1 hardening (wave-3 audit): the connected address is the
   * claim recipient for every lock this page assembles, so it is
   * EIP-55 gated before it is accepted. A mixed-case address
   * whose checksum fails is hard-blocked — it is never stored,
   * so no claim can be built for it. A single-case address (no
   * checksum embedded) proceeds, but the user gets the risk
   * warning once per address before anything relies on it. */
  const gateAddress = useCallback((addr: string): boolean => {
    const cls = classifyEthAddress(addr);
    if (cls === 'invalid-checksum' || cls === 'invalid-format') {
      setNotice({ type: 'err', text: ETH_CHECKSUM_BLOCK_MESSAGE });
      return false;
    }
    if (
      cls === 'unchecksummed' &&
      unchecksummedWarnedRef.current !== addr.toLowerCase()
    ) {
      unchecksummedWarnedRef.current = addr.toLowerCase();
      setNotice({
        type: 'info',
        text:
          `heads up: your wallet returned this address without an EIP-55 checksum (${addr}), ` +
          'so a typo in that spelling could not be detected. It is accepted because your wallet ' +
          `supplied it — its checksummed spelling is ${toChecksumAddress(addr)}. ` +
          'Wherever you type an address by hand, use the checksummed spelling.',
      });
    }
    return true;
  }, []);

  /* EIP-6963 discovery + window.ethereum fallback (webcli's
   * module-level listener and _connectEthInner detection). */
  useEffect(() => {
    const found = new Map<string, WalletInfo>();
    const onAnnounce = (e: Event) => {
      const detail = (e as CustomEvent<Eip6963Detail>).detail;
      if (!detail || !detail.provider || !detail.info) return;
      const key = detail.info.rdns || detail.info.name;
      if (found.has(key)) return;
      found.set(key, {
        name: detail.info.name,
        icon: detail.info.icon || null,
        provider: detail.provider,
        rdns: detail.info.rdns,
      });
      setWallets([...found.values()]);
    };
    window.addEventListener('eip6963:announceProvider', onAnnounce);
    window.dispatchEvent(new Event('eip6963:requestProvider'));
    // Give announcements a beat, then fall back to window.ethereum
    // exactly as webcli does when no EIP-6963 wallet announced.
    const t = setTimeout(() => {
      if (found.size === 0) {
        const eth = (window as { ethereum?: EthProvider }).ethereum;
        if (eth) {
          setWallets([
            { name: eth.isMetaMask ? 'MetaMask' : 'Wallet', icon: null, provider: eth },
          ]);
        }
      }
    }, 350);
    return () => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce);
      clearTimeout(t);
    };
  }, []);

  const detectChainId = useCallback(async (p: EthProvider): Promise<string | null> => {
    try {
      const id = (await p.request({ method: 'eth_chainId' })) as string;
      setChainId(id);
      return id;
    } catch {
      return null;
    }
  }, []);

  const ensureMainnet = useCallback(async (): Promise<boolean> => {
    const p = providerRef.current;
    if (!p) {
      setNotice({ type: 'err', text: 'connect your ethereum wallet first' });
      return false;
    }
    const current = await detectChainId(p);
    if (current === MAINNET_CHAIN_ID) return true;
    setNotice({
      type: 'info',
      text: `switching from ${chainName(current)} to Ethereum Mainnet...`,
    });
    try {
      try {
        await p.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: MAINNET_CHAIN_ID }],
        });
      } catch (e) {
        if ((e as { code?: number })?.code === 4902) {
          await p.request({
            method: 'wallet_addEthereumChain',
            params: [ETHEREUM_MAINNET_PARAMS],
          });
        } else {
          throw e;
        }
      }
      const after = await detectChainId(p);
      if (after === MAINNET_CHAIN_ID) {
        setNotice({ type: 'info', text: 'switched to Ethereum Mainnet' });
        return true;
      }
      setNotice({ type: 'err', text: 'wallet did not switch to Ethereum Mainnet' });
      return false;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setNotice({
        type: 'err',
        text: `could not auto-switch: ${msg} — please switch manually in your wallet`,
      });
      return false;
    }
  }, [detectChainId]);

  const connect = useCallback(
    async (wallet?: WalletInfo) => {
      const w = wallet || wallets[0];
      if (!w) {
        setNotice({ type: 'err', text: 'no EVM wallet found. install MetaMask.' });
        return;
      }
      setConnecting(true);
      setNotice(null);
      try {
        const accounts = (await w.provider.request({
          method: 'eth_requestAccounts',
        })) as string[];
        if (!accounts || !accounts.length) return;
        if (!gateAddress(accounts[0])) return;
        providerRef.current = w.provider;
        setProvider(w.provider);
        setWalletName(w.name);
        setAddress(accounts[0]);
        try {
          localStorage.setItem('bridge_eth_wallet', w.name);
        } catch {
          /* private mode */
        }
        // Change listeners, as in webcli's connectWithProvider.
        if (listenersRef.current !== w.provider && w.provider.on) {
          listenersRef.current = w.provider;
          w.provider.on('accountsChanged', ((accs: string[]) => {
            if (accs && accs.length) {
              if (gateAddress(accs[0])) setAddress(accs[0]);
              else setAddress(null);
            } else setAddress(null);
          }) as never);
          w.provider.on('chainChanged', ((cid: string) => {
            setChainId(cid);
            if (cid === MAINNET_CHAIN_ID) {
              setNotice({ type: 'ok', text: 'switched to Ethereum Mainnet' });
            } else {
              setNotice({
                type: 'err',
                text: `wrong network: ${chainName(cid)}. switch back to Ethereum Mainnet to bridge.`,
              });
            }
          }) as never);
        }
        const cid = await detectChainId(w.provider);
        if (cid !== MAINNET_CHAIN_ID) {
          // webcli attempts the switch right away on connect.
          const p = providerRef.current;
          if (p) {
            try {
              await p.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: MAINNET_CHAIN_ID }],
              });
              await detectChainId(p);
            } catch {
              /* ensureMainnet reports properly when an action needs it */
            }
          }
        }
      } catch (e) {
        setNotice({
          type: 'err',
          text: `${w.name}: ${e instanceof Error ? e.message : 'connection failed'}`,
        });
      } finally {
        setConnecting(false);
      }
    },
    [wallets, detectChainId, gateAddress],
  );

  const clearNotice = useCallback(() => setNotice(null), []);

  return (
    <EthWalletContext.Provider
      value={{
        wallets,
        provider,
        walletName,
        address,
        chainId,
        connecting,
        notice,
        connect,
        ensureMainnet,
        clearNotice,
      }}
    >
      {children}
    </EthWalletContext.Provider>
  );
}

/** The connect control shared by both panels: a button, or a wallet
 *  picker when several EIP-6963 wallets announced themselves
 *  (webcli's wallet modal, as an inline list). */
export function WalletConnect({
  onConnected,
}: {
  onConnected?: () => void;
}) {
  const wallet = useEthWallet();
  const [picking, setPicking] = useState(false);

  if (wallet.address) {
    const onMainnet = wallet.chainId === MAINNET_CHAIN_ID;
    return (
      <div className="wallet-bar">
        <span className="wallet-id">
          <span className={`wallet-dot ${onMainnet ? 'on' : 'warn'}`} aria-hidden="true" />
          <span className="mono">{shortEthAddr(wallet.address)}</span>
          <span className="wallet-name">{wallet.walletName}</span>
        </span>
        <span className={`badge ${onMainnet ? 'claim-badge-green' : 'claim-badge-red'}`}>
          {onMainnet ? 'Ethereum Mainnet' : chainName(wallet.chainId) || 'Unknown network'}
        </span>
        {!onMainnet && (
          <button
            type="button"
            className="button button-ghost button-sm"
            onClick={() => void wallet.ensureMainnet()}
          >
            Switch to Mainnet
          </button>
        )}
      </div>
    );
  }

  if (picking && wallet.wallets.length > 1) {
    return (
      <div className="wallet-picker" role="listbox" aria-label="Choose a wallet">
        {wallet.wallets.map((w) => (
          <button
            key={w.rdns || w.name}
            type="button"
            className="wallet-option"
            onClick={() => {
              setPicking(false);
              void wallet.connect(w).then(onConnected);
            }}
          >
            {w.icon && /^data:image\//.test(w.icon) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={w.icon} alt="" width={20} height={20} />
            ) : null}
            {w.name}
          </button>
        ))}
        <button type="button" className="wallet-cancel" onClick={() => setPicking(false)}>
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="button button-primary"
      disabled={wallet.connecting}
      onClick={() => {
        if (wallet.wallets.length > 1) setPicking(true);
        else void wallet.connect().then(onConnected);
      }}
    >
      {wallet.connecting ? 'Connecting…' : 'Connect Ethereum wallet'}
    </button>
  );
}
