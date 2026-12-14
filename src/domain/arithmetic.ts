import type Decimal from 'decimal.js';
import { CalculatorDecimal } from './decimal';

export type Operator = 'add' | 'subtract' | 'multiply' | 'divide';
export type CalculationError = 'divisionByZero' | 'overflow';
export type CalculationResult =
  | { readonly ok: true; readonly value: string }
  | { readonly ok: false; readonly error: CalculationError };

const operations: Record<Operator, (left: Decimal, right: Decimal) => Decimal> = {
  add: (left, right) => left.plus(right),
  subtract: (left, right) => left.minus(right),
  multiply: (left, right) => left.times(right),
  divide: (left, right) => left.div(right),
};

/** One operation on two numbers, given and returned as decimal text. */
export function calculate(operator: Operator, left: string, right: string): CalculationResult {
  const divisor = new CalculatorDecimal(right);
  if (operator === 'divide' && divisor.isZero()) return { ok: false, error: 'divisionByZero' };

  const value = operations[operator](new CalculatorDecimal(left), divisor);
  return value.isFinite() ? { ok: true, value: value.toString() } : { ok: false, error: 'overflow' };
}
