# Design: Hebrew calculator

Date: 2026-12-14. Approved by Alex Veksler in the conversation (see `TRANSCRIPT.txt`).

**Revised the same day, before any code:** Alex asked for parentheses. The calculator now takes a whole expression instead of calculating after each key, and follows the usual order of operations (`docs/DECISIONS.md`, D2 and D3). The first version is in the git history.

## Intent

The exam task: a calculator with the four basic arithmetic operations and a suitable set of tests, built entirely with AI tools, with the whole process documented.

## Goals

- Add, subtract, multiply and divide, with parentheses, correctly, including decimals (`0.1 + 0.2 = 0.3`).
- A Hebrew, right-to-left interface, usable by mouse, touch, keyboard and screen reader.
- Code in which the calculation, the state and the interface can each change alone.
- Tests written before the code they test.

## Non-goals

No cloud hosting, no server, no database, no scientific functions, no memory keys, no history.

## Approaches considered

| Approach | For | Against |
| --- | --- | --- |
| **React + TypeScript + Vite (chosen)** | Clean separation of logic and view; strong tests for both | Needs `npm install` |
| A single HTML file | Opens with a double click | Little engineering or testing to show |
| A Python command line tool | Simplest | Hebrew input and display are awkward in a terminal |

## Behavior

- **The expression is calculated on `=`,** by the usual order: parentheses, then `×` and `÷`, then `+` and `−`, each level from left to right. `2 + 3 × 4 = 14`; `(2 + 3) × 4 = 20`.
- **Keys:** digits, decimal point, `+ − × ÷`, `(`, `)`, `=`, `C` (clear), `⌫` (delete the last character).
- **Only valid expressions can be typed.** A key that cannot come next is ignored, for example `)` with nothing open, or `×` at the start.
- **Numbers:** at most 12 digits; one decimal point; no leading zeros.
- **Operator after operator** replaces the first one.
- **Negative numbers:** `−` at the start or after `(` is a minus sign: `5 × (−3) = −15`.
- **A multiplication sign is added, and shown,** when it is implied: `2(3 + 4)` becomes `2 × (3 + 4)`.
- **`=` closes the parentheses left open.** It does nothing while the expression is incomplete, for example `2 +`.
- **After a result,** a digit, the point or `(` starts a new expression; an operator continues from the result.
- **Division by zero** shows a Hebrew message. So does a result too large to show (10^100 and above). The next valid key starts again.
- **Display:** results have up to 12 significant digits; very large and very small numbers use scientific notation.
- **Length:** an expression has at most 100 parts (numbers, operators, parentheses).

## Structure

| Unit | Its one responsibility | Depends on |
| --- | --- | --- |
| `src/domain/decimal.ts` | The configured decimal number type | `decimal.js` |
| `src/domain/arithmetic.ts` | One operation on two numbers | `decimal.ts` |
| `src/domain/formatNumber.ts` | A number as display text | `decimal.ts` |
| `src/domain/tokens.ts` | What an expression is made of | nothing |
| `src/domain/evaluate.ts` | An expression's value | `arithmetic.ts`, `tokens.ts` |
| `src/domain/editExpression.ts` | The expression after a key, and what may follow what | `tokens.ts` |
| `src/domain/calculator.ts` | The state after each key: editing, result, error | the above |
| `src/strings/he.ts` | The Hebrew text | nothing |
| `src/ui/presentation.ts` | The state as text to show | domain, strings |
| `src/ui/keypadLayout.ts` | Which keys exist and what each does | domain types, strings |
| `src/ui/keyboardMap.ts` | A keyboard key as an action | domain types |
| `src/ui/useKeyboard.ts` | Listening to the keyboard | `keyboardMap.ts` |
| `src/ui/Display.tsx`, `Keypad.tsx` | Rendering only | the above |
| `src/ui/App.tsx` | Wiring the state to the views | the above |

The domain never imports React, the DOM, or the interface; ESLint enforces it.
