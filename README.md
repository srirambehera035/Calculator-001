# Calculator

A responsive, keyboard-friendly calculator built with vanilla HTML, CSS, and JavaScript — no frameworks, no build step, no dependencies beyond a Google Font. Styled as a retro desk calculator with an LCD-style display and tactile, physically-styled keys.

![type](https://img.shields.io/badge/type-frontend-blue) ![stack](https://img.shields.io/badge/stack-HTML%2FCSS%2FJS-orange) ![license](https://img.shields.io/badge/license-MIT-green)

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Demo](#demo)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Usage](#usage)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [How it works](#how-it-works)
- [Design decisions](#design-decisions)
- [Known limitations](#known-limitations)
- [Possible improvements](#possible-improvements)
- [Browser support](#browser-support)
- [License](#license)

---

## Overview

This project is a single-page calculator that supports the four basic arithmetic operations (addition, subtraction, multiplication, division), plus percentage conversion, decimal input, backspace, and full clear. It's built entirely with static files — `index.html`, `style.css`, and `script.js` — so it can be opened directly in a browser or deployed to any static host (GitHub Pages, Render, Netlify, Vercel, etc.) with zero configuration.

## Features

- **Core operations** — addition (`+`), subtraction (`−`), multiplication (`×`), division (`÷`)
- **Percentage key (`%`)** — converts the current value to its percentage equivalent
- **Decimal input** — guards against multiple decimal points in one number
- **Backspace (`DEL`)** — deletes the last digit without clearing the whole entry
- **All clear (`AC`)** — resets the calculator to its initial state
- **Running expression preview** — the display shows the previous value and operator above the current number, so you can see what's being calculated
- **Division-by-zero handling** — shows `Error` instead of `Infinity` or `NaN`, and the calculator recovers cleanly on the next input
- **Floating-point cleanup** — results like `0.1 + 0.2` are rounded to avoid ugly values such as `0.30000000000000004`
- **Full keyboard support** — every key on screen has a matching keyboard shortcut (see [Keyboard shortcuts](#keyboard-shortcuts))
- **Visual press feedback** — buttons depress and change shade briefly on click/keypress, mimicking a physical keypad
- **Responsive layout** — CSS Grid keeps the keypad aligned at any screen width; the calculator scales down on narrow viewports
- **Chained operations** — supports sequences like `12 + 8 × 2` by resolving left-to-right as each operator is pressed (not full order-of-operations/PEMDAS — see [Known limitations](#known-limitations))

## Demo

Open `index.html` in any modern browser — there is nothing to install or build.

## Project structure

```
calculator/
├── index.html      # Markup: display screen + button grid
├── style.css        # Retro desk-calculator styling, CSS Grid layout
├── script.js         # Calculator state machine and event handling
└── README.md       # This file
```

Each file has a single responsibility: `index.html` defines structure and button metadata (via `data-action` / `data-value` attributes), `style.css` handles all visual presentation, and `script.js` owns state and behavior. No file reaches into another's concerns.

## Getting started

No installation or dependencies are required.

**Option 1 — Open directly**

Double-click `index.html`, or right-click → Open with → your browser of choice.

**Option 2 — Local server (recommended for development)**

Some browsers restrict certain features when opening files via `file://`. To avoid any issues, serve the folder locally:

```bash
# Python 3
python -m http.server 8000

# Node (if you have npx available)
npx serve .
```

Then visit `http://localhost:8000` (or whatever port your tool prints).

**Option 3 — Deploy as a static site**

Push the three files to a GitHub repository and enable GitHub Pages, or drag the folder into Netlify/Vercel/Render's static site deploy flow. No build command or environment variables are needed.

## Usage

1. Click number keys or type on your keyboard to enter a value.
2. Click an operator (`+`, `−`, `×`, `÷`) to set the operation.
3. Enter the second number.
4. Press `=` (or `Enter`) to see the result.
5. Press `AC` (or `Escape`) at any time to reset.
6. Press `DEL` (or `Backspace`) to remove the last digit you typed.
7. Press `%` to convert the current number to a percentage (divides by 100).

## Keyboard shortcuts

| Key(s)                  | Action              |
|--------------------------|---------------------|
| `0`–`9`                  | Enter digit         |
| `.`                       | Decimal point       |
| `+`                       | Addition            |
| `-`                       | Subtraction         |
| `*`                       | Multiplication      |
| `/`                       | Division            |
| `Enter` or `=`           | Calculate result    |
| `Backspace`              | Delete last digit   |
| `Escape`                  | All clear           |
| `%`                       | Percentage          |

## How it works

### State

The calculator is driven by four variables in `script.js`:

| Variable            | Purpose                                                             |
|----------------------|-----------------------------------------------------------------------|
| `currentValue`      | The number currently shown on the display                          |
| `previousValue`     | The number entered before the current operator was chosen          |
| `operator`           | The pending operation (`+`, `−`, `×`, `÷`) awaiting a second operand |
| `awaitingNextValue` | A flag that tells the next digit press to start a fresh number      |

### Event flow

1. **Click listeners** are attached to every `.key` button in a single `for...of` loop over `document.querySelectorAll('.key')`. Each button carries its behavior in `data-action` (`number`, `decimal`, `operator`, `equals`, `clear`, `backspace`, `percent`) and, where relevant, `data-value` (the digit or operator symbol).
2. On click, the handler reads `data-action` and dispatches to the matching function using an if-else chain (e.g. `inputNumber`, `chooseOperator`, `handleEquals`).
3. A parallel `keydown` listener on `document` maps physical key presses to the same underlying functions, so the mouse and keyboard paths share all calculation logic — only the input source differs.
4. After every action, `updateDisplay()` re-renders the current value and the running expression preview from state.

### Calculation logic

`calculate(a, b, operator)` performs the actual arithmetic:

```js
if (op === '+') {
  result = numA + numB;
} else if (op === '−') {
  result = numA - numB;
} else if (op === '×') {
  result = numA * numB;
} else if (op === '÷') {
  if (numB === 0) return 'Error';
  result = numA / numB;
}
```

`chooseOperator()` decides, based on current state, whether to:
- store the first operand (first operator press),
- swap the pending operator (if no second operand has been entered yet), or
- resolve the pending calculation and chain the result into a new operation.

This is what allows sequences like `5 + 3 + 2` to evaluate step-by-step as each `+` is pressed.

### Precision handling

Since JavaScript floating-point arithmetic can produce results like `0.30000000000000004`, every result is passed through a rounding step (`Math.round(result * 1e10) / 1e10`) before being converted back to a string for display.

## Design decisions

- **No frameworks** — the brief called for HTML/CSS/JS fundamentals (event listeners, if-else, operators, loops), so the implementation stays framework-free to keep that logic visible and readable.
- **Data attributes over inline handlers** — every button declares its behavior via `data-action`/`data-value` rather than `onclick="..."` in the HTML, keeping markup and behavior cleanly separated and making the click-handling loop possible in the first place.
- **Retro desk-calculator aesthetic** — a warm charcoal chassis with a green LCD-style screen and amber operator keys, evoking a physical calculator rather than a generic flat UI. Button presses include a small vertical shift and shadow change to simulate a tactile key.
- **Left-to-right chaining instead of full operator precedence** — matches how basic four-function calculators (and most calculator apps) behave, and avoids the added complexity of an expression parser for a project scoped as a "basic calculator."

## Known limitations

- **No operator precedence (PEMDAS/BODMAS)** — expressions are evaluated left-to-right as each operator is pressed, the same way a physical four-function calculator works. `2 + 3 × 4` will evaluate as `(2 + 3) × 4 = 20`, not `2 + (3 × 4) = 14`.
- **No parentheses support.**
- **Single-line history** — only the immediately preceding value and operator are shown, not a full calculation log.
- **12-digit input cap** — extremely long numbers are truncated to keep the display readable; this is a display constraint, not a precision fix.

## Possible improvements

- Add full expression parsing with operator precedence and parentheses
- Add a scrollable calculation history panel
- Add memory functions (`M+`, `M-`, `MR`, `MC`)
- Add a light/dark theme toggle
- Add unit/sound-free haptic feedback on supported mobile devices
- Add automated tests for the calculation logic (e.g. with Jest)

## Browser support

Works in all current versions of Chrome, Firefox, Safari, and Edge. Uses only standard DOM APIs (`querySelectorAll`, `dataset`, `classList`) and CSS Grid, both of which have broad, long-standing support.

## License

MIT — free to use, modify, and distribute.
