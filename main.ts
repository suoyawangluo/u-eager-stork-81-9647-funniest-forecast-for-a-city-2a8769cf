// Funniest Forecast for a City That Isn't — make.fun entry
// Writes one weather forecast line for the invented city of Wobbleford
// to $MAKEFUN_OUTPUT_DIR/entry.txt (or ./output/entry.txt by default).
// Gate: UTF-8 text, 1 to 120 characters, not only white space, one line.
//
// The forecast is assembled from named parts so each beat of the joke
// is visible: the flat bulletin opening, the absurd weather, and the
// deadpan official sign-off that breaks the bulletin voice.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// --- the entry, in parts -------------------------------------------------
const PARTS = {
  // Flat bulletin opening naming the invented city.
  opening: "In Wobbleford, expect fog so thick it gets lost,",
  // The weather itself misbehaves: the fog asks locals for directions.
  absurdity: "then asks locals for directions;",
  // Deadpan official sign-off, visibility zero but politeness high.
  signoff: "visibility 0, politeness high.",
} as const;

function buildEntry(): string {
  return [PARTS.opening, PARTS.absurdity, PARTS.signoff].join(" ");
}

// --- gate ----------------------------------------------------------------
interface GateReport {
  ok: boolean;
  characters: number;
  lines: number;
  reason: string;
}

function validateEntry(text: string): GateReport {
  const characters = [...text].length;
  const lines = text.split("\n").length;
  if (characters < 1 || characters > 120) {
    return { ok: false, characters, lines, reason: `length ${characters} outside 1-120` };
  }
  if (lines !== 1) return { ok: false, characters, lines, reason: "not a single line" };
  if (text.trim().length === 0) return { ok: false, characters, lines, reason: "blank" };
  return { ok: true, characters, lines, reason: "passes" };
}

function verifyWritten(file: string, expected: string): string {
  const written = readFileSync(file, "utf8");
  if (written !== expected) throw new Error("read-back mismatch");
  return createHash("sha256").update(written, "utf8").digest("hex");
}

function main(): void {
  const entry = buildEntry();
  const report = validateEntry(entry);
  if (!report.ok) throw new Error(`gate fails: ${report.reason}`);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), "output");
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, "entry.txt");
  writeFileSync(file, entry, "utf8");
  const sha = verifyWritten(file, entry);
  console.log(
    `gate passes: ${report.characters} characters, ${report.lines} line, sha256 ${sha}`,
  );
  console.log(`verified: ${JSON.stringify(entry)}`);
}

main();
