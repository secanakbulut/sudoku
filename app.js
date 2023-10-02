(function () {
  'use strict';

  var boardEl = document.getElementById('board');
  var diffEl = document.getElementById('difficulty');
  var newBtn = document.getElementById('new-game');
  var solveBtn = document.getElementById('solve');
  var validateBtn = document.getElementById('validate');
  var eraseBtn = document.getElementById('erase');
  var pencilBtn = document.getElementById('pencil');
  var padEl = document.getElementById('num-pad');
  var timerEl = document.getElementById('timer');
  var statusEl = document.getElementById('status-text');

  var state = {
    puzzle: null,         // initial givens
    board: null,          // current values
    pencil: null,         // 81 sets of pencil marks
    solution: null,
    selected: -1,
    pencilMode: false,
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
    // give the browser a tick to paint the status before we block.
    setTimeout(function () {
      var g = window.SudokuGen.generate(diff);
      state.puzzle = g.puzzle.slice();
      state.solution = g.solution.slice();
      state.board = g.puzzle.slice();
      state.pencil = [];
      for (var i = 0; i < 81; i++) state.pencil.push(new Set());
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

  function render(conflictSet) {
    var cells = boardEl.children;
    var selR = state.selected >= 0 ? Math.floor(state.selected / 9) : -1;
    var selC = state.selected >= 0 ? state.selected % 9 : -1;
    var selB = state.selected >= 0
      ? Math.floor(selR / 3) * 3 + Math.floor(selC / 3) : -1;
    var selVal = state.selected >= 0 ? state.board[state.selected] : 0;

    for (var i = 0; i < 81; i++) {
      var el = cells[i];
      var v = state.board[i];
      var classes = ['cell'];
      var c = i % 9, r = Math.floor(i / 9);
      var b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if (c === 2 || c === 5) classes.push('b-right');
      if (r === 2 || r === 5) classes.push('b-bottom');

      if (isGiven(i)) classes.push('given');
      else if (v) classes.push('player');

      if (i === state.selected) classes.push('selected');
      else if (state.selected >= 0 && (r === selR || c === selC || b === selB)) {
        classes.push('peer');
      }
      if (selVal && v === selVal && i !== state.selected) {
        classes.push('same-num');
      }
      if (conflictSet && conflictSet.has(i)) classes.push('conflict');

      el.className = classes.join(' ');

      if (v) {
        el.textContent = v;
      } else {
        el.textContent = '';
        if (state.pencil[i] && state.pencil[i].size) {
          var pad = document.createElement('div');
          pad.className = 'pencil';
          for (var n = 1; n <= 9; n++) {
            var s = document.createElement('span');
            s.textContent = state.pencil[i].has(n) ? n : '';
            pad.appendChild(s);
          }
          el.appendChild(pad);
        }
      }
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
    if (state.pencilMode) {
      var s = state.pencil[i];
      if (s.has(num)) s.delete(num); else s.add(num);
      // putting a pencil mark does not clear the value, but if we have a value
      // already, prefer treating pencil as "switch back to empty + mark".
      if (state.board[i]) state.board[i] = 0;
    } else {
      state.board[i] = num;
      state.pencil[i].clear();
    }
    render();
    checkWin();
  }

  function erase() {
    if (state.selected < 0 || state.finished) return;
    var i = state.selected;
    if (isGiven(i)) return;
    state.board[i] = 0;
    state.pencil[i].clear();
    render();
  }

  function checkWin() {
    if (window.SudokuSolver.isComplete(state.board)) {
      state.finished = true;
      stopTimer();
      statusEl.textContent = 'solved in ' + timerEl.textContent + '. nice.';
    }
  }

  function validate() {
    var bad = window.SudokuSolver.findConflicts(state.board);
    if (bad.length === 0) {
      statusEl.textContent = 'no conflicts so far.';
      render();
    } else {
      statusEl.textContent = bad.length + ' cells in conflict.';
      render(new Set(bad));
    }
  }

  function solveIt() {
    if (!state.solution) return;
    state.board = state.solution.slice();
    for (var i = 0; i < 81; i++) state.pencil[i].clear();
    state.finished = true;
    stopTimer();
    statusEl.textContent = 'filled with the solver.';
    render();
  }

  // keyboard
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
    if (e.key === 'p' || e.key === 'P') {
      togglePencil();
      e.preventDefault();
      return;
    }
    // arrows for navigation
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

  function togglePencil() {
    state.pencilMode = !state.pencilMode;
    pencilBtn.classList.toggle('on', state.pencilMode);
  }

  // wire buttons
  padEl.addEventListener('click', function (e) {
    var t = e.target;
    if (t.tagName !== 'BUTTON') return;
    place(parseInt(t.dataset.num, 10));
  });
  newBtn.addEventListener('click', newGame);
  solveBtn.addEventListener('click', solveIt);
  validateBtn.addEventListener('click', validate);
  eraseBtn.addEventListener('click', erase);
  pencilBtn.addEventListener('click', togglePencil);

  buildBoard();
  newGame();
})();
