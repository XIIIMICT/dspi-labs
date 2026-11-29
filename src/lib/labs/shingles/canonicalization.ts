/**
 * Stage 1 of the Lab 3 shingle pipeline plus its text utilities: canonicalize
 * (lowercase, English letters only, tags/digits as separators, stop words,
 * conservative offline singularization), normalized-content identity, and
 * Latin-token counting. Pure module; the source text is never mutated.
 */

/** English stop words removed at canonicalization (auxiliary units). */
const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "if",
  "then",
  "else",
  "when",
  "while",
  "of",
  "at",
  "by",
  "for",
  "with",
  "about",
  "against",
  "between",
  "into",
  "through",
  "during",
  "before",
  "after",
  "above",
  "below",
  "to",
  "from",
  "up",
  "down",
  "in",
  "out",
  "on",
  "off",
  "over",
  "under",
  "again",
  "further",
  "once",
  "here",
  "there",
  "all",
  "any",
  "both",
  "each",
  "few",
  "more",
  "most",
  "other",
  "some",
  "such",
  "no",
  "nor",
  "not",
  "only",
  "own",
  "same",
  "so",
  "than",
  "too",
  "very",
  "can",
  "will",
  "just",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "this",
  "that",
  "these",
  "those",
  "it",
  "its",
]);

/**
 * Deterministic, offline, conservative English singularization. This is a
 * LIMITED approximation, NOT full noun lemmatization, NOT POS-aware analysis,
 * and NOT a language detector.
 *
 * Blanket `-s` stripping corrupts ordinary words (`news → new`,
 * `series → sery`, `always → alway`), so suffix rules only GENERATE a
 * candidate. A candidate is accepted only when it is present in
 * `KNOWN_SINGULARS` (a local offline list); every other token is returned
 * unchanged. Irregular forms live in a `Map` so inherited object properties
 * (`constructor`, `toString`) can never leak a function into canonical output,
 * and ambiguous mappings (`bases`, `data`) are intentionally excluded.
 * Actual coverage is exactly the entries below plus the confirmed candidates;
 * see `docs/requirements-matrix.md`.
 */

/** Irregular plural → singular (prototype-safe: no object property lookup).
 * Ambiguous forms are deliberately ABSENT: `bases` can be the plural of
 * `base` or `basis`, and `data` is commonly a mass/singular noun in technical
 * English. Without POS context the conservative choice is to leave them
 * unchanged rather than guess. Scope is documented in requirements-matrix.md.
 */
const IRREGULAR_PLURALS = new Map<string, string>([
  ["children", "child"],
  ["men", "man"],
  ["women", "woman"],
  ["people", "person"],
  ["feet", "foot"],
  ["teeth", "tooth"],
  ["geese", "goose"],
  ["mice", "mouse"],
  ["oxen", "ox"],
  ["indices", "index"],
  ["matrices", "matrix"],
  ["analyses", "analysis"],
  ["crises", "crisis"],
  ["phenomena", "phenomenon"],
  ["criteria", "criterion"],
  ["wolves", "wolf"],
  ["leaves", "leaf"],
  ["knives", "knife"],
  ["lives", "life"],
  ["wives", "wife"],
]);

/**
 * Local offline list of base noun forms. A generated singular candidate is
 * accepted only if it appears here; this is the guard that keeps `news`,
 * `series`, `species`, `physics`, `always`, `various`, and `alias` intact.
 * Coverage is a hand-curated educational set of common technical/general
 * nouns — deliberately finite, NOT a full English lexicon (no POS analysis).
 */
