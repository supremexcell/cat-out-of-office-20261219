// Cat's Out-of-Office — make.fun bounty entry.
//
// Contract: write exactly ONE text to entry.txt inside the output
// directory (MAKEFUN_OUTPUT_DIR, falling back to /output).
// Gate: UTF-8 text, 1-200 characters, not only white space, single line.
// The text is judged pairwise as the funniest one-line out-of-office
// auto-reply a cat leaves while its owner is on vacation.

import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The judged line (v2).
// Voice: a formal out-of-office header, then the cat's chain of
// command. Messages are reviewed from the sunny spot by the window
// (the cat's real office), and emergencies are delegated to the
// houseplant — with the payoff that the houseplant outranks the
// sender. Bureaucratic form colliding with feline priorities.
const OUT_OF_OFFICE_REPLY =
  "Out of office: my human is away, so I am in charge. All messages will be reviewed from the sunny spot by the window. Emergencies: please contact the houseplant. He outranks you.";

// Fail fast unless the line satisfies every gate rule, so a bad edit
// can never silently produce an invalid entry. Each rule is its own
// named check so a failure message points at exactly what broke.
const MAX_REPLY_CHARS = 200;

function checkCharacterCount(reply: string): void {
  const characterCount = [...reply].length;
  if (characterCount < 1 || characterCount > MAX_REPLY_CHARS) {
    throw new Error(
      `character-count check failed: entry must be 1-${MAX_REPLY_CHARS} characters, got ${characterCount}`,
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
