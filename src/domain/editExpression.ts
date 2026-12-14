import type { Operator } from './arithmetic';
import type { Token } from './tokens';

export type ExpressionEdit =
  | { readonly type: 'digit'; readonly digit: string }
  | { readonly type: 'decimal' }
  | { readonly type: 'operator'; readonly operator: Operator }
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'backspace' };

type Tokens = readonly Token[];

const MAX_DIGITS = 12;
const MAX_TOKENS = 100;
const TIMES: Token = { type: 'operator', operator: 'multiply' };

/** The expression after a key. A key that cannot come next returns the same expression. */
export function editExpression(tokens: Tokens, edit: ExpressionEdit): Tokens {
  const edited = apply(tokens, edit);
  return edited.length > MAX_TOKENS ? tokens : edited;
}

/** Whether the expression can be calculated: it ends with a value. */
export function isComplete(tokens: Tokens): boolean {
  const last = tokens.at(-1);
  return last?.type === 'number' || last?.type === 'result' || last?.type === 'close';
}

/** The expression with its open parentheses closed. */
export function closeParentheses(tokens: Tokens): Tokens {
  return [...tokens, ...Array.from({ length: openCount(tokens) }, (): Token => ({ type: 'close' }))];
}

function apply(tokens: Tokens, edit: ExpressionEdit): Tokens {
  switch (edit.type) {
    case 'digit':
      return editNumber(tokens, (text) => appendDigit(text, edit.digit));
    case 'decimal':
      return editNumber(tokens, appendPoint);
    case 'operator':
      return addOperator(tokens, edit.operator);
    case 'open':
      return [...beforeNewValue(tokens), { type: 'open' }];
    case 'close':
      return openCount(tokens) > 0 && isComplete(tokens) ? [...tokens, { type: 'close' }] : tokens;
    case 'backspace':
      return removeLast(tokens);
  }
}

/** Changes the number being typed, or starts a new one. */
function editNumber(tokens: Tokens, change: (text: string) => string): Tokens {
  const last = tokens.at(-1);
  if (last?.type === 'number') return [...tokens.slice(0, -1), { type: 'number', text: change(last.text) }];
  return [...beforeNewValue(tokens), { type: 'number', text: change('0') }];
}

function appendDigit(text: string, digit: string): string {
  if (text === '0') return digit;
  return text.replace('.', '').length < MAX_DIGITS ? text + digit : text;
}

function appendPoint(text: string): string {
  return text.includes('.') ? text : `${text}.`;
}

/** What a new value follows: nothing after a result, and a multiplication sign after another value. */
function beforeNewValue(tokens: Tokens): Tokens {
  if (tokens.at(-1)?.type === 'result') return [];
  return isComplete(tokens) ? [...tokens, TIMES] : tokens;
}

function addOperator(tokens: Tokens, operator: Operator): Tokens {
  const added: Token = { type: 'operator', operator };
  if (isComplete(tokens)) return [...tokens, added];
  if (expectsSign(tokens)) return operator === 'subtract' ? [...tokens, added] : tokens;

  const beforeLast = tokens.slice(0, -1);
  return expectsSign(beforeLast) ? tokens : [...beforeLast, added]; // a minus sign is not replaced
}

/** Whether a minus here would be a sign: at the start, or right after an open parenthesis. */
function expectsSign(tokens: Tokens): boolean {
  return tokens.length === 0 || tokens.at(-1)?.type === 'open';
}

function removeLast(tokens: Tokens): Tokens {
  const last = tokens.at(-1);
  if (!last) return tokens;
  const beforeLast = tokens.slice(0, -1);
  return last.type === 'number' && last.text.length > 1
    ? [...beforeLast, { type: 'number', text: last.text.slice(0, -1) }]
    : beforeLast;
}

function openCount(tokens: Tokens): number {
  return tokens.filter(({ type }) => type === 'open').length - tokens.filter(({ type }) => type === 'close').length;
}
