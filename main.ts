// Cat's Out-of-Office — make.fun bounty entry.
//
// Writes ONE line to /output/entry.txt: the out-of-office auto-reply a
// cat leaves while its owner is on vacation. The gate wants UTF-8 text
// of 1..200 characters, not only white space; the judge compares lines
// pairwise on subject fit, funniness, cat voice, punch, and freshness.

import { writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// The auto-reply. Voice: a cat that has promoted itself to management
// the moment its human left, processing the inbox with feline contempt.
// The bureaucratic triad (received, judged, knocked) escalates from
// office-speak to the one thing every cat does to everything on a desk;
// "judged from the top of the fridge" pins the reviewer to the cat's
// favorite seat of authority.
const AUTO_REPLY =
  "My human is on vacation, so I'm in charge now. " +
  "Your email has been received, judged from the top of the fridge, " +
  "and knocked off the desk.";

function validate(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`auto-reply must be 1..200 characters, got ${chars}`);
  }
  if (line.trim().length === 0) {
    throw new Error("auto-reply must not be only white space");
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("auto-reply must be a single line");
  }
}

function main(): void {
  validate(AUTO_REPLY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, AUTO_REPLY, { encoding: "utf8", mode: 0o644 });
  chmodSync(outPath, 0o644);
}

main();
