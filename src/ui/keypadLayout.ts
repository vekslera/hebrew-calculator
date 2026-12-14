import type { Operator } from '../domain/arithmetic';
import type { CalculatorAction } from '../domain/calculator';
import { he } from '../strings/he';
import { operatorSymbols } from './operatorSymbols';

export interface Key {
  readonly label: string;
  /** What a screen reader says. */
  readonly name: string;
  readonly kind: 'digit' | 'operator' | 'edit' | 'equals';
  readonly action: CalculatorAction;
}

const digit = (value: string): Key => ({
  label: value,
  name: value,
  kind: 'digit',
  action: { type: 'digit', digit: value },
});

const operator = (value: Operator): Key => ({
  label: operatorSymbols[value],
  name: he.keys[value],
  kind: 'operator',
  action: { type: 'operator', operator: value },
});

/** The keys in rows of four, from left to right. */
export const keypadLayout: readonly Key[] = [
  { label: 'C', name: he.keys.clear, kind: 'edit', action: { type: 'clear' } },
  { label: '(', name: he.keys.open, kind: 'edit', action: { type: 'open' } },
  { label: ')', name: he.keys.close, kind: 'edit', action: { type: 'close' } },
  operator('divide'),
  digit('7'),
  digit('8'),
  digit('9'),
  operator('multiply'),
  digit('4'),
  digit('5'),
  digit('6'),
  operator('subtract'),
  digit('1'),
  digit('2'),
  digit('3'),
  operator('add'),
  digit('0'),
  { label: '.', name: he.keys.decimal, kind: 'digit', action: { type: 'decimal' } },
  { label: '⌫', name: he.keys.backspace, kind: 'edit', action: { type: 'backspace' } },
  { label: '=', name: he.keys.equals, kind: 'equals', action: { type: 'equals' } },
];
