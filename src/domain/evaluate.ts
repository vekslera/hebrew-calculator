import { calculate, type CalculationResult, type Operator } from './arithmetic';
import type { Token } from './tokens';

/** The binary operators by level, from the one calculated last to the one calculated first. */
const LEVELS: readonly (readonly Operator[])[] = [
  ['add', 'subtract'],
  ['multiply', 'divide'],
];

/**
 * The value of a complete expression, by the usual order of operations. Parentheses left open are
 * closed at its end. The caller makes sure that the expression is valid (see editExpression.ts).
 */
export function evaluate(tokens: readonly Token[]): CalculationResult {
  let position = 0;

  function readLevel(level: number): CalculationResult {
    const operators = LEVELS[level];
    if (!operators) return readOperand();

    let left = readLevel(level + 1);
    for (;;) {
      const token = tokens[position];
      if (token?.type !== 'operator' || !operators.includes(token.operator)) return left;
      position += 1;
      const right = readLevel(level + 1);
      left = combine(token.operator, left, right);
    }
  }

  function readOperand(): CalculationResult {
    const token = tokens[position];
    position += 1;
    switch (token?.type) {
      case 'number':
        return { ok: true, value: token.text };
      case 'result':
        return { ok: true, value: token.value };
      case 'open': {
        const inner = readLevel(0);
        position += 1; // the closing parenthesis, or the end of the expression
        return inner;
      }
      case 'operator': // a minus sign
        return combine('subtract', { ok: true, value: '0' }, readOperand());
      default:
        throw new Error('The expression is incomplete');
    }
  }

  const result = readLevel(0);
  // A lone number is calculated too, so that "5." becomes 5.
  return combine('add', result, { ok: true, value: '0' });
}

/** One operation on two results: the first error, if there is one, is the answer. */
function combine(operator: Operator, left: CalculationResult, right: CalculationResult): CalculationResult {
  if (!left.ok) return left;
  if (!right.ok) return right;
  return calculate(operator, left.value, right.value);
}
