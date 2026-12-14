# Hebrew calculator

A calculator for the four basic arithmetic operations, with parentheses and a Hebrew interface. It runs locally in the browser: no server, no cloud, no database.

It was built entirely with an AI tool, Claude Code, as the entrance exam of an AI course for experienced developers. [How AI was used](#how-ai-was-used) describes the process, and [TRANSCRIPT.txt](TRANSCRIPT.txt) is the full record.

<img src="docs/images/calculator.jpg" alt="The calculator, showing 2 × (3 + 4) × (−1.5) = −21" width="270">

## Run it

You need [Node.js](https://nodejs.org) 22.12 or later.

```
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the application for development |
| `npm test` | Runs all the tests |
| `npm run coverage` | Runs the tests, and fails below 100% coverage |
| `npm run lint` | ESLint and the TypeScript type check |
| `npm run build`, then `npm run preview` | Builds the production version and serves it locally |

## Use it

Click the keys, or type:

| Key | Action |
| --- | --- |
| `0`–`9`, `.` | Type a number |
| `+` `-` `*` `/` | Add, subtract, multiply, divide |
| `(` `)` | Parentheses |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last character |
| `Esc` or `Delete` | Clear |

- The usual order of operations applies: `2 + 3 × 4 = 14`, and `(2 + 3) × 4 = 20`.
- Decimals are exact: `0.1 + 0.2 = 0.3`.
- A minus at the start or after `(` makes a number negative: `5 × (−3)`.
- Dividing by zero shows a message in Hebrew.

The full behavior is in [docs/DESIGN.md](docs/DESIGN.md).

## How it is built

TypeScript, React and Vite, with `decimal.js` for exact decimals. Tests use Vitest and Testing Library.

```
src/
  domain/    The calculation. Pure code that knows nothing of React or the browser.
    arithmetic.ts       one operation on two numbers
    evaluate.ts         the value of an expression: parentheses and order of operations
    editExpression.ts   what each key does to the expression, and what may follow what
    calculator.ts       the state: typing, result or error
    formatNumber.ts     a number as display text
  ui/        The interface: display, keypad, keyboard.
  strings/   All the Hebrew text.
scripts/     Builds TRANSCRIPT.txt from the AI tool's session log (needs Node.js 22.18 or later).
docs/        Design, plan and decisions.
```

The code follows the SOLID principles, single responsibility first. Each file has one reason to change, and the interface depends on the calculation, never the other way round. An ESLint rule enforces that.

## Tests

The tests were written before the code they test, and cover 100% of `src/` except the entry file `main.tsx`.

- **The calculation:** the four operations, order of operations, nested and unclosed parentheses, negative numbers, exact decimals, division by zero, overflow.
- **The typing rules:** every key in every position that matters, corrections, limits.
- **The interface:** the real application, used by mouse and by keyboard, in Hebrew.

## How AI was used

**Tool:** Claude Code, with the Claude Opus 5.5 model. It wrote all the code, tests and documents. Alex Veksler set the requirements, chose between proposals and changed the design along the way.

**Skills loaded** (reusable instructions for the agent): *Superpowers*, for designing before coding, planning, test-first development and verification; and *SOLID principles*, for the structure of the code.

**The steps:**

1. Claude read the exam page, summarized the task, and proposed three approaches and a design. No code was written before Alex approved it.
2. The design and the plan were written and committed.
3. Each part was built test first: the tests were run and failed, the code was written, and they passed.
4. The result was checked in a real browser, at desktop and phone widths, in light and dark.

**What changed on feedback:**

| Feedback | Change |
| --- | --- |
| Alex: parentheses are missing | The calculator was redesigned around whole expressions, and the order of operations changed with it |
| Alex: keep separate `dev` and `main` branches | Development moved to `dev`; `main` receives only tested releases |
| Alex: which language, and browser or Windows application? | Work stopped until Alex chose the browser |
| Browser check: a long expression was cut mid-line | The display's height was fixed, which the automated tests could not have caught |
| Alex: Gmail refuses the ZIP | The last `.js` files, which Gmail blocks, became typed TypeScript |
| Alex: `×` instead of `+` in the logo | Changed |

The reasons behind each choice, and who made it, are in [docs/DECISIONS.md](docs/DECISIONS.md).
