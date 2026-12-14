import { tokensOf } from '../test/tokens';
import { evaluate } from './evaluate';

describe('evaluate', () => {
  it.each([
    ['7', '7'],
    ['5.', '5'],
    ['2 + 3 * 4', '14'],
    ['2 * 3 + 4', '10'],
    ['10 - 4 - 3', '3'],
    ['100 / 10 / 2', '5'],
    ['8 / 2 * 4', '16'],
    ['( 2 + 3 ) * 4', '20'],
    ['2 * ( 3 + ( 4 - 1 ) ) / 3', '4'],
    ['20 - ( 5 - 2 )', '17'],
    ['- 5 + 3', '-2'],
    ['5 * ( - 3 )', '-15'],
    ['- ( 2 + 3 ) * 2', '-10'],
  ])('%s = %s', (expression, value) => {
    expect(evaluate(tokensOf(expression))).toEqual({ ok: true, value });
  });

  it('closes the parentheses left open', () => {
    expect(evaluate(tokensOf('2 * ( 3 + ( 4 - 1'))).toEqual({ ok: true, value: '12' });
  });

  it('continues from an earlier result', () => {
    const tokens = [{ type: 'result', value: '-1.5' } as const, ...tokensOf('* 2')];
    expect(evaluate(tokens)).toEqual({ ok: true, value: '-3' });
  });

  it.each([
    ['1 / 0 + 2', 'divisionByZero'],
    ['2 + 1 / ( 3 - 3 )', 'divisionByZero'],
    ['( 1 / 0 ) * 2', 'divisionByZero'],
    ['- ( 1 / 0 )', 'divisionByZero'],
    ['1e60 * 1e60', 'overflow'],
  ])('%s fails with %s', (expression, error) => {
    expect(evaluate(tokensOf(expression))).toEqual({ ok: false, error });
  });

  it('refuses an incomplete expression', () => {
    expect(() => evaluate(tokensOf('2 +'))).toThrow('The expression is incomplete');
  });
});
