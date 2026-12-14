import Decimal from 'decimal.js';

/**
 * The decimal numbers the calculator works with. They hold more digits than the display shows,
 * so 1 ÷ 3 × 3 rounds back to 1. Beyond 10^100 a number becomes infinite, which is an overflow.
 */
export const CalculatorDecimal = Decimal.clone({ precision: 34, maxE: 99, minE: -99 });
