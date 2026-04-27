# sudoku

![](docs/screenshot.png)

Playable sudoku in the browser. No frameworks, just an HTML file, a stylesheet,
and a few scripts. I wrote this because I wanted to brush up on backtracking
and uniqueness checks, and a sudoku is a nice excuse for both.

## What is included

- 9x9 board with the usual 3x3 box separators
- Three difficulties (easy, medium, hard) that vary the number of given cells
- Pencil mark mode for jotting candidates in a cell
- Validate button that highlights any duplicates in a row, column or box
- Solve button that finishes the puzzle for you
- Timer that stops once the board is complete

## How it works

The solver is a plain backtracker that picks the empty cell with the fewest
remaining candidates each step. That heuristic alone makes it fast enough that
solving and counting solutions on a generated grid is basically instant.

The generator does two passes. First it fills an empty grid with a random
solution (same backtracker, just with shuffled candidate order). Then it
removes cells in 180 degree symmetric pairs, but only if removing them keeps
the puzzle uniquely solvable. To check that, it counts solutions with an
early-exit at two. If a removal would create a second solution, the cell is
put back and we move on.

The given counts per difficulty are roughly 40 / 32 / 26. They are not strict
minimums, the symmetry constraint and the uniqueness check sometimes stop the
removal loop a bit earlier.

## Getting it running

Open `index.html` in a browser. That is it, no build step.

```
git clone https://github.com/secanakbulut/sudoku.git
cd sudoku
open index.html
```

If you want to play with a local server instead:

```
python3 -m http.server 8000
```

## Where to look in the code

- `solver.js`, backtracking solver, conflict finder, solution counter
- `generator.js`, random fill plus symmetric removal with uniqueness check
- `app.js`, board rendering, input handling, timer, pencil marks
- `style.css`, layout and the box-border trick for 3x3 separators

## Stack

Vanilla HTML, CSS and JavaScript. No dependencies, no bundler.

## License

Source-available under PolyForm Noncommercial 1.0.0. Personal and
non-commercial use is fine, anything commercial needs a separate agreement.
