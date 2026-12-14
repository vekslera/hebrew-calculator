# Design: Hebrew calculator

Date: 2026-12-14. Approved by Alex Veksler in the conversation (see `TRANSCRIPT.txt`).

## Intent

The exam task: a calculator with the four basic arithmetic operations and a suitable set of tests, built entirely with AI tools, with the whole process documented.

## Goals

- Add, subtract, multiply and divide, correctly, including decimals (`0.1 + 0.2 = 0.3`).
- A Hebrew, right-to-left interface, usable by mouse, touch, keyboard and screen reader.
- Code in which the calculation, the state and the interface can each change alone.
- Tests written before the code they test.

## Non-goals

No cloud hosting, no server, no database, no scientific functions, no memory keys, no history, no operator precedence.

## Approaches considered

| Approach | For | Against |
| --- | --- | --- |
| **React + TypeScript + Vite (chosen)** | Clean separation of logic and view; strong tests for both | Needs `npm install` |
| A single HTML file | Opens with a double click | Little engineering or testing to show |
| A Python command line tool | Simplest | Hebrew input and display are awkward in a terminal |

## Behavior

- **Order of calculation:** as pressed, like a pocket calculator: `2 + 3 × 4 = 20`.
- **Keys:** digits, decimal point, `+ − × ÷`, `=`, `C` (clear), `⌫` (delete the last character).
- **Entry:** at most 12 digits; one decimal point; no leading zeros.
- **Operator after operator** replaces the first one.
- **`=` without a second number** does nothing.
- **After a result,** a digit starts a new calculation, and an operator continues from the result.
- **Division by zero** shows a Hebrew message. So does a result too large to show (10^100 and above). A digit, the point, `C` or `⌫` then starts again.
- **Display:** up to 12 significant digits; very large and very small numbers in scientific notation.

## Structure

| Unit | Its one responsibility | Depends on |
| --- | --- | --- |
| `src/domain/decimal.ts` | The configured decimal number type | `decimal.js` |
| `src/domain/arithmetic.ts` | One operation on two numbers | `decimal.ts` |
| `src/domain/calculator.ts` | The state after each key | `arithmetic.ts` |
| `src/domain/formatNumber.ts` | A number as display text | `decimal.ts` |
| `src/strings/he.ts` | The Hebrew text | nothing |
| `src/ui/presentation.ts` | The state as text to show | domain, strings |
| `src/ui/keypadLayout.ts` | Which keys exist and what each does | domain types, strings |
| `src/ui/keyboardMap.ts` | A keyboard key as an action | domain types |
| `src/ui/useKeyboard.ts` | Listening to the keyboard | `keyboardMap.ts` |
| `src/ui/Display.tsx`, `Keypad.tsx` | Rendering only | the above |
| `src/ui/App.tsx` | Wiring the state to the views | the above |

The domain never imports React, the DOM, or the interface; ESLint enforces it.
