// backtracking solver for a 9x9 sudoku board.
// board is a flat array of 81 ints, 0 means empty.

(function (root) {
  'use strict';

  function rowOf(i) { return Math.floor(i / 9); }
  function colOf(i) { return i % 9; }
  function boxOf(i) {
    return Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
  }

  function canPlace(board, idx, val) {
    var r = rowOf(idx), c = colOf(idx), b = boxOf(idx);
    for (var k = 0; k < 9; k++) {
      if (board[r * 9 + k] === val) return false;
      if (board[k * 9 + c] === val) return false;
      var br = Math.floor(b / 3) * 3 + Math.floor(k / 3);
      var bc = (b % 3) * 3 + (k % 3);
      if (board[br * 9 + bc] === val) return false;
    }
    return true;
  }

  // pick the empty cell with the fewest candidates. speeds things up a lot.
  function nextCell(board) {
    var best = -1;
    var bestCount = 10;
    var bestCands = null;
    for (var i = 0; i < 81; i++) {
      if (board[i] !== 0) continue;
      var cands = [];
      for (var v = 1; v <= 9; v++) {
        if (canPlace(board, i, v)) cands.push(v);
      }
      if (cands.length < bestCount) {
        bestCount = cands.length;
        best = i;
        bestCands = cands;
        if (bestCount <= 1) break;
      }
    }
    return { idx: best, cands: bestCands };
  }

  function solve(board) {
    var pick = nextCell(board);
    if (pick.idx === -1) return true;
    if (!pick.cands || pick.cands.length === 0) return false;
    var idx = pick.idx;
    var cands = pick.cands;
    for (var i = 0; i < cands.length; i++) {
      board[idx] = cands[i];
      if (solve(board)) return true;
    }
    board[idx] = 0;
    return false;
  }

  // count solutions but stop early once we exceed limit.
  // used during generation to verify uniqueness.
  function countSolutions(board, limit) {
    var count = 0;

    function rec() {
      if (count >= limit) return;
      var pick = nextCell(board);
      if (pick.idx === -1) {
        count++;
        return;
      }
      if (!pick.cands || pick.cands.length === 0) return;
      var idx = pick.idx;
      var cands = pick.cands;
      for (var i = 0; i < cands.length; i++) {
        if (count >= limit) return;
        board[idx] = cands[i];
        rec();
      }
      board[idx] = 0;
    }

    rec();
    return count;
  }

  // returns array of indexes that conflict with another filled cell.
  function findConflicts(board) {
    var bad = new Set();
    for (var r = 0; r < 9; r++) {
      var seen = {};
      for (var c = 0; c < 9; c++) {
        var v = board[r * 9 + c];
        if (!v) continue;
        if (seen[v] !== undefined) {
          bad.add(seen[v]);
          bad.add(r * 9 + c);
        } else {
          seen[v] = r * 9 + c;
        }
      }
    }
    for (var c2 = 0; c2 < 9; c2++) {
      var seen2 = {};
      for (var r2 = 0; r2 < 9; r2++) {
        var v2 = board[r2 * 9 + c2];
        if (!v2) continue;
        if (seen2[v2] !== undefined) {
          bad.add(seen2[v2]);
          bad.add(r2 * 9 + c2);
        } else {
          seen2[v2] = r2 * 9 + c2;
        }
      }
    }
    for (var b = 0; b < 9; b++) {
      var seen3 = {};
      var br0 = Math.floor(b / 3) * 3;
      var bc0 = (b % 3) * 3;
      for (var k = 0; k < 9; k++) {
        var rr = br0 + Math.floor(k / 3);
        var cc = bc0 + (k % 3);
        var v3 = board[rr * 9 + cc];
        if (!v3) continue;
        if (seen3[v3] !== undefined) {
          bad.add(seen3[v3]);
          bad.add(rr * 9 + cc);
        } else {
          seen3[v3] = rr * 9 + cc;
        }
      }
    }
    return Array.from(bad);
  }

  function isComplete(board) {
    for (var i = 0; i < 81; i++) if (!board[i]) return false;
    return findConflicts(board).length === 0;
  }

  root.SudokuSolver = {
    solve: solve,
    countSolutions: countSolutions,
    findConflicts: findConflicts,
    isComplete: isComplete,
    canPlace: canPlace,
    rowOf: rowOf,
    colOf: colOf,
    boxOf: boxOf
  };
})(window);
