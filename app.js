// renders the board and lets the solver fill a hardcoded test puzzle for now.
(function () {
  'use strict';

  var boardEl = document.getElementById('board');

  // a known easy puzzle, just so I can sanity-check the solver.
  var TEST = [
    5,3,0, 0,7,0, 0,0,0,
    6,0,0, 1,9,5, 0,0,0,
    0,9,8, 0,0,0, 0,6,0,

    8,0,0, 0,6,0, 0,0,3,
    4,0,0, 8,0,3, 0,0,1,
    7,0,0, 0,2,0, 0,0,6,

    0,6,0, 0,0,0, 2,8,0,
    0,0,0, 4,1,9, 0,0,5,
    0,0,0, 0,8,0, 0,7,9
  ];

  var state = {
    board: TEST.slice()
  };

  function buildBoard() {
    boardEl.innerHTML = '';
    for (var i = 0; i < 81; i++) {
      var d = document.createElement('div');
      d.className = 'cell';
      d.dataset.idx = i;
      var c = i % 9;
      var r = Math.floor(i / 9);
      if (c === 2 || c === 5) d.classList.add('b-right');
      if (r === 2 || r === 5) d.classList.add('b-bottom');
      boardEl.appendChild(d);
    }
  }

  function render() {
    var cells = boardEl.children;
    for (var i = 0; i < 81; i++) {
      cells[i].textContent = state.board[i] ? state.board[i] : '';
    }
  }

  buildBoard();
  // run the solver immediately for now while the UI is being built.
  window.SudokuSolver.solve(state.board);
  render();
})();
