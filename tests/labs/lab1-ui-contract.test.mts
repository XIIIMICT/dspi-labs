/**
 * Source-level UI contracts for the Lab 1 screen. This project has no component
 * test runner, so these assertions guard structural agreements in the .svelte
 * sources — they do NOT verify rendered layout or browser behavior.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function source(relativePath: string): string {
  return readFileSync(new URL(`../../${relativePath}`, import.meta.url), "utf8");
}

// --- Header: title row keeps the theme toggle beside «РСОИ» at every width ---
const header = source("src/lib/components/main-header.svelte");
const titleRowStart = header.indexOf("flex items-center justify-between");
const controlsStart = header.indexOf("flex flex-col items-stretch");
assert.ok(titleRowStart >= 0 && controlsStart > titleRowStart, "header rows found");
const titleRow = header.slice(titleRowStart, controlsStart);
assert.ok(titleRow.includes("РСОИ") && titleRow.includes("<ThemeToggle />"));
assert.ok(!titleRow.includes("Задание"), "assignment button must not wrap the theme toggle");

// --- Header: one width source shared by «Задание» and «Вариант» ---
const widthDeclarations = header.match(/const controlWidthClass = "[^"]+";/g) ?? [];
assert.equal(widthDeclarations.length, 1, "exactly one shared width declaration");
assert.ok(widthDeclarations[0].includes("w-full min-[320px]:w-32"));
assert.equal(
  (header.match(/class=\{controlWidthClass\}/g) ?? []).length,
  2,
  "button + combobox share it",
);

// --- Shell: switching labs replays a reduced-motion-safe enter transition ---
const page = source("src/routes/+page.svelte");
assert.ok(page.includes("{#key shellStore.activeLab}"), "lab view is keyed by the active tab");
assert.ok(page.includes("motion-safe:animate-in"), "enter animation respects reduced motion");

// --- Search card: the index button lives inside the card footer, not after it ---
const searchCard = source("src/lib/labs/inverted-index/search-card.svelte");
const cardStart = searchCard.indexOf("<Card>");
const cardEnd = searchCard.indexOf("</Card>", cardStart);
assert.ok(cardStart >= 0 && cardEnd > cardStart, "card markup found");
const card = searchCard.slice(cardStart, cardEnd);
const footerStart = card.indexOf("<CardFooter>");
const footerEnd = card.indexOf("</CardFooter>", footerStart);
assert.ok(footerStart > 0 && footerEnd > footerStart, "card footer found");
const buttonText = "Построить инвертированный индекс";
const buttonAt = card.indexOf(buttonText);
assert.ok(buttonAt > footerStart && buttonAt < footerEnd, "button is inside the card footer");
assert.ok(!searchCard.slice(cardEnd).includes(buttonText), "no duplicate button after the card");
assert.ok(card.includes('<SearchIcon class="size-5" />'), "card title has its icon");

// --- Log panel: title icon matches the existing lab card pattern ---
const logPanel = source("src/lib/labs/inverted-index/log-panel.svelte");
assert.ok(logPanel.includes("@lucide/svelte/icons/scroll-text"), "log icon imported");
assert.ok(logPanel.includes('<ScrollTextIcon class="size-5" />'), "log title has its icon");

console.log("lab 1 UI contract tests passed ✓");