const KNOWN_SINGULARS = new Set<string>([
  "analysis",
  "algorithm",
  "author",
  "batch",
  "block",
  "book",
  "box",
  "business",
  "cat",
  "category",
  "child",
  "city",
  "class",
  "cluster",
  "collection",
  "company",
  "component",
  "computer",
  "country",
  "crisis",
  "criterion",
  "database",
  "dataset",
  "day",
  "document",
  "dog",
  "element",
  "engine",
  "entry",
  "error",
  "event",
  "file",
  "form",
  "fox",
  "function",
  "glass",
  "group",
  "hash",
  "hero",
  "index",
  "knife",
  "leaf",
  "life",
  "line",
  "list",
  "man",
  "matrix",
  "match",
  "method",
  "model",
  "mouse",
  "network",
  "node",
  "number",
  "object",
  "operation",
  "ox",
  "page",
  "pair",
  "part",
  "party",
  "person",
  "phrase",
  "point",
  "position",
  "potato",
  "process",
  "program",
  "quality",
  "query",
  "record",
  "request",
  "result",
  "row",
  "rule",
  "sample",
  "section",
  "sentence",
  "server",
  "set",
  "shingle",
  "source",
  "story",
  "string",
  "structure",
  "system",
  "table",
  "term",
  "text",
  "token",
  "tomato",
  "tool",
  "topic",
  "tree",
  "user",
  "value",
  "vector",
  "wife",
  "wolf",
  "word",
  "worker",
]);

/**
 * Generates plausible singular candidates from a token ending in `s`.
 * These are only candidates — `singularize()` confirms them against
 * `KNOWN_SINGULARS` before accepting one.
 */
function singularCandidates(token: string): string[] {
  const candidates: string[] = [];
  if (token.length > 4 && token.endsWith("ies")) {
    candidates.push(`${token.slice(0, -3)}y`); // companies → company
  }
  if (token.length > 4 && /(?:ss|sh|ch|x|z)es$/.test(token)) {
    candidates.push(token.slice(0, -2)); // classes → class, boxes → box
  }
  if (token.length > 4 && token.endsWith("oes")) {
    candidates.push(token.slice(0, -2)); // heroes → hero
  }
  if (
    token.length > 3 &&
    token.endsWith("s") &&
    !token.endsWith("ss") &&
    !token.endsWith("us") &&
    !token.endsWith("is")
  ) {
    candidates.push(token.slice(0, -1)); // cats → cat
  }
  return candidates;
}

/** Returns the singular for a known plural, otherwise the token unchanged. */
export function singularize(token: string): string {
  const irregular = IRREGULAR_PLURALS.get(token);
  if (irregular !== undefined) return irregular;
  if (!token.endsWith("s")) return token;
  for (const candidate of singularCandidates(token)) {
    if (KNOWN_SINGULARS.has(candidate)) return candidate;
  }
  return token;
}

/**
 * Canonical tokens: lowercase English letter sequences, stop words removed,
 * common plural nouns brought to a singular base form. HTML-like tags and
 * digits act as separators; the original source text is never mutated.
 *
 * Deliberately NOT implemented (both optional in the manual): adjective
 * removal («часто предполагается») and root reduction («иногда»). Without
 * POS analysis, dropping adjectives would change shingle content and risk
 * over-normalization; this stage keeps every non-stop-word token.
 * See `docs/requirements-matrix.md`.
 */
export function canonicalize(text: string): string[] {
  const tokens: string[] = [];
  // Tags are stripped before letter extraction so tag names are not tokens.
  const withoutTags = text.replace(/<[^>]*>/g, " ");
  for (const match of withoutTags.toLowerCase().matchAll(/[a-z]+/g)) {
    if (STOP_WORDS.has(match[0])) continue;
    tokens.push(singularize(match[0]));
  }
  return tokens;
}

/**
 * Normalized-content identity: lowercase, whitespace collapsed. Duplicate
 * rejection uses the text itself, never just the filename.
 */
export function contentKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Counts Latin-letter tokens (`[a-z]+` sequences). This is a TOKEN COUNT, not
 * a language detector: French, Spanish, German, invented words, and other
 * Latin-script text also pass. The ≥1000-token check validates quantity only;
 * supplying text in the variant's language remains the user's responsibility.
 */
export function countEnglishWords(text: string): number {
  let count = 0;
  for (const _match of text.matchAll(/[a-z]+/gi)) count += 1;
  return count;
}
