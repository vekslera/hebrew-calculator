import { tokensOf } from '../test/tokens';
import { calculatorReducer, initialState, type CalculatorAction, type CalculatorState } from './calculator';

const actions: Record<string, CalculatorAction> = {
  '+': { type: 'operator', operator: 'add' },
  '-': { type: 'operator', operator: 'subtract' },
  '*': { type: 'operator', operator: 'multiply' },
  '/': { type: 'operator', operator: 'divide' },
  '(': { type: 'open' },
  ')': { type: 'close' },
  '.': { type: 'decimal' },
  '=': { type: 'equals' },
  C: { type: 'clear' },
  '<': { type: 'backspace' },
};

/** The state after a row of keys, such as "12+3=". */
function press(keys: string, from: CalculatorState = initialState): CalculatorState {
  return [...keys].reduce(
    (state, key) => calculatorReducer(state, actions[key] ?? { type: 'digit', digit: key }),
    from,
  );
}

const result = (value: string) => [{ type: 'result', value }];

describe('typing an expression', () => {
  it.each([
    ['a number', '120', '120'],
    ['a number without leading zeros', '007', '7'],
    ['a decimal', '3.14', '3.14'],
    ['a decimal that starts with the point', '.5', '0.5'],
    ['a second point is ignored', '1.2.3', '1.23'],
    ['zeros after the point', '1.00', '1.00'],
    ['at most 12 digits', '1234567890123', '123456789012'],
    ['12 digits besides the point', '1.234567890123', '1.23456789012'],
    ['operators', '2+3*4', '2 + 3 * 4'],
    ['an operator replaces the one before it', '2+*3', '2 * 3'],
    ['a decimal after an operator', '2+.5', '2 + 0.5'],
    ['a minus sign at the start', '-5', '- 5'],
    ['a minus sign after an open parenthesis', '2*(-5)', '2 * ( - 5 )'],
    ['an operator does not replace a minus sign', '-+5', '- 5'],
    ['only a minus may follow an open parenthesis', '(*5', '( 5'],
    ['nested parentheses', '((1+2)*3)', '( ( 1 + 2 ) * 3 )'],
    ['a closing parenthesis with nothing open is ignored', '1+2)', '1 + 2'],
    ['empty parentheses cannot be closed', '()5', '( 5'],
    ['parentheses cannot be closed after an operator', '(1+)2', '( 1 + 2'],
    ['a number before a parenthesis multiplies it', '2(3', '2 * ( 3'],
    ['a parenthesis after a parenthesis multiplies it', '(2)(3', '( 2 ) * ( 3'],
    ['a digit after a parenthesis multiplies it', '(2)3', '( 2 ) * 3'],
    ['a point after a parenthesis multiplies it', '(2).5', '( 2 ) * 0.5'],
  ])('%s: %s', (_name, keys, expression) => {
    expect(press(keys).tokens).toEqual(tokensOf(expression));
  });

  it('ignores an operator other than minus at the start', () => {
    expect(press('*')).toBe(initialState);
  });

  it('stops at 100 parts, even when a key is held down', () => {
    const full = press('('.repeat(5000));
    expect(full.tokens).toHaveLength(100);
    expect(press('-', full)).toBe(full);
  });

  it('calculates a full expression', () => {
    expect(press('('.repeat(98) + '7=').tokens).toEqual(result('7'));
  });
});

describe('equals', () => {
  it.each([
    ['2+3*4=', '14'],
    ['(2+3)*4=', '20'],
    ['0.1+0.2=', '0.3'],
    ['1/3*3=', '0.9999999999999999999999999999999999'],
    ['5*(-3)=', '-15'],
  ])('%s gives %s', (keys, value) => {
    expect(press(keys).tokens).toEqual(result(value));
  });

  it('keeps the expression it calculated, with its parentheses closed', () => {
    expect(press('2*((3+4=').completed).toEqual(tokensOf('2 * ( ( 3 + 4 ) )'));
  });

  it.each(['', '2+', '2*(', '-'])('does nothing after "%s"', (keys) => {
    const before = press(keys);
    expect(press('=', before)).toBe(before);
  });

  it('does nothing when pressed again', () => {
    const before = press('2+3=');
    expect(press('=', before)).toBe(before);
  });
});

describe('after a result', () => {
  it.each([
    ['a digit', '7', '7'],
    ['the point', '.', '0.'],
    ['an open parenthesis', '(', '('],
  ])('%s starts a new expression', (_name, key, expression) => {
    expect(press('2+3=' + key)).toEqual({ tokens: tokensOf(expression), completed: null, error: null });
  });

  it('an operator continues from the result', () => {
    expect(press('2+3=*4=').tokens).toEqual(result('20'));
  });

  it('a closing parenthesis is ignored', () => {
    const before = press('2+3=');
    expect(press(')', before)).toBe(before);
  });

  it('backspace removes the whole result', () => {
    expect(press('1/3=<')).toEqual(initialState);
  });
});

describe('errors', () => {
  it('reports a division by zero, with its expression', () => {
    expect(press('5/0=')).toEqual({ tokens: [], completed: tokensOf('5 / 0'), error: 'divisionByZero' });
  });

  it('stays until a valid key is pressed', () => {
    const error = press('5/0=');
    expect(press('*)=', error)).toBe(error);
  });

  it.each([
    ['7', tokensOf('7')],
    ['-', tokensOf('-')],
    ['<', []],
    ['C', []],
  ])('%s starts again', (key, tokens) => {
    expect(press('5/0=' + key)).toEqual({ tokens, completed: null, error: null });
  });
});

describe('correcting', () => {
  it.each([
    ['a digit', '123<', '12'],
    ['a whole number', '2+3<', '2 +'],
    ['an operator', '2+<', '2'],
    ['a parenthesis', '(2)<', '( 2'],
  ])('backspace removes %s', (_name, keys, expression) => {
    expect(press(keys).tokens).toEqual(tokensOf(expression));
  });

  it('backspace on an empty expression does nothing', () => {
    expect(press('<')).toBe(initialState);
  });

  it('clear removes everything', () => {
    expect(press('2*(3+4C')).toEqual(initialState);
  });
});
