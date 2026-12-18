// Cat's Out-of-Office — make.fun bounty entry.
//
// Contract: write exactly ONE text to entry.txt inside the output
// directory (MAKEFUN_OUTPUT_DIR, falling back to /output).
// Gate: UTF-8 text, 1-200 characters, not only white space, single line.
// The text is judged pairwise as the funniest one-line out-of-office
// auto-reply a cat leaves while its owner is on vacation.

import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The judged line.
// Voice: cat self-promotion the instant the human leaves ("I'm in
// charge now"), followed by a bureaucratic triad — received, judged,
// knocked — that starts as office-speak and escalates to the classic
// cat move of knocking things off the desk. "judged from the top of
// the fridge" pins the reviewer to the cat's seat of authority: the
// highest perch in the house, looking down on your email.
const OUT_OF_OFFICE_REPLY =
  "My human is on vacation, so I'm in charge now. Your email has been received, judged from the top of the fridge, and knocked off the desk.";

// Fail fast unless the line satisfies every gate rule, so a bad edit
// can never silently produce an invalid entry. Each rule is its own
// named check so a failure message points at exactly what broke.
function checkCharacterCount(reply: string): void {
  const characterCount = [...reply].length;
  if (characterCount < 1 || characterCount > 200) {
    throw new Error(
      `character-count check failed: entry must be 1-200 characters, got ${characterCount}`,
    );
  }
}

function checkNotOnlyWhiteSpace(reply: string): void {
  if (reply.trim().length === 0) {
    throw new Error(
      "white-space check failed: entry must not be only white space",
    );
  }
}

function checkSingleLine(reply: string): void {
  if (reply.includes("\n") || reply.includes("\r")) {
    throw new Error(
      "single-line check failed: entry must contain no CR/LF",
    );
  }
}

function checkUtf8RoundTrip(reply: string): void {
  // The gate requires UTF-8 text. Encoding and decoding must reproduce
  // the line exactly; a mismatch would mean characters that cannot be
  // represented cleanly (e.g. lone surrogates) sneaking into entry.txt.
  const byteLength = Buffer.byteLength(reply, "utf8");
  const roundTripped = Buffer.from(reply, "utf8").toString("utf8");
  if (roundTripped !== reply) {
    throw new Error(
      `utf8 check failed: line does not round-trip as UTF-8 (${byteLength} bytes)`,
    );
  }
}

function validateReply(reply: string): void {
  checkCharacterCount(reply);
  checkNotOnlyWhiteSpace(reply);
  checkSingleLine(reply);
  checkUtf8RoundTrip(reply);
}

function main(): void {
  validateReply(OUT_OF_OFFICE_REPLY);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outputPath = join(outputDir, "entry.txt");

  writeFileSync(outputPath, OUT_OF_OFFICE_REPLY, {
    encoding: "utf8",
    mode: 0o644,
  });
  // writeFileSync's mode only applies on creation; chmod guarantees
  // 0644 even if entry.txt already existed with different permissions.
  chmodSync(outputPath, 0o644);
}

main();
