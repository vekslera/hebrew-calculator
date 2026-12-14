import { formatNumber } from './formatNumber';

describe('formatNumber', () => {
  it.each([
    ['0', '0'],
    ['-0', '0'],
    ['2.50', '2.5'],
    ['-15', '-15'],
    ['999999999999', '999999999999'],
    ['0.000001', '0.000001'],
  ])('shows %s as %s', (value, text) => {
    expect(formatNumber(value)).toBe(text);
  });

  it('rounds to 12 significant digits', () => {
    expect(formatNumber('0.3333333333333333333333333333333333')).toBe('0.333333333333');
    expect(formatNumber('0.9999999999999999999999999999999999')).toBe('1');
  });

  it('uses scientific notation for numbers that do not fit', () => {
    expect(formatNumber('1000000000000')).toBe('1e+12');
    expect(formatNumber('0.0000001')).toBe('1e-7');
  });
});
