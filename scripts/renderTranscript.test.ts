import { describe, expect, it } from 'vitest';
import { renderTranscript } from './renderTranscript.ts';
import type { Block, Content, LogEntry } from './sessionLog.ts';

const timestamp = '2026-12-14T14:08:09.123Z';
const human: LogEntry = { type: 'user', timestamp, origin: { kind: 'human' }, message: { content: 'Build a calculator' } };
const assistant = (block: Block): LogEntry => ({ type: 'assistant', timestamp, message: { content: [block] } });
const toolResult = (content: Content): LogEntry => ({
  type: 'user',
  timestamp,
  message: { content: [{ type: 'tool_result', content }] },
});
const render = (...entries: LogEntry[]) => renderTranscript(entries, { redactions: [], maxOutputLines: 3 });

describe('renderTranscript', () => {
  it('shows the prompts and the replies, in order', () => {
    expect(render(human, assistant({ type: 'text', text: 'Which kind?' }))).toBe(
      '=== USER · 14:08:09 UTC ===\nBuild a calculator\n\n=== CLAUDE · 14:08:09 UTC ===\nWhich kind?\n',
    );
  });

  it('shows a prompt sent while the model was working', () => {
    const attachment = { type: 'queued_command', origin: { kind: 'human' }, prompt: 'Add parentheses', timestamp };
    expect(render({ type: 'attachment', attachment })).toContain(
      '=== USER (sent while Claude was working) · 14:08:09 UTC ===\nAdd parentheses',
    );
  });

  it('shows what each tool was asked, with its text as written', () => {
    const text = render(assistant({ type: 'tool_use', name: 'Bash', input: { command: 'npm test\nnpm run lint' } }));
    expect(text).toContain('--- tool call: Bash ---\ncommand:\nnpm test\nnpm run lint');
  });

  it('shows a tool input that is not text as JSON', () => {
    expect(render(assistant({ type: 'tool_use', name: 'Plan', input: { done: [1] } }))).toContain('done:\n[\n  1\n]');
  });

  it('shortens a long tool output, and says so', () => {
    expect(render(toolResult('1\n2\n3\n4\n5'))).toContain('1\n2\n3\n[... 2 more lines omitted]');
  });

  it('marks an image in a tool output', () => {
    expect(render(toolResult([{ type: 'text', text: 'ok' }, { type: 'image' }]))).toContain('ok\n[image]');
  });

  it('leaves out instructions, notices and internal entries', () => {
    const notice = { type: 'queued_command', origin: { kind: 'task-notification' }, prompt: 'done', timestamp };
    const entries: LogEntry[] = [
      { type: 'user', timestamp, message: { content: 'a notice written by the tool itself' } },
      { type: 'user', isMeta: true, timestamp, message: { content: [{ type: 'text', text: 'skill text' }] } },
      { type: 'attachment', attachment: notice },
      { type: 'attachment', attachment: { type: 'instructions' } },
      assistant({ type: 'thinking', thinking: '' }),
      { type: 'api-request' },
    ];
    expect(render(...entries)).toBe('');
  });

  it('applies the redactions everywhere', () => {
    const redactions: [string, string][] = [['calculator', '[x]']];
    expect(renderTranscript([human, toolResult('calculator')], { redactions, maxOutputLines: 3 })).not.toContain('calculator');
  });
});
