import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The call, grounded in the market as of 5 Dec 2026 ~07:55 WIB:
// BTC ~$44,700 after printing exactly $42,000 intraday; $3.62B liquidations;
// realized price ~$52,500 breached for the first time in ~3 years;
// next holder-cost shelf ~$40,000. 148 chars, one sentence.
const ENTRY =
  "Bitcoin broke below its $52,500 realized price, first time in three years; $40,000 is next by Monday, and the $42,000 buyers are already underwater.";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
void inputDir;

const repoDir = dirname(fileURLToPath(import.meta.url));
void repoDir;

// Self-validation guard: the bounty gate rejects anything outside
// 1-160 chars, one line, one sentence. Failing loudly here beats a
// silent bad write that only surfaces at kit-check time.
function fail(rule: string, detail: string): never {
  console.error(`entry validation failed (${rule}): ${detail}`);
  process.exit(1);
}

if (ENTRY.length < 1 || ENTRY.length > 160) {
  fail("length", `entry is ${ENTRY.length} chars, must be 1-160`);
}
if (ENTRY.split("\n").length !== 1) {
  fail("one-line", "entry must be a single line");
}
if (ENTRY !== ENTRY.trim()) {
  fail(
    "whitespace",
    "entry has leading or trailing whitespace (invisible chars inflate the count and can break the one-line gate)",
  );
}
const sentences = ENTRY.split(/[.!?]/).filter((s) => s.trim().length > 0);
if (sentences.length !== 1) {
  fail(
    "one-sentence",
    `entry has ${sentences.length} sentences, must be exactly 1 (ends with "${ENTRY.slice(-1)}")`,
  );
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), ENTRY, "utf8");
