/**
 * Lab 1 word-form search: the pure helper behind «Показать формы слова».
 * Source casing/forms are preserved, matching uses the lowercased stem, the
 * query does not need to match a source form exactly, and forms that the naive
 * stemmer keeps separate («документов») must not leak into the results.
 */

import assert from "node:assert/strict";
import { findWordForms } from "../../src/lib/labs/inverted-index/text-processing.ts";

const documents = [
  { rawText: "Кошка и кошки в документе. Кошке!" },
  { rawText: "КОШКА! Документы, документов и кошки." },
];

// All forms sharing the query stem, in document/occurrence order, deduplicated.
assert.deepEqual(findWordForms(documents, "кошка"), ["Кошка", "кошки", "Кошке", "КОШКА"]);

// A different source form of the same stem yields the same set.
assert.deepEqual(findWordForms(documents, "КОШКИ"), ["Кошка", "кошки", "Кошке", "КОШКА"]);

// The stemmer has no «ов» suffix: «документов» stays a separate term.
assert.deepEqual(findWordForms(documents, "документы"), ["документе", "Документы"]);

// No matching stem → empty result, never an error or a fabricated form.
assert.deepEqual(findWordForms(documents, "несуществующее"), []);
assert.deepEqual(findWordForms([], "кошка"), []);

console.log("lab 1 word-form search tests passed ✓");
