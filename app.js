(function () {
  'use strict';

  var boardEl = document.getElementById('board');
  var diffEl = document.getElementById('difficulty');
  var newBtn = document.getElementById('new-game');
  var solveBtn = document.getElementById('solve');
  var eraseBtn = document.getElementById('erase');
  var padEl = document.getElementById('num-pad');
  var timerEl = document.getElementById('timer');
  var statusEl = document.getElementById('status-text');

  var state = {
    puzzle: null,
    board: null,
    solution: null,
    selected: -1,
    startTs: 0,
    timerHandle: null,
    finished: false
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
      d.addEventListener('click', onCellClick);
      boardEl.appendChild(d);
    }
  }

  function startTimer() {
    state.startTs = Date.now();
    if (state.timerHandle) clearInterval(state.timerHandle);
    state.timerHandle = setInterval(updateTimer, 500);
    updateTimer();
  }

  function stopTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function updateTimer() {
    var s = Math.floor((Date.now() - state.startTs) / 1000);
    var m = Math.floor(s / 60);
    var rem = s % 60;
    timerEl.textContent =
      String(m).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  function newGame() {
    var diff = diffEl.value;
    statusEl.textContent = 'generating ' + diff + ' puzzle...';
    setTimeout(function () {
      var g = window.SudokuGen.generate(diff);
      state.puzzle = g.puzzle.slice();
      state.solution = g.solution.slice();
      state.board = g.puzzle.slice();
      state.selected = -1;
      state.finished = false;
      render();
      startTimer();
      statusEl.textContent =
        diff + ' puzzle, ' + g.givens + ' givens. good luck.';
    }, 20);
  }

  function isGiven(i) {
    return state.puzzle[i] !== 0;
  }

  function render() {
    var cells = boardEl.children;
    for (var i = 0; i < 81; i++) {
      var el = cells[i];
      var v = state.board[i];
      var classes = ['cell'];
      var c = i % 9, r = Math.floor(i / 9);
      if (c === 2 || c === 5) classes.push('b-right');
      if (r === 2 || r === 5) classes.push('b-bottom');

      if (isGiven(i)) classes.push('given');
      else if (v) classes.push('player');

      if (i === state.selected) classes.push('selected');

      el.className = classes.join(' ');
      el.textContent = v ? v : '';
    }
  }

  function onCellClick(e) {
    var idx = parseInt(e.currentTarget.dataset.idx, 10);
    state.selected = idx;
    render();
  }

  function place(num) {
    if (state.selected < 0 || state.finished) return;
    var i = state.selected;
    if (isGiven(i)) return;
    state.board[i] = num;
    render();
    checkWin();
  }

  function erase() {
    if (state.selected < 0 || state.finished) return;
    var i = state.selected;
    if (isGiven(i)) return;
    state.board[i] = 0;
    render();
  }

  function checkWin() {
    if (window.SudokuSolver.isComplete(state.board)) {
      state.finished = true;
      stopTimer();
      statusEl.textContent = 'solved in ' + timerEl.textContent + '. nice.';
    }
  }

  function solveIt() {
    if (!state.solution) return;
    state.board = state.solution.slice();
    state.finished = true;
    stopTimer();
    statusEl.textContent = 'filled with the solver.';
    render();
  }

  document.addEventListener('keydown', function (e) {
    if (state.selected < 0) return;
    if (e.key >= '1' && e.key <= '9') {
      place(parseInt(e.key, 10));
      e.preventDefault();
      return;
    }
    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      erase();
      e.preventDefault();
      return;
    }
    var r = Math.floor(state.selected / 9);
    var c = state.selected % 9;
    if (e.key === 'ArrowUp') r = Math.max(0, r - 1);
    else if (e.key === 'ArrowDown') r = Math.min(8, r + 1);
    else if (e.key === 'ArrowLeft') c = Math.max(0, c - 1);
    else if (e.key === 'ArrowRight') c = Math.min(8, c + 1);
    else return;
    state.selected = r * 9 + c;
    render();
    e.preventDefault();
  });

  padEl.addEventListener('click', function (e) {
    var t = e.target;
    if (t.tagName !== 'BUTTON') return;
    place(parseInt(t.dataset.num, 10));
  });
  newBtn.addEventListener('click', newGame);
  solveBtn.addEventListener('click', solveIt);
  eraseBtn.addEventListener('click', erase);

  buildBoard();
  newGame();
})();
