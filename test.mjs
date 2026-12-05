import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryPath = join(outputDir, "entry.txt");

const EXPECTED =
  "Bitcoin broke below its $52,500 realized price, first time in three years; $40,000 is next by Monday, and the $42,000 buyers are already underwater.";

const FORBIDDEN = ["make.fun", "bounty", "entry", "grading", "fee", "workflow"];

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}: ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

check("entry.txt exists", existsSync(entryPath), entryPath);
if (!existsSync(entryPath)) {
  console.log(`${failures} failure(s)`);
  process.exit(1);
}

const text = readFileSync(entryPath, "utf8");

check("UTF-8 text, non-blank", text.trim().length > 0);
check("1-160 chars", text.length >= 1 && text.length <= 160, `${text.length} chars`);

// Single sentence: strip decimals inside numbers ($52,500 / 3.62 style),
// then exactly one sentence terminator, at the end.
const noDecimals = text.replace(/\d\.\d/g, "0");
const terminators = (noDecimals.match(/[.!?]/g) ?? []).length;
check(
  "single sentence",
  terminators === 1 && /[.!?]$/.test(text.trim()),
  `${terminators} terminator(s)`
);

check("matches expected line", text === EXPECTED);

const lower = text.toLowerCase();
for (const word of FORBIDDEN) {
  check(`no forbidden word "${word}"`, !lower.includes(word));
}

console.log(failures === 0 ? "ALL TESTS PASSED" : `${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
