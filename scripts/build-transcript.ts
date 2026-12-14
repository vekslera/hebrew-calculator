// Usage: node scripts/build-transcript.ts <session.jsonl> <redactions.json> <output.txt>
// Needs Node.js 22.18 or later, which runs TypeScript directly.
// The redactions are [from, to] pairs. They name private things, so their file stays out of the repository.
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { renderTranscript } from './renderTranscript.ts';
import type { LogEntry } from './sessionLog.ts';

const MAX_OUTPUT_LINES = 60;
const HEADER = `TRANSCRIPT: Hebrew calculator, built with Claude Code (model: Claude Opus 5.5)

Generated from the session log by scripts/build-transcript.ts; not edited by hand.
- The conversation is kept in its original languages, Hebrew and some English, exactly as it was written.
- Included: every prompt, every reply of the model, every tool call, and the tool outputs.
- Tool outputs are cut after ${MAX_OUTPUT_LINES} lines; each cut is marked.
- Left out: Claude Code's own system instructions, its automatic summary of the conversation,
  and the text of the skills it loaded.
- The session was opened in the folder of another, private project: its name is replaced by
  a placeholder in square brackets, and its instructions are left out.
- Other private details of the developer's computer are replaced by placeholders too.
- The log ends when this file was generated, so the last delivery steps come after it.

`;

const [logPath, redactionsPath, outputPath] = process.argv.slice(2);
if (!logPath || !redactionsPath || !outputPath) {
  throw new Error('Usage: node scripts/build-transcript.ts <session.jsonl> <redactions.json> <output.txt>');
}

const entries = readFileSync(logPath, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => JSON.parse(line) as LogEntry);
const redactions = JSON.parse(readFileSync(redactionsPath, 'utf8')) as [string, string][];
writeFileSync(outputPath, HEADER + renderTranscript(entries, { redactions, maxOutputLines: MAX_OUTPUT_LINES }));
