(function (global) {
  'use strict';

  var SIZE = 8;
  var MAX_MOVES = 24;

  var INITIAL_WALLS = [
    { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 },
    { x: 5, y: 2 }, { x: 6, y: 3 }, { x: 5, y: 4 },
    { x: 2, y: 5 }, { x: 3, y: 5 }, { x: 1, y: 6 }
  ];

  var INITIAL_BOXES = [
    { x: 2, y: 0 },
    { x: 5, y: 0 },
    { x: 7, y: 5 }
  ];

  var INITIAL_ROBOT = { x: 0, y: 0 };
  var INITIAL_EXIT = { x: 7, y: 7 };

  var DIRS = {
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 }
  };

  function createInitialState() {
    return {
      size: SIZE,
      maxMoves: MAX_MOVES,
      robot: { x: INITIAL_ROBOT.x, y: INITIAL_ROBOT.y },
      exit: { x: INITIAL_EXIT.x, y: INITIAL_EXIT.y },
      walls: INITIAL_WALLS.map(function (w) { return { x: w.x, y: w.y }; }),
      boxes: INITIAL_BOXES.map(function (b) { return { x: b.x, y: b.y, collected: false }; }),
      movesLeft: MAX_MOVES,
      collected: 0,
      status: 'playing'
    };
  }

  function isWall(state, x, y) {
    for (var i = 0; i < state.walls.length; i++) {
      if (state.walls[i].x === x && state.walls[i].y === y) return true;
    }
    return false;
  }

  function move(state, dx, dy) {
    if (!state || state.status !== 'playing') return state;
    var nx = state.robot.x + dx;
    var ny = state.robot.y + dy;
    if (nx < 0 || ny < 0 || nx >= state.size || ny >= state.size) return state;
    if (isWall(state, nx, ny)) return state;

    var next = {
      size: state.size,
      maxMoves: state.maxMoves,
      robot: { x: nx, y: ny },
      exit: { x: state.exit.x, y: state.exit.y },
      walls: state.walls.map(function (w) { return { x: w.x, y: w.y }; }),
      boxes: state.boxes.map(function (b) { return { x: b.x, y: b.y, collected: b.collected }; }),
      movesLeft: state.movesLeft - 1,
      collected: state.collected,
      status: 'playing'
    };

    for (var i = 0; i < next.boxes.length; i++) {
      var b = next.boxes[i];
      if (!b.collected && b.x === nx && b.y === ny) {
        b.collected = true;
        next.collected++;
      }
    }

    var atExit = nx === next.exit.x && ny === next.exit.y;
    if (atExit && next.collected >= next.boxes.length) {
      next.status = 'won';
    } else if (next.movesLeft <= 0) {
      next.status = 'lost';
    }
    return next;
  }

  function moveByName(state, name) {
    var d = DIRS[name];
    if (!d) return state;
    return move(state, d.dx, d.dy);
  }

  var api = {
    SIZE: SIZE,
    MAX_MOVES: MAX_MOVES,
    DIRS: DIRS,
    createInitialState: createInitialState,
    move: move,
    moveByName: moveByName,
    isWall: isWall
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.WarehouseRobot = api;
})(typeof window !== 'undefined' ? window : globalThis);
