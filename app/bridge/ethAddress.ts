// EIP-55 checksum validation for Ethereum addresses (R-1
// hardening, wave-3 audit) — the same fix the Octra Wallet app
// carries in lib/utils/eth_address.dart.
//
// An Ethereum address spelled in a single case (all-lowercase or
// all-uppercase) carries no checksum, so a one-character typo in
// it is undetectable — and as a bridge lock recipient it would
// lock OCT whose wOCT only the mistyped address could ever
// claim. classifyEthAddress distinguishes the four cases so the
// UI can hard-block a bad checksum and warn on un-checksummed
// input.
//
// Keccak-256 is implemented here (BigInt lanes, the Keccak
// team's compact rotc/piln formulation) because this project has
// no keccak dependency and adding one for a single hash is not
// warranted. NOTE: original Keccak padding (domain byte 0x01),
// NOT FIPS SHA3-256 (0x06) — Ethereum uses Keccak.

export type EthAddressClass =
  | 'valid' // mixed case, EIP-55 checksum verifies
  | 'invalid-format' // not 0x + 40 hex
  | 'invalid-checksum' // mixed case, checksum does NOT verify
  | 'unchecksummed'; // single case — no checksum embedded

export const ETH_CHECKSUM_BLOCK_MESSAGE =
  'This address has an invalid checksum — a character is likely wrong. Sending here could lock your OCT permanently.';

const ETH_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

export function classifyEthAddress(address: string): EthAddressClass {
  const addr = address.trim();
  if (!ETH_ADDRESS_RE.test(addr)) return 'invalid-format';
  const hex = addr.slice(2);
  const hasLower = /[a-f]/.test(hex);
  const hasUpper = /[A-F]/.test(hex);
  if (!hasLower || !hasUpper) return 'unchecksummed';
  return toChecksumAddress(addr) === addr ? 'valid' : 'invalid-checksum';
}

/** The EIP-55 checksummed spelling of an address (any casing). */
export function toChecksumAddress(address: string): string {
  const addr = address.trim();
  if (!ETH_ADDRESS_RE.test(addr)) {
    throw new Error(`Invalid Ethereum address: ${address}`);
  }
  const lower = addr.slice(2).toLowerCase();
  const hash = keccak256(new TextEncoder().encode(lower));
  let out = '0x';
  for (let i = 0; i < 40; i++) {
    const ch = lower[i];
    const nibble = (hash[i >> 1] >> (i % 2 === 0 ? 4 : 0)) & 0xf;
    out += nibble >= 8 ? ch.toUpperCase() : ch;
  }
  return out;
}

/* ── Keccak-256 (Keccak-f[1600] sponge, rate 136 bytes) ── */

const MASK64 = (BigInt(1) << BigInt(64)) - BigInt(1);

const ROUND_CONSTANTS: bigint[] = [
  '0x0000000000000001', '0x0000000000008082', '0x800000000000808a',
  '0x8000000080008000', '0x000000000000808b', '0x0000000080000001',
  '0x8000000080008081', '0x8000000000008009', '0x000000000000008a',
  '0x0000000000000088', '0x0000000080008009', '0x000000008000000a',
  '0x000000008000808b', '0x800000000000008b', '0x8000000000008089',
  '0x8000000000008003', '0x8000000000008002', '0x8000000000000080',
  '0x000000000000800a', '0x800000008000000a', '0x8000000080008081',
  '0x8000000000008080', '0x0000000080000001', '0x8000000080008008',
].map((h) => BigInt(h));

const ROTC = [
  1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 2, 14,
  27, 41, 56, 8, 25, 43, 62, 18, 39, 61, 20, 44,
];
const PILN = [
  10, 7, 11, 17, 18, 3, 5, 16, 8, 21, 24, 4,
  15, 23, 19, 13, 12, 2, 20, 14, 22, 9, 6, 1,
];

function rotl64(x: bigint, n: number): bigint {
  if (n === 0) return x;
  const b = BigInt(n);
  return ((x << b) | (x >> (BigInt(64) - b))) & MASK64;
}

function keccakF1600(st: bigint[]): void {
  const bc: bigint[] = [BigInt(0), BigInt(0), BigInt(0), BigInt(0), BigInt(0)];
  for (let r = 0; r < 24; r++) {
    // Theta
    for (let i = 0; i < 5; i++) {
      bc[i] = st[i] ^ st[i + 5] ^ st[i + 10] ^ st[i + 15] ^ st[i + 20];
    }
    for (let i = 0; i < 5; i++) {
      const t = bc[(i + 4) % 5] ^ rotl64(bc[(i + 1) % 5], 1);
      for (let j = 0; j < 25; j += 5) st[j + i] ^= t;
    }
    // Rho Pi
    let t = st[1];
    for (let i = 0; i < 24; i++) {
      const j = PILN[i];
      const tmp = st[j];
      st[j] = rotl64(t, ROTC[i]);
      t = tmp;
    }
    // Chi
    for (let j = 0; j < 25; j += 5) {
      for (let i = 0; i < 5; i++) bc[i] = st[j + i];
      for (let i = 0; i < 5; i++) {
        st[j + i] ^= ~bc[(i + 1) % 5] & bc[(i + 2) % 5];
      }
    }
    // Iota
    st[0] ^= ROUND_CONSTANTS[r];
  }
}

export function keccak256(input: Uint8Array): Uint8Array {
  const RATE = 136;
  const st: bigint[] = new Array<bigint>(25).fill(BigInt(0));

  const absorb = (block: Uint8Array, offset: number) => {
    for (let i = 0; i < RATE; i++) {
      st[i >> 3] ^= BigInt(block[offset + i]) << BigInt(8 * (i & 7));
    }
    keccakF1600(st);
  };

  let offset = 0;
  while (input.length - offset >= RATE) {
    absorb(input, offset);
    offset += RATE;
  }
  // pad10*1 with the Keccak domain byte 0x01.
  const tail = new Uint8Array(RATE);
  const remaining = input.length - offset;
  tail.set(input.subarray(offset));
  tail[remaining] = 0x01;
  tail[RATE - 1] |= 0x80;
  absorb(tail, 0);

  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = Number((st[i >> 3] >> BigInt(8 * (i & 7))) & BigInt(0xff));
  }
  return out;
}
