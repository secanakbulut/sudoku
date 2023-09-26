// puzzle generator. fills an empty grid with a random valid solution,
// then removes cells in symmetric pairs while keeping a unique solution.

(function (root) {
  'use strict';

  var Solver = root.SudokuSolver;

  function shuffled(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // randomized fill using the solver, but with random candidate order.
  function fillFull(board) {
    function rec() {
      var bestIdx = -1, bestCands = null;
      for (var i = 0; i < 81; i++) {
        if (board[i] !== 0) continue;
        var cands = [];
        for (var v = 1; v <= 9; v++) {
          if (Solver.canPlace(board, i, v)) cands.push(v);
        }
        if (!bestCands || cands.length < bestCands.length) {
          bestIdx = i;
          bestCands = cands;
          if (bestCands.length <= 1) break;
        }
      }
      if (bestIdx === -1) return true;
      var order = shuffled(bestCands);
      for (var k = 0; k < order.length; k++) {
        board[bestIdx] = order[k];
        if (rec()) return true;
      }
      board[bestIdx] = 0;
      return false;
    }
    return rec();
  }

  // given counts per difficulty. classic ranges.
  // easy keeps lots of givens, hard removes more.
  var GIVENS = {
    easy: 40,
    medium: 32,
    hard: 26
  };

  function generate(difficulty) {
    var target = GIVENS[difficulty] || GIVENS.medium;

    var solution = new Array(81).fill(0);
    fillFull(solution);

    // remove cells in symmetric pairs (180 degree rotation).
    var puzzle = solution.slice();
    var indexes = shuffled(
      Array.from({ length: 81 }, function (_, i) { return i; })
    );

    var givens = 81;
    for (var p = 0; p < indexes.length && givens > target; p++) {
      var i = indexes[p];
      if (puzzle[i] === 0) continue;
      var j = 80 - i;
      var saved1 = puzzle[i];
      var saved2 = puzzle[j];
      puzzle[i] = 0;
      if (i !== j) puzzle[j] = 0;

      var copy = puzzle.slice();
      var n = Solver.countSolutions(copy, 2);
      if (n !== 1) {
        puzzle[i] = saved1;
        if (i !== j) puzzle[j] = saved2;
      } else {
        givens -= (i !== j ? 2 : 1);
      }
    }

    return { puzzle: puzzle, solution: solution, givens: givens };
  }

  root.SudokuGen = {
    generate: generate,
    GIVENS: GIVENS
  };
})(window);
