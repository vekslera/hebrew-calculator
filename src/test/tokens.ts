import type { Operator } from '../domain/arithmetic';
import type { Token } from '../domain/tokens';

const symbols: Record<string, Operator> = { '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' };

/** Test helper: an expression written with spaces, such as "( 2 + 3 ) * 4", as tokens. */
export function tokensOf(expression: string): Token[] {
  return expression.split(' ').map((part): Token => {
    if (part === '(') return { type: 'open' };
    if (part === ')') return { type: 'close' };
    const operator = symbols[part];
    return operator ? { type: 'operator', operator } : { type: 'number', text: part };
  });
}
