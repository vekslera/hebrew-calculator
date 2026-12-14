import { calculate } from './arithmetic';

describe('calculate', () => {
  it.each([
    ['add', '2', '3', '5'],
    ['subtract', '2', '3', '-1'],
    ['multiply', '4', '2.5', '10'],
    ['divide', '10', '4', '2.5'],
    ['divide', '0', '5', '0'],
    ['multiply', '-3', '-2', '6'],
  ] as const)('%s: %s, %s = %s', (operator, left, right, value) => {
    expect(calculate(operator, left, right)).toEqual({ ok: true, value });
  });

  it('adds decimals exactly, without binary rounding', () => {
    expect(calculate('add', '0.1', '0.2')).toEqual({ ok: true, value: '0.3' });
  });

  it('keeps the digits that remain after subtracting close numbers', () => {
    expect(calculate('subtract', '1000000.1', '1000000')).toEqual({ ok: true, value: '0.1' });
  });

  it.each(['5', '0', '-5'])('refuses to divide %s by zero', (left) => {
    expect(calculate('divide', left, '0')).toEqual({ ok: false, error: 'divisionByZero' });
  });

  it('reports a result too large to show', () => {
    expect(calculate('multiply', '1e60', '1e60')).toEqual({ ok: false, error: 'overflow' });
  });
});
