// Bridge back (Ethereum -> Octra) send logic, ported faithfully from
// the upstream webcli bridge (webcli-bridge/static/bridge.js):
// doReverse, parseAmount, capError / readBridgeCaps, getSafeGas,
// waitForReceipt, abiEncodeStringUint and the EIP-6963 wallet
// discovery in connectEth / _connectEthInner.
//
// The flow: connect an EVM wallet on Ethereum mainnet, approve the
// bridge contract to spend wOCT (only when the existing allowance is
// too small), burn the wOCT naming the Octra recipient, and the
// bridge unlocks the OCT on Octra automatically. This module is the
// pure / RPC half; BridgeBack.tsx drives the wallet and the UI.
//
// Amounts are micro-OCT (6 decimals) BigInts throughout, exactly as
// webcli handles them.

import { ethRpc, type FetchFn } from './claim';
import { classifyEthAddress } from './ethAddress';

export const WOCT_ADDR = '0x4647e1fE715c9e23959022C2416C71867F5a6E80';
export const ETH_BRIDGE = '0xE7eD69b852fd2a1406080B26A37e8E04e7dA4caE';
export const MAINNET_CHAIN_ID = '0x1';
export const OCT_DECIMALS = 6;
export const MAX_BRIDGE_RAW = (BigInt(1) << BigInt(128)) - BigInt(1);

export const ETHEREUM_MAINNET_PARAMS = {
  chainId: MAINNET_CHAIN_ID,
  chainName: 'Ethereum Mainnet',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://ethereum-rpc.publicnode.com'],
  blockExplorerUrls: ['https://etherscan.io'],
};

export const ETH_CHAIN_NAMES: Record<string, string> = {
  '0x1': 'Ethereum Mainnet',
  '0x2105': 'Base',
  '0xa4b1': 'Arbitrum One',
  '0xa': 'Optimism',
  '0x89': 'Polygon',
  '0x38': 'BSC',
  '0xa86a': 'Avalanche',
  '0xfa': 'Fantom',
  '0x144': 'zkSync',
  '0xaa36a7': 'Sepolia',
  '0xaa37dc': 'OP Sepolia',
  '0x14a34': 'Base Sepolia',
  '0x66eee': 'Arbitrum Sepolia',
};

/* ── EIP-1193 provider types ───────────────────────────────────────── */

export interface EthProvider {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
  on?(event: string, handler: (...args: never[]) => void): void;
  removeListener?(event: string, handler: (...args: never[]) => void): void;
  isMetaMask?: boolean;
}

export interface WalletInfo {
  name: string;
  icon: string | null;
  provider: EthProvider;
  rdns?: string;
}

/* ── Amount parsing (webcli parseAmount, verbatim rules) ───────────── */

export interface ParsedAmount {
  text: string;
  raw: bigint;
}

export function parseBridgeAmount(value: string): ParsedAmount | null {
  const text = String(value || '').trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,6})?$/.test(text)) return null;
  const normalized = text.replace(/,/g, '');
  const parts = normalized.split('.');
  if (parts[0].length > 33) return null;
  const fraction = (parts[1] || '').padEnd(OCT_DECIMALS, '0');
  const raw = BigInt(parts[0]) * BigInt(1000000) + BigInt(fraction || '0');
  if (raw > MAX_BRIDGE_RAW) return null;
  return { text: normalized, raw };
}

/** webcli's recipient rule for the bridge-back direction. */
export function isOctraAddress(addr: string): boolean {
  return /^oct[1-9A-HJ-NP-Za-km-z]{44}$/.test(addr);
}

export function isEthAddress(addr: string): boolean {
  // R-1 hardening: format alone is not enough — a mixed-case
  // address whose EIP-55 checksum fails is rejected too.
  // Single-case spellings (no checksum embedded) still pass
  // here; the interactive flows warn on those separately
  // (see classifyEthAddress in ethAddress.ts).
  const cls = classifyEthAddress(addr);
  return cls === 'valid' || cls === 'unchecksummed';
}

/* ── Bridge capacity (webcli readBridgeCaps / capState / capError) ── */

