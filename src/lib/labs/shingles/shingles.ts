/**
 * Shingle-based text comparison (ЛР 3, варианты 2/8/14: SHA-1, 8-word shingles,
 * English texts).
 *
 * Manual (Методичка, ЛР 3, «Методические указания») pipeline, in order:
 *   1) канонизация — lowercase, strip punctuation/tags/digits, remove
 *      auxiliary words (prepositions/conjunctions — stop words), and bring a
 *      LIMITED set of unambiguous known plural nouns to a singular base form.
 *      The manual describes this stage in Russian morphological terms; for
 *      English this is a documented conservative offline approximation: a
 *      `Map` of unambiguous irregular plurals plus guarded regular candidates
 *      confirmed against a local singular list. Ambiguous forms (`bases`,
 *      `data`) are left unchanged because there is no POS/context analysis.
 *      It is NOT full noun lemmatization, and root reduction («иногда»)
 *      remains an optional, deliberately unused step.
 *   2) разбиение на шинглы — overlapping sequences of W consecutive canonical
 *      tokens («внахлест»), count = tokens − W + 1;
 *   3) вычисление хэшей — for each of the 84 static hash functions compute a
 *      control sum for every shingle;
 *   4) случайная выборка — from each of the 84 rows take the minimum control
 *      sum (the manual's fixed sampling rule);
 *   5) сравнение — count how many of the 84 selected sums coincide between two
 *      texts; similarity % = matches / 84 × 100.
 *
 * The manual requires 84 static hash functions but does NOT define their
 * byte-level construction. The 84 functions here are an implementation choice:
 * SHA-1 (the registered algorithm) over `${salt}:${shingleText}` with
 * salt 0..83, folded to a 48-bit integer from the first 6 digest bytes in
 * big-endian order. Everything is computed locally; no network service.
 *
 * This module is the public compatibility barrel. The implementation is split
 * by pipeline stage into `canonicalization.ts`, `sha1.ts`, `hashing.ts`,
 * `sketch.ts`, and `comparison.ts`; every existing consumer keeps importing
 * from here. All stages are pure modules with no Svelte imports.
 */

export * from "./canonicalization";
export * from "./hashing";
export * from "./sha1";
export * from "./sketch";
export * from "./comparison";
