import type { CalculationError } from '../domain/arithmetic';

/** All the text of the interface. */
export const he = {
  title: 'מחשבון',
  display: 'תצוגה',
  keypad: 'מקשים',
  keys: {
    clear: 'ניקוי',
    backspace: 'מחיקת תו',
    open: 'פתיחת סוגריים',
    close: 'סגירת סוגריים',
    add: 'חיבור',
    subtract: 'חיסור',
    multiply: 'כפל',
    divide: 'חילוק',
    decimal: 'נקודה עשרונית',
    equals: 'שווה',
  },
  errors: {
    divisionByZero: 'אי אפשר לחלק באפס',
    overflow: 'התוצאה גדולה מדי',
  } satisfies Record<CalculationError, string>,
};
