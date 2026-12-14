import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const button = (name: string) => screen.getByRole('button', { name });
const display = () => screen.getByRole('status', { name: 'תצוגה' });
const expression = () => screen.getByTestId('expression');

async function click(...names: string[]) {
  for (const name of names) await userEvent.click(button(name));
}

beforeEach(() => {
  render(<App />);
});

describe('the screen', () => {
  it('has a Hebrew title, and starts at zero', () => {
    expect(screen.getByRole('heading', { name: 'מחשבון' })).toBeInTheDocument();
    expect(display()).toHaveTextContent(/^0$/);
  });

  it('names every key that is not a digit in Hebrew', () => {
    const names = ['ניקוי', 'מחיקת תו', 'פתיחת סוגריים', 'סגירת סוגריים', 'חיבור', 'חיסור', 'כפל', 'חילוק', 'נקודה עשרונית', 'שווה'];
    for (const name of names) expect(button(name)).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(names.length + 10);
  });
});

describe('calculating with the mouse', () => {
  it.each([
    [['8', 'חיבור', '2'], '10', '8 + 2 ='],
    [['8', 'חיסור', '2'], '6', '8 − 2 ='],
    [['8', 'כפל', '2'], '16', '8 × 2 ='],
    [['8', 'חילוק', '2'], '4', '8 ÷ 2 ='],
    [['2', 'חיסור', '8'], '−6', '2 − 8 ='],
    [['1', 'חילוק', '3', 'כפל', '3'], '1', '1 ÷ 3 × 3 ='],
    [['1', 'נקודה עשרונית', '5', 'חיבור', '2'], '3.5', '1.5 + 2 ='],
  ])('%j gives %s', async (keys, result, calculated) => {
    await click(...keys, 'שווה');
    expect(display().textContent).toBe(result);
    expect(expression().textContent).toBe(calculated);
  });

  it('shows the expression with its parentheses while it is typed', async () => {
    await click('5', 'כפל', 'פתיחת סוגריים', 'חיסור', '3', 'חיבור', '1', 'סגירת סוגריים');
    expect(display().textContent).toBe('5 × (−3 + 1)');
    expect(expression().textContent).toBe('');
    await click('שווה');
    expect(display().textContent).toBe('−10');
  });

  it('corrects with backspace, and starts again with clear', async () => {
    await click('1', '2', 'מחיקת תו');
    expect(display().textContent).toBe('1');
    await click('ניקוי');
    expect(display().textContent).toBe('0');
  });

  it('explains a division by zero in Hebrew', async () => {
    await click('5', 'חילוק', '0', 'שווה');
    expect(display()).toHaveTextContent('אי אפשר לחלק באפס');
    expect(expression().textContent).toBe('5 ÷ 0 =');
    await click('7');
    expect(display().textContent).toBe('7');
  });

  it('explains a result that is too large', async () => {
    await userEvent.keyboard(Array(9).fill('999999999999').join('*') + '=');
    expect(display()).toHaveTextContent('התוצאה גדולה מדי');
  });
});

describe('calculating with the keyboard', () => {
  it.each([
    ['(2+3)*4{Enter}', '20'],
    ['9/3-1=', '2'],
    ['1.5+1,5=', '3'],
    ['12{Backspace}', '1'],
    ['12{Escape}', '0'],
    ['12{Delete}', '0'],
    ['1a2', '12'],
  ])('%s gives %s', async (keys, result) => {
    await userEvent.keyboard(keys);
    expect(display().textContent).toBe(result);
  });

  it('Enter calculates after a digit was clicked, and does not press the digit again', async () => {
    await click('2', 'חיבור', '3');
    await userEvent.keyboard('{Enter}');
    expect(display().textContent).toBe('5');
  });

  it('Enter presses the key reached with Tab', async () => {
    button('7').focus();
    await userEvent.keyboard('{Enter}');
    expect(display().textContent).toBe('7');
  });

  it('leaves shortcuts to the browser', async () => {
    await userEvent.keyboard('{Control>}1{/Control}{Meta>}2{/Meta}{Alt>}3{/Alt}');
    expect(display().textContent).toBe('0');
  });

  it('keeps the browser from handling a key it uses, such as the quick find of "/"', () => {
    const used = createEvent.keyDown(window, { key: '/' });
    const unused = createEvent.keyDown(window, { key: 'F5' });
    fireEvent(window, used);
    fireEvent(window, unused);
    expect(used.defaultPrevented).toBe(true);
    expect(unused.defaultPrevented).toBe(false);
  });
});
