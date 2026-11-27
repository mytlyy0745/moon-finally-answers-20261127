// moon-finally-answers-20261127 — main.ts
//
// Writes the Moon's one-line comeback to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Node 22+, standard library only, fully deterministic.
//
// The entry line itself lives in entry.txt next to this file, so the text
// and the program that ships it stay separate and easy to audit.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MIN_CHARS = 1;
const MAX_CHARS = 240;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Resolve the directory this file lives in, so the program works no matter
// which working directory the grader invokes it from.
const here = dirname(fileURLToPath(import.meta.url));

// The destination comes from the environment, falling back to /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");

// Load the line as raw bytes and decode strictly: a plain "utf8" read
// would silently replace malformed sequences with U+FFFD, which could
// ship a different line than the one in entry.txt. fatal decoding fails
// loudly instead, and what we write is exactly the bytes we read.
const rawBytes = readFileSync(join(here, "entry.txt"));
let raw: string;
try {
  raw = new TextDecoder("utf-8", { fatal: true }).decode(rawBytes);
} catch {
  fail("entry.txt is not valid UTF-8");
}

// The gate: one line, 1-240 Unicode code points, and not only whitespace.
const points = [...raw];
if (points.length < MIN_CHARS || points.length > MAX_CHARS) {
  fail(`entry is ${points.length} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`);
}
if (raw.includes("\n") || raw.includes("\r")) {
  fail("entry must be a single line with no line breaks");
}
if (raw.trim().length === 0) {
  fail("entry must not be only whitespace");
}

// Write the original bytes out untouched, then read them back and compare
// byte for byte, so the shipped file is exactly entry.txt, not a re-encoding.
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, rawBytes);
const written = readFileSync(outPath);
if (!written.equals(rawBytes)) {
  fail("verification failed: output differs from entry.txt");
}

console.log(`wrote ${points.length} characters (${rawBytes.length} bytes) to ${outPath}`);
