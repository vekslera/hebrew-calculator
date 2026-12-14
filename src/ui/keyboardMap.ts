import type { CalculatorAction } from '../domain/calculator';

const actions = new Map<string, CalculatorAction>([
  ...[...'0123456789'].map((digit): [string, CalculatorAction] => [digit, { type: 'digit', digit }]),
  ['.', { type: 'decimal' }],
  [',', { type: 'decimal' }], // the decimal key of some numeric keypads
  ['+', { type: 'operator', operator: 'add' }],
  ['-', { type: 'operator', operator: 'subtract' }],
  ['*', { type: 'operator', operator: 'multiply' }],
  ['/', { type: 'operator', operator: 'divide' }],
  ['(', { type: 'open' }],
  [')', { type: 'close' }],
  ['=', { type: 'equals' }],
  ['Enter', { type: 'equals' }],
  ['Backspace', { type: 'backspace' }],
  ['Escape', { type: 'clear' }],
  ['Delete', { type: 'clear' }],
]);

/** What a keyboard key does in the calculator, if anything. */
export function actionForKey(key: string): CalculatorAction | undefined {
  return actions.get(key);
}
