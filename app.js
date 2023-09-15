// just the empty board for now. logic comes next.
(function () {
  'use strict';

  var boardEl = document.getElementById('board');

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

  buildBoard();
})();