const CAP_SELECTORS = {
  mint: { perTx: '0x77ca7344', daily: '0x7c215818', used: '0xb7c140dd', day: '0xe27cafb9' },
  burn: { perTx: '0x5af7840d', daily: '0xe084e7b0', used: '0x0ab5f7ed', day: '0xe1bd9ccb' },
} as const;

export interface CapState {
  perTx: bigint;
  daily: bigint;
  used: bigint;
  remaining: bigint;
}

export type BridgeCaps =
  | { status: 'loading'; mint: null; burn: null }
  | { status: 'error'; mint: null; burn: null }
  | { status: 'ready'; mint: CapState; burn: CapState };

export const CAPS_LOADING: BridgeCaps = { status: 'loading', mint: null, burn: null };
export const CAPS_ERROR: BridgeCaps = { status: 'error', mint: null, burn: null };

function uintFromHex(value: unknown): bigint {
  if (typeof value !== 'string' || !/^0x[0-9a-fA-F]+$/.test(value)) {
    throw new Error('invalid contract value');
  }
  return BigInt(value);
}

async function readContractUint(
  selector: string,
  fetchFn: FetchFn,
): Promise<bigint> {
  const result = await ethRpc(
    'eth_call',
    [{ to: ETH_BRIDGE, data: selector }, 'latest'],
    fetchFn,
  );
  return uintFromHex(result);
}

function capState(
  perTx: bigint,
  daily: bigint,
  storedUsed: bigint,
  storedDay: bigint,
  currentDay: bigint,
): CapState {
  const used = storedDay === currentDay ? storedUsed : BigInt(0);
  const remaining = daily > used ? daily - used : BigInt(0);
  return { perTx, daily, used, remaining };
}

/** Read the bridge contract's mint + burn caps, exactly as webcli's
 *  readBridgeCaps: eight eth_calls plus the latest block timestamp
 *  (for the UTC day boundary) over the public Ethereum RPC. */
export async function readBridgeCaps(
  fetchFn: FetchFn = fetch,
): Promise<BridgeCaps> {
  const { mint, burn } = CAP_SELECTORS;
  const values = await Promise.all([
    readContractUint(mint.perTx, fetchFn),
    readContractUint(mint.daily, fetchFn),
    readContractUint(mint.used, fetchFn),
    readContractUint(mint.day, fetchFn),
    readContractUint(burn.perTx, fetchFn),
    readContractUint(burn.daily, fetchFn),
    readContractUint(burn.used, fetchFn),
    readContractUint(burn.day, fetchFn),
    ethRpc('eth_getBlockByNumber', ['latest', false], fetchFn),
  ]);
  const block = values[8] as { timestamp?: unknown } | null;
  if (!block || typeof block !== 'object') throw new Error('invalid ethereum block');
  const timestamp = uintFromHex(block.timestamp);
  const currentDay = timestamp / BigInt(86400);
  return {
    status: 'ready',
    mint: capState(values[0] as bigint, values[1] as bigint, values[2] as bigint, values[3] as bigint, currentDay),
    burn: capState(values[4] as bigint, values[5] as bigint, values[6] as bigint, values[7] as bigint, currentDay),
  };
}

/** webcli capError, for the burn ('e2o') direction. '' means OK. */
export function burnCapError(raw: bigint, caps: BridgeCaps): string {
  if (caps.status === 'loading') return 'loading ethereum capacity';
  if (caps.status !== 'ready' || !caps.burn) return 'ethereum capacity unavailable';
  if (raw > caps.burn.perTx) return 'amount exceeds transaction cap';
  if (raw > caps.burn.remaining) return 'amount exceeds daily cap';
  return '';
}

/* ── Calldata builders (byte-identical to webcli / the Dart core) ─── */

/** ERC-20 balanceOf(address) — webcli builds this inline in
 *  refreshBalances / getWoctBalance. */
export function balanceOfCalldata(address: string): string {
  return '0x70a08231' + '000000000000000000000000' + address.substring(2);
}

/** ERC-20 allowance(owner, spender). */
export function allowanceCalldata(owner: string, spender: string): string {
  return (
    '0xdd62ed3e' +
    owner.substring(2).toLowerCase().padStart(64, '0') +
    spender.substring(2).toLowerCase().padStart(64, '0')
  );
}

