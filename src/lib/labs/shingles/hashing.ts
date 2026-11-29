/**
 * The 84 static hash functions of the Lab 3 sketch: SHA-1 over a decimal salt
 * prefix plus shingle text, folded to a 48-bit integer. The salt construction
 * is an implementation choice — the manual only requires 84 functions, not
 * their byte-level definition (see docs/requirements-matrix.md).
 */

import { sha1Bytes } from "./sha1";

/** Number of static hash functions per the manual. */
export const HASH_FUNCTION_COUNT = 84;

/**
 * Hash function #i of a shingle: SHA-1 of the decimal salt prefix + shingle
 * text, folded to a 48-bit integer (first 6 digest bytes, big-endian). This
 * salt-prefix construction is an implementation choice — the manual only
 * requires 84 static hash functions, not their byte-level definition.
 */
export function hashShingle(salt: number, text: string): number {
  const bytes = sha1Bytes(`${salt}:${text}`);
  return (
    bytes[0] * 2 ** 40 +
    bytes[1] * 2 ** 32 +
    bytes[2] * 2 ** 24 +
    bytes[3] * 2 ** 16 +
    bytes[4] * 2 ** 8 +
    bytes[5]
  );
}
