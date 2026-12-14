# Hebrew Calculator Implementation Plan

**Goal:** a tested, Hebrew, four-operation calculator that runs locally.
**Architecture:** a pure domain (arithmetic, then a reducer) under a thin React interface.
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

## Tasks

### 1. Arithmetic and number format
- Files: `src/domain/{decimal,arithmetic,formatNumber}.ts` and tests.
- Produces: `calculate(operator: Operator, left: string, right: string): CalculationResult`, `formatNumber(value: string): string`. Numbers are decimal strings, so no binary rounding enters.
- [ ] Failing tests → run → code → run → commit

### 2. Calculator state
- File: `src/domain/calculator.ts` and test.
- Produces: `initialState`, `calculatorReducer(state, action): CalculatorState`; actions `digit`, `decimal`, `operator`, `equals`, `clear`, `backspace`.
- [ ] Failing tests → run → code → run → commit

### 3. Interface
- Files: `src/strings/he.ts`, `src/ui/*`, `src/main.tsx`, `index.html`, and tests through the real `App`.
- [ ] Failing tests → run → code → run → commit

### 4. Verification and delivery
- [ ] Lint, type check, coverage, build
- [ ] A check in a real browser, desktop and 360px
- [ ] README, decisions, transcript, public repository, ZIP
