import { CalculatorDecimal } from './decimal';

const SIGNIFICANT_DIGITS = 12;
const SMALLEST_PLAIN_EXPONENT = -6;

/** A number as display text: at most 12 significant digits, in scientific notation when it does not fit. */
export function formatNumber(value: string): string {
  const rounded = new CalculatorDecimal(value).toSignificantDigits(SIGNIFICANT_DIGITS);
  if (rounded.isZero()) return '0';
  const isPlain = rounded.e >= SMALLEST_PLAIN_EXPONENT && rounded.e < SIGNIFICANT_DIGITS;
  return isPlain ? rounded.toFixed() : rounded.toExponential();
}
