/**
 * Stage 5 of the Lab 3 pipeline: compare the 84 control sums of two sketches
 * and aggregate all unordered pairs. Invalid sketches fail loudly.
 */

import { HASH_FUNCTION_COUNT } from "./hashing";
import { EmptySketchError, type ShingleSketch } from "./sketch";

/** Pairwise comparison outcome (stage 5). */
export interface ShingleComparison {
  /** Index of the first text (0-based, in the input order). */
  a: number;
  /** Index of the second text. */
  b: number;
  /** How many of the 84 control sums coincide. */
  matches: number;
  /** Indices of the matching hash functions. */
  matchingFunctions: number[];
  /** matches / 84, as a fraction in [0, 1]. */
  similarity: number;
  /** Similarity in percent, rounded to 2 decimals. */
  similarityPercent: number;
}

/** Compares two valid sketches: counts equal control sums over 84 functions. */
export function compareSketches(a: ShingleSketch, b: ShingleSketch): ShingleComparison {
  if (!a.valid || !b.valid) {
    throw new EmptySketchError(
      "Сравнение невозможно: текст не образует ни одного шингла после канонизации",
    );
  }
  const matchingFunctions: number[] = [];
  for (let fn = 0; fn < HASH_FUNCTION_COUNT; fn++) {
    if (a.controlSums[fn] === b.controlSums[fn]) matchingFunctions.push(fn);
  }
  const matches = matchingFunctions.length;
  const similarity = matches / HASH_FUNCTION_COUNT;
  return {
    a: -1,
    b: -1,
    matches,
    matchingFunctions,
    similarity,
    similarityPercent: Math.round(similarity * 10000) / 100,
  };
}

/** A text with its validation status and sketch. */
export interface ShingleText {
  name: string;
  text: string;
  sketch: ShingleSketch;
}

/**
 * Compares all unordered pairs of texts (4 texts → 6 pairs) and returns the
 * comparisons in lexicographic (a, b) order. Invalid sketches fail loudly.
 */
export function compareAllPairs(texts: ShingleText[]): ShingleComparison[] {
  const result: ShingleComparison[] = [];
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const comparison = compareSketches(texts[i].sketch, texts[j].sketch);
      comparison.a = i;
      comparison.b = j;
      result.push(comparison);
    }
  }
  return result;
}
