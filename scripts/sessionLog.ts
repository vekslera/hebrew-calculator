/** The parts of a Claude Code session log that the transcript reads. */
export type Block =
  | { type: 'text'; text: string }
  | { type: 'tool_use'; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; content?: Content }
  | { type: 'thinking'; thinking: string }
  | { type: 'image' };

export type Content = string | Block[];

interface Origin {
  kind: string;
}

export interface Attachment {
  type: string;
  origin?: Origin;
  prompt?: Content;
  timestamp?: string;
}

export type LogEntry =
  | { type: 'user'; timestamp: string; isMeta?: boolean; origin?: Origin; message: { content: Content } }
  | { type: 'assistant'; timestamp: string; message: { content: Block[] } }
  | { type: 'attachment'; attachment: Attachment }
  // Stands for all the internal entries, which the transcript leaves out.
  | { type: 'api-request' };
