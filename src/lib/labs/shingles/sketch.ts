/**
 * Stages 2–4 of the Lab 3 pipeline: overlapping shingles and the 84 per-row
 * minimum control sums. A text with no shingles yields an explicitly invalid
 * sketch instead of fabricated sentinel sums.
 */

import { canonicalize } from "./canonicalization";
import { HASH_FUNCTION_COUNT, hashShingle } from "./hashing";

/** One shingle: W consecutive canonical tokens. */
export interface Shingle {
  index: number;
  words: string[];
}

/**
 * Splits canonical tokens into overlapping shingles of `width` words
 * (count = tokens − width + 1; fewer tokens than width → no shingles).
 */
export function buildShingles(tokens: string[], width: number): Shingle[] {
  if (width < 1) return [];
  const shingles: Shingle[] = [];
  for (let i = 0; i + width <= tokens.length; i++) {
    shingles.push({ index: i, words: tokens.slice(i, i + width) });
  }
  return shingles;
}

/** The shingle text hashed by each function: tokens joined by single spaces. */
export function shingleText(shingle: Shingle): string {
  return shingle.words.join(" ");
}

/** Raised when a text cannot produce a comparable sketch. */
export class EmptySketchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmptySketchError";
  }
}

/** Per-text result of stages 1–4: canonical form, shingles, 84 control sums. */
export interface ShingleSketch {
  /** Canonical tokens after stop-word removal and singularization. */
  tokens: string[];
  /** Overlapping shingles in order. */
  shingles: Shingle[];
  /** The i-th element is the minimum control sum of hash function #i. */
  controlSums: number[];
  /** controlSums[i] source shingle index (for evidence display). */
  controlSumSources: number[];
  /** A sketch is comparable only when at least one shingle exists. */
  valid: boolean;
}

/** Full lab configuration derived from the selected variant. */
export interface ShinglesConfig {
  /** Shingle width in words (registry «Слов в шинглах»). */
  width: number;
}

/**
 * Builds the sketch: canonicalize → shingle → hash → per-row minimum.
 * A text with no shingles yields an explicitly invalid sketch: no sentinel
 * control sums are fabricated, so two empty texts can never look identical.
 */
export function buildSketch(text: string, config: ShinglesConfig): ShingleSketch {
  const tokens = canonicalize(text);
  const shingles = buildShingles(tokens, config.width);
  const controlSums: number[] = [];
  const controlSumSources: number[] = [];

  if (shingles.length === 0) {
    return { tokens, shingles, controlSums, controlSumSources, valid: false };
  }

  for (let fn = 0; fn < HASH_FUNCTION_COUNT; fn++) {
    let min = Number.POSITIVE_INFINITY;
    let minSource = -1;
    for (const shingle of shingles) {
      const value = hashShingle(fn, shingleText(shingle));
      if (value < min) {
        min = value;
        minSource = shingle.index;
      }
    }
    controlSums.push(min);
    controlSumSources.push(minSource);
  }
  return { tokens, shingles, controlSums, controlSumSources, valid: true };
}
