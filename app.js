(function () {
  'use strict';
  var W = window.WarehouseRobot;
  var state = W.createInitialState();

  var grid = document.getElementById('grid');
  var movesEl = document.getElementById('moves');
  var collectedEl = document.getElementById('collected');
  var statusEl = document.getElementById('status');

  function render() {
    movesEl.textContent = state.movesLeft;
    collectedEl.textContent = state.collected + ' / ' + state.boxes.length;
    statusEl.textContent = state.status === 'won' ? '勝利！' : state.status === 'lost' ? '敗北…' : 'プレイ中';
    statusEl.className = 'hud-item status ' + (state.status === 'playing' ? '' : state.status);

    grid.innerHTML = '';
    for (var y = 0; y < state.size; y++) {
      for (var x = 0; x < state.size; x++) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        cell.setAttribute('role', 'gridcell');
        if (W.isWall(state, x, y)) cell.classList.add('wall');
        if (state.exit.x === x && state.exit.y === y) {
          cell.classList.add('exit');
          if (!(state.robot.x === x && state.robot.y === y)) cell.textContent = '🚪';
        }
        var box = null;
        for (var i = 0; i < state.boxes.length; i++) {
          if (state.boxes[i].x === x && state.boxes[i].y === y && !state.boxes[i].collected) { box = state.boxes[i]; break; }
        }
        if (box) cell.classList.add('box');
        if (state.robot.x === x && state.robot.y === y) cell.classList.add('robot');
        grid.appendChild(cell);
      }
    }
  }

  function act(name) {
    state = W.moveByName(state, name);
    render();
  }

  document.getElementById('btn-up').addEventListener('click', function () { act('up'); });
  document.getElementById('btn-down').addEventListener('click', function () { act('down'); });
  document.getElementById('btn-left').addEventListener('click', function () { act('left'); });
  document.getElementById('btn-right').addEventListener('click', function () { act('right'); });
  document.getElementById('btn-restart').addEventListener('click', function () {
    state = W.createInitialState();
    render();
  });

  document.addEventListener('keydown', function (e) {
    var map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    var name = map[e.key];
    if (name) {
      e.preventDefault();
      act(name);
    } else if (e.key === 'r' || e.key === 'R') {
      state = W.createInitialState();
      render();
    }
  });

  render();
})();
