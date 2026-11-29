/**
 * Pure TypeScript SHA-1 (FIPS 180-4) for the Lab 3/4 hash functions.
 * Dependency-free so tests and the browser run the exact same code path.
 */

function rotateLeft(n: number, bits: number): number {
  return ((n << bits) | (n >>> (32 - bits))) >>> 0;
}

/** Computes the SHA-1 digest of a UTF-8 string as 5 big-endian 32-bit words. */
export function sha1Words(input: string): [number, number, number, number, number] {
  const data = new TextEncoder().encode(input);
  const bitLength = data.length * 8;

  // Padded message: data + 0x80 + zeros + 64-bit length (big-endian).
  const withOne = data.length + 1;
  const paddedLength = Math.ceil((withOne + 8) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(data);
  padded[data.length] = 0x80;
  const lengthView = new DataView(padded.buffer);
  // JS numbers hold the bit length exactly for any realistic input (< 2^53).
  lengthView.setUint32(paddedLength - 8, Math.floor(bitLength / 2 ** 32));
  lengthView.setUint32(paddedLength - 4, bitLength >>> 0);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  const w = new Uint32Array(80);
  for (let block = 0; block < paddedLength; block += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = lengthView.getUint32(block + i * 4);
    }
    for (let i = 16; i < 80; i++) {
      w[i] = rotateLeft(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let i = 0; i < 80; i++) {
      let f: number;
      let k: number;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const temp = (rotateLeft(a, 5) + f + e + k + w[i]) >>> 0;
      e = d;
      d = c;
      c = rotateLeft(b, 30);
      b = a;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }

  return [h0, h1, h2, h3, h4];
}

/** SHA-1 hex digest of a UTF-8 string (lowercase, 40 chars). */
export function sha1Hex(input: string): string {
  return sha1Words(input)
    .map((word) => word.toString(16).padStart(8, "0"))
    .join("");
}

/** SHA-1 digest of a UTF-8 string as a Uint8Array (20 bytes). */
export function sha1Bytes(input: string): Uint8Array {
  const words = sha1Words(input);
  const bytes = new Uint8Array(20);
  const view = new DataView(bytes.buffer);
  words.forEach((word, i) => view.setUint32(i * 4, word));
  return bytes;
}
