import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const ENTRY_FILE = "entry.txt";
const OUTPUT_FILE = "entry.txt";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const MAX_CHARS = 160;
const MIN_CHARS = 1;

function fail(msg: string): never {
  console.error(msg);
  process.exit(1);
}

function loadEntry(): string {
  try {
    const raw = readFileSync(join(import.meta.dirname ?? ".", ENTRY_FILE), "utf8");
    const lines = raw.replace(/\r\n/g, "\n").replace(/\n+$/, "");
    if (!lines.trim()) fail("FAIL: entry is whitespace only");
    if (lines.includes("\n")) fail("FAIL: entry must be a single line");
    return lines;
  } catch {
    fail(`FAIL: cannot read ${ENTRY_FILE}`);
  }
}

function validate(text: string): void {
  if (text.length < MIN_CHARS) fail(`FAIL: entry too short (${text.length} < ${MIN_CHARS})`);
  if (text.length > MAX_CHARS) fail(`FAIL: entry over cap (${text.length} > ${MAX_CHARS})`);
}

function saveEntry(text: string): void {
  mkdirSync(outputDir, { recursive: true });
  const outPath = join(outputDir, OUTPUT_FILE);
  writeFileSync(outPath, text + "\n", "utf8");
  const bytes = Buffer.byteLength(text, "utf8");
  console.log(`OK: ${text.length} chars, ${bytes} bytes -> ${outPath}`);
}

const entry = loadEntry();
validate(entry);
saveEntry(entry);
