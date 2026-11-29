/**
 * Source-level layout contracts for mobile action buttons. The project has no
 * component test runner, so these assertions guard the shared classes rather
 * than rendered DOM or browser behavior.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function source(relativePath: string): string {
  return readFileSync(new URL(`../../${relativePath}`, import.meta.url), "utf8");
}

// Buttons wrap long labels and can grow past their single-line min-height.
const button = source("src/lib/components/ui/button/button.svelte");
assert.ok(button.includes("whitespace-normal"), "button labels may wrap");
assert.ok(!button.includes("whitespace-nowrap"), "no nowrap override remains");
assert.ok(button.includes("min-h-8"), "buttons grow instead of clipping wrapped text");

// One shared class keeps stacked mobile buttons full-width, auto-width from sm.
const utils = source("src/lib/utils.ts");
assert.ok(utils.includes('export const stackedButtonClass = "w-full sm:w-auto"'));

// FileDropzone stacks all actions (including caller snippets) on mobile.
const dropzone = source("src/lib/components/file-dropzone.svelte");
assert.ok(dropzone.includes("flex flex-col gap-2 sm:flex-row"), "actions stack on mobile");
assert.ok(dropzone.includes("[&>button]:w-full"), "caller actions become full-width");
assert.ok(dropzone.includes("sm:[&>button]:w-auto"), "actions keep intrinsic width from sm up");

// Lab-specific groups use the same class for their own stacked buttons.
for (const file of [
  "src/lib/labs/search-quality/input-card.svelte",
  "src/lib/labs/shingles/source-texts-card.svelte",
]) {
  assert.ok(source(file).includes("class={stackedButtonClass}"), `${file} uses shared width`);
}

console.log("mobile button layout tests passed ✓");