/** webcli doReverse's approve calldata: approve(bridge, rawAmount). */
export function buildApproveCalldata(rawAmount: bigint): string {
  return (
    '0x095ea7b3' +
    ETH_BRIDGE.substring(2).toLowerCase().padStart(64, '0') +
    rawAmount.toString(16).padStart(64, '0')
  );
}

/** webcli abiEncodeStringUint, verbatim: ABI (string, uint) with the
 *  string offset word first (0x40), then the uint, then the string. */
export function abiEncodeStringUint(str: string, uint: bigint): string {
  const offset = '0000000000000000000000000000000000000000000000000000000000000040';
  const uintHex = uint.toString(16).padStart(64, '0');
  const strLen = str.length.toString(16).padStart(64, '0');
  let strHex = '';
  for (let i = 0; i < str.length; i++) {
    strHex += str.charCodeAt(i).toString(16).padStart(2, '0');
  }
  while (strHex.length % 64 !== 0) strHex += '0';
  return offset + uintHex + strLen + strHex;
}

/** The burn transaction calldata: selector + abiEncodeStringUint. */
export function buildBurnCalldata(recipient: string, rawAmount: bigint): string {
  return '0xe3e3aed0' + abiEncodeStringUint(recipient, rawAmount);
}

/* ── Provider reads / gas / receipts (webcli ports) ────────────────── */

/** wOCT balance of an address via the connected provider (webcli
 *  refreshBalances). Returns a micro-unit integer string. */
export async function readWoctBalance(
  provider: EthProvider,
  address: string,
): Promise<string> {
  const result = (await provider.request({
    method: 'eth_call',
    params: [{ to: WOCT_ADDR, data: balanceOfCalldata(address) }, 'latest'],
  })) as string | null;
  if (!result || result === '0x' || result === '0x0') return '0';
  return BigInt(result).toString();
}

/** Current wOCT allowance for the bridge contract, via the public
 *  RPC. Null when unreadable — callers then fall back to approving,
 *  which is what webcli does unconditionally. */
export async function readBridgeAllowance(
  owner: string,
  fetchFn: FetchFn = fetch,
): Promise<bigint | null> {
  try {
    const result = await ethRpc(
      'eth_call',
      [{ to: WOCT_ADDR, data: allowanceCalldata(owner, ETH_BRIDGE) }, 'latest'],
      fetchFn,
    );
    return uintFromHex(result);
  } catch {
    return null;
  }
}

export interface GasFees {
  maxFeePerGas: string;
  maxPriorityFeePerGas: string;
}

/** webcli getSafeGas: double the current gas price with a 10 gwei
 *  floor for maxFee, 2 gwei priority; fixed fallback on any error. */
export async function getSafeGas(provider: EthProvider): Promise<GasFees> {
  const floor = BigInt(10000000000);
  const priority = BigInt(2000000000);
  try {
    const gasPriceHex = (await provider.request({ method: 'eth_gasPrice' })) as string;
    const current = BigInt(gasPriceHex);
    const doubled = current * BigInt(2);
    const maxFee = doubled > floor ? doubled : floor;
    return {
      maxFeePerGas: '0x' + maxFee.toString(16),
      maxPriorityFeePerGas: '0x' + priority.toString(16),
    };
  } catch {
    return { maxFeePerGas: '0x2540be400', maxPriorityFeePerGas: '0x77359400' };
  }
}

export interface EthTxReceipt {
  status?: string;
  blockNumber?: string;
  [key: string]: unknown;
}

/** webcli waitForReceipt: poll the provider every 3 s until the
 *  receipt has a block number, or the timeout (ms) runs out. */
export async function waitForReceipt(
  provider: EthProvider,
  txHash: string,
  timeoutMs: number,
): Promise<EthTxReceipt | null> {
  const start = Date.now();
  const interval = 3000;
  while (Date.now() - start < timeoutMs) {
    try {
      const receipt = (await provider.request({
        method: 'eth_getTransactionReceipt',
        params: [txHash],
      })) as EthTxReceipt | null;
      if (receipt && receipt.blockNumber) return receipt;
    } catch {
      /* keep polling, as webcli does */
    }
    await new Promise((r) => setTimeout(r, interval));
  }
  return null;
}
