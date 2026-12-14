# Hebrew Calculator Implementation Plan

**Goal:** a tested, Hebrew, four-operation calculator with parentheses that runs locally.
**Architecture:** a pure domain (arithmetic, an expression evaluator, an expression editor, then a reducer) under a thin React interface.
**Tech stack:** TypeScript, React, Vite, Vitest, Testing Library, decimal.js, ESLint.
**Spec:** `docs/DESIGN.md`.
**Execution:** in one session, test first: each test is run and seen to fail before its code is written.

## Global constraints

- Code and documentation in English; interface text in Hebrew, only in `src/strings/he.ts`.
- No network calls, no server, no database.
- 100% coverage of `src/`, except the entry file `main.tsx`.

## Review focus

Inputs the spec implies and a person is likely to meet, each pinned by a test:

1. Enter pressed after clicking a digit with the mouse: calculates, and does not press the digit again.
2. `1000000.1 − 1000000` gives exactly `0.1`.
3. `1 ÷ 3 × 3` gives `1`.
4. Ctrl/Cmd shortcuts (copy, reload) are left to the browser.
5. Typing right after an error starts a clean calculation.
6. Parentheses left open, held down, or nested are handled without a crash.

## Tasks

### 1. Arithmetic and number format
- Files: `src/domain/{decimal,arithmetic,formatNumber}.ts` and tests.
- Produces: `calculate(operator: Operator, left: string, right: string): CalculationResult`, `formatNumber(value: string): string`. Numbers are decimal strings, so no binary rounding enters.
- [x] Failing tests → run → code → run → commit

### 2. Expression evaluator
- Files: `src/domain/{tokens,evaluate}.ts` and test.
- Produces: `evaluate(tokens: readonly Token[]): CalculationResult`, for complete expressions; missing closing parentheses are allowed.
- [x] Failing tests → run → code → run → commit

### 3. Expression editor and calculator state
- Files: `src/domain/{editExpression,calculator}.ts` and tests.
- Produces: `initialState`, `calculatorReducer(state, action): CalculatorState`; actions `digit`, `decimal`, `operator`, `open`, `close`, `equals`, `clear`, `backspace`.
- [x] Failing tests → run → code → run → commit

### 4. Interface
- Files: `src/strings/he.ts`, `src/ui/*`, `src/main.tsx`, `index.html`, and tests through the real `App`.
- [x] Failing tests → run → code → run → commit

### 5. Verification and delivery
- [x] Lint, type check, coverage, build
- [x] A check in a real browser, desktop and 360px
- [x] README, decisions, transcript, public repository, ZIP
