const test = require('node:test');
const assert = require('node:assert');
const W = require('../logic.js');

test('初期状態は24手・0個・playing', () => {
  const s = W.createInitialState();
  assert.strictEqual(s.movesLeft, 24);
  assert.strictEqual(s.collected, 0);
  assert.strictEqual(s.status, 'playing');
  assert.strictEqual(s.boxes.length, 3);
  assert.strictEqual(s.walls.length > 0, true);
  assert.deepStrictEqual(s.exit, { x: 7, y: 7 });
});

test('盤外・壁への移動では位置と手数が変わらない', () => {
  let s = W.createInitialState();
  s = W.move(s, -1, 0); // 左壁
  assert.deepStrictEqual(s.robot, { x: 0, y: 0 });
  assert.strictEqual(s.movesLeft, 24);
  // 壁 (2,2) 方向への有効な手を探す: (0,1)->(0,2)->(0,3)? wall at 2,2...直接壁へ: robot(0,2)? start 0,0
  s = W.moveByName(s, 'down'); // (0,1)
  s = W.moveByName(s, 'right'); // (1,1)
  s = W.moveByName(s, 'down'); // (1,2)
  s = W.moveByName(s, 'right'); // (2,2) wall -> 変化なし
  assert.deepStrictEqual(s.robot, { x: 1, y: 2 });
  assert.strictEqual(s.movesLeft, 21);
});

test('荷物通過で回収、同じ荷物は二度数えない', () => {
  let s = W.createInitialState();
  // 右へ2マス (2,0) の荷物を回収
  s = W.moveByName(s, 'right');
  s = W.moveByName(s, 'right'); // (2,0) 回収
  assert.strictEqual(s.collected, 1);
  // (2,0) に戻っても再回収されない
  s = W.moveByName(s, 'left');
  s = W.moveByName(s, 'left');
  s = W.moveByName(s, 'right');
  s = W.moveByName(s, 'right');
  assert.strictEqual(s.collected, 1);
});

test('24手以内に全荷物回収して搬出口に入れば勝ち', () => {
  let s = W.createInitialState();
  const plan = ['right','right','right','right','right','right','right','down','down','down','down','down','down','down'];
  for (const d of plan) s = W.moveByName(s, d);
  assert.strictEqual(s.collected, 3);
  assert.strictEqual(s.status, 'won');
  assert.strictEqual(s.movesLeft, 24 - plan.length);
});

test('残り手数が0になり条件未達なら負け', () => {
  let s = W.createInitialState();
  // 往復だけ繰り返して手数を消費（壁回避）
  for (let i = 0; i < 24; i++) s = W.moveByName(s, i % 2 === 0 ? 'right' : 'left');
  assert.strictEqual(s.status, 'lost');
  assert.strictEqual(s.movesLeft, 0);
});

test('勝利時はそれ以降の移動を受け付けない', () => {
  let s = W.createInitialState();
  const plan = ['right','right','right','right','right','right','right','down','down','down','down','down','down','down'];
  for (const d of plan) s = W.moveByName(s, d);
  assert.strictEqual(s.status, 'won');
  const before = s;
  s = W.moveByName(s, 'down');
  assert.strictEqual(s, before);
});

test('敗北時も移動を受け付けない', () => {
  let s = W.createInitialState();
  for (let i = 0; i < 24; i++) s = W.moveByName(s, i % 2 === 0 ? 'right' : 'left');
  const before = s;
  s = W.moveByName(s, 'down');
  assert.strictEqual(s, before);
});

test('最終手で条件を満たせば勝ち（0手でも）', () => {
  // 手数を狭くして、最後の1手で勝つケースを直接確認
  let s = W.createInitialState();
  s.movesLeft = 1;
  // わざと(7,6)に移動させて右/下で勝つ状態を作る代わりに単純に: 全荷物回収済み、(7,6)位置
  s.robot = { x: 7, y: 6 };
  s.boxes = s.boxes.map(b => ({ ...b, collected: true }));
  s.collected = 3;
  s = W.moveByName(s, 'down');
  assert.strictEqual(s.status, 'won');
  assert.strictEqual(s.movesLeft, 0);
});

test('初期盤面は24手以内でクリア可能（貪欲経路で勝てる）', () => {
  let s = W.createInitialState();
  const plan = ['right','right','right','right','right','right','right','down','down','down','down','down','down','down'];
  for (const d of plan) s = W.moveByName(s, d);
  assert.strictEqual(s.status, 'won');
  assert.ok(s.movesLeft >= 0);
});

test('3個回収・残り1手・搬出口の隣から搬出口へ移動すると勝ち', () => {
  let s = W.createInitialState();
  const plan = ['right','right','right','right','right','right','right','down','down','down','down','down','down'];
  for (const d of plan) s = W.moveByName(s, d);
  // 残り10手を往復で消費し、残り1手・(7,6)・3個回収済みの状態にする
  for (let i = 0; i < 5; i++) {
    s = W.moveByName(s, 'left');
    s = W.moveByName(s, 'right');
  }
  assert.deepStrictEqual(s.robot, { x: 7, y: 6 });
  assert.strictEqual(s.movesLeft, 1);
  assert.strictEqual(s.collected, 3);
  assert.strictEqual(s.status, 'playing');
  s = W.moveByName(s, 'down'); // 搬出口へ
  assert.strictEqual(s.status, 'won');
  assert.strictEqual(s.movesLeft, 0);
});
