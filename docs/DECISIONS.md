# Decisions

Who decided each point, and why. "Alex" is the developer who directed the work; "Claude" is the AI tool. Claude's calls were open to Alex's correction.

| # | Point | Decision | Who | Why |
| --- | --- | --- | --- | --- |
| D1 | Platform and language | A web application in TypeScript, React and Vite, run locally in the browser | Claude proposed, Alex confirmed | Runs on any system; a packaged Windows application would pass the 5MB limit |
| D2 | Parentheses | Added | Alex, after the first design | A simple calculator is expected to have them |
| D3 | Order of operations | The usual one (`2 + 3 × 4 = 14`), instead of the first design's key-by-key calculation (`20`) | Claude, told to Alex | Follows from D2: parentheses only make sense in a whole expression |
| D4 | Branches | `dev` for development, `main` for tested releases | Alex | Keeps `main` always working |
| D5 | Numbers | `decimal.js`, 34 digits inside and 12 on the display | Claude | JavaScript's own numbers give `0.1 + 0.2 = 0.30000000000000004`; the hidden digits let `1 ÷ 3 × 3` show `1` |
| D6 | Invalid input | A key that cannot come next is ignored | Claude | There is no "syntax error" to explain to the user |
| D7 | Implied multiplication | `2(3 + 4)` gets a visible `×` | Claude | The user sees exactly what will be calculated |
| D8 | Negative numbers | `−` at the start or after `(` | Claude | Needs no extra `±` key |
| D9 | Mouse, then Enter | A click does not move the focus to the key | Claude | Otherwise Enter would press the clicked digit again instead of calculating |
| D10 | Languages | Code and documents in English, interface in Hebrew, transcript in its original Hebrew | Alex; the transcript: Claude, told to Alex | A translated transcript would not be a faithful one |
| D11 | Questionnaire | In the ZIP only, never in the public repository | Claude, told to Alex | It holds personal details |
| D12 | Hosting and data | None: no cloud, server or database | Alex | Not needed for the task |
| D13 | Language of the tools' files | TypeScript too: the linter's configuration and the transcript generator were JavaScript until 1.0.1 | Claude, after Alex reported the problem | Gmail refuses a ZIP that holds `.js` files, so the first ZIP could not be mailed; now their types are checked as well |
| D14 | Logo | `×` instead of `+` | Alex | Alex's preference |
