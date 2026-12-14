import type { Attachment, Block, Content, LogEntry } from './sessionLog.ts';

interface RenderOptions {
  /** [from, to] pairs, applied to the whole text. */
  redactions: [string, string][];
  maxOutputLines: number;
}

/**
 * A Claude Code session log as readable text: the prompts, the replies, the tool calls and their outputs.
 * Claude Code's own instructions and internal entries are left out.
 */
export function renderTranscript(entries: LogEntry[], { redactions, maxOutputLines }: RenderOptions): string {
  const sections = entries.flatMap((entry) => renderEntry(entry, maxOutputLines));
  const text = sections.map((section) => `${section}\n`).join('\n');
  return redactions.reduce((redacted, [from, to]) => redacted.replaceAll(from, to), text);
}

function renderEntry(entry: LogEntry, maxOutputLines: number): string[] {
  if (entry.type === 'attachment') return renderQueuedPrompt(entry.attachment);
  if (entry.type === 'assistant') return entry.message.content.flatMap((block) => renderReply(block, entry.timestamp));
  if (entry.type !== 'user' || entry.isMeta) return [];
  if (entry.origin?.kind === 'human') return [`${heading('USER', entry.timestamp)}\n${textOf(entry.message.content)}`];
  return blocksOf(entry.message.content)
    .filter((block) => block.type === 'tool_result')
    .map(({ content }) => `--- tool output ---\n${shorten(textOf(content), maxOutputLines)}`);
}

function renderQueuedPrompt({ type, origin, prompt, timestamp }: Attachment): string[] {
  if (type !== 'queued_command' || origin?.kind !== 'human' || !timestamp) return [];
  return [`${heading('USER (sent while Claude was working)', timestamp)}\n${textOf(prompt)}`];
}

function renderReply(block: Block, timestamp: string): string[] {
  if (block.type === 'text') return [`${heading('CLAUDE', timestamp)}\n${block.text}`];
  if (block.type !== 'tool_use') return [];
  const input = Object.entries(block.input).map(([name, value]) => `${name}:\n${inputText(value)}`);
  return [[`--- tool call: ${block.name} ---`, ...input].join('\n')];
}

const heading = (speaker: string, timestamp: string) => `=== ${speaker} · ${timestamp.slice(11, 19)} UTC ===`;

const inputText = (value: unknown) => (typeof value === 'string' ? value : JSON.stringify(value, null, 2));

const blocksOf = (content: Content) => (typeof content === 'string' ? [] : content);

function textOf(content: Content = []): string {
  if (typeof content === 'string') return content;
  return content.map((block) => (block.type === 'text' ? block.text : `[${block.type}]`)).join('\n');
}

function shorten(text: string, maxLines: number): string {
  const lines = text.split('\n');
  if (lines.length <= maxLines) return text;
  return [...lines.slice(0, maxLines), `[... ${lines.length - maxLines} more lines omitted]`].join('\n');
}
