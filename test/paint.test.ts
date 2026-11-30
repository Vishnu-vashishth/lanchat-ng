import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { doodleGame } from '../src/games/doodle.js';
import { ERASER, JUMP, PALETTE, PAPER, Paint, PaintKeys, REPEAT_MS, decode, drawToolbar, linePoints, pendingShape, shapePoints, withPreview } from '../src/games/paint.js';
import type { Key } from '../src/games/term/keys.js';
import type { Settings } from '../src/games/types.js';

// The drawing engine shared by Doodle Guess and Doodle Chain.

const key = (name: string, shift = false): Key => ({ name, ch: name.length === 1 ? name : '', ctrl: false, meta: false, shift });
/** A lone Esc exactly as readline reports it once its escape-sequence timeout fires: flagged as meta. */
const ESC: Key = { name: 'escape', ch: '', ctrl: false, meta: true, shift: false };
const at = (p: Paint, x: number, y: number) => p.px[y * p.w + x];
const inked = (p: Paint) => [...p.px].filter((c) => c !== PAPER).length;

test('paint: RLE survives a round trip, blank or busy', () => {
  const rng = makeRng(4);
  const p = new Paint(50, 30);
  assert.deepEqual(decode(p.encode(), p.w * p.h), p.px, 'blank page');
  for (let i = 0; i < p.px.length; i++) p.px[i] = rng.chance(0.7) ? PAPER : rng.int(16);
  // encode() caches its string until an action changes the pixels, so make one
  p.apply({ a: 'col', c: 3 });
  p.apply({ a: 'pen' });
  const back = decode(p.encode(), p.w * p.h);
  assert.deepEqual(back, p.px);
  assert.ok(p.encode().length < p.px.length * 3, 'runs, not one token per pixel');
  // Hostile or truncated strings never overrun the canvas.
  assert.equal(decode('f,zzzzzz,0,q9,1x', 20).length, 20);
  assert.deepEqual([...decode('0-5,03', 6)].slice(-3), [PAPER, PAPER, PAPER], 'a negative run stops decoding instead of painting from the end');
  assert.equal(decode('', 12).every((c) => c === PAPER), true);
});

test('paint: a fast move with the pen down draws the whole segment', () => {
  const p = new Paint(40, 20);
  const { x, y } = p.cur;
  p.apply({ a: 'pen' });
  p.apply({ a: 'mv', d: 1, n: 3 }); // right by 3
  for (let i = 0; i <= 3; i++) assert.equal(at(p, x + i, y), 0, `pixel ${i} along the stroke`);
  assert.equal(p.cur.x, x + 3);
  p.apply({ a: 'mv', d: 7, n: 4 }); // diagonally down-right by 4
  for (let i = 1; i <= 4; i++) assert.equal(at(p, x + 3 + i, y + i), 0, `diagonal pixel ${i}`);
  assert.equal(inked(p), 1 + 3 + 4);
  // Bigger brushes leave a solid band, not a row of squares.
  p.apply({ a: 'size', s: 1 });
  const y0 = p.cur.y;
  const x0 = p.cur.x;
  p.apply({ a: 'mv', d: 2, n: 4 });
  for (let yy = y0; yy <= y0 + 4; yy++) for (let dx = -1; dx <= 1; dx++) assert.equal(at(p, x0 + dx, yy), 0);
  // Walls stop the brush without wrapping.
  p.apply({ a: 'mv', d: 3, n: 4 });
  for (let i = 0; i < 20; i++) p.apply({ a: 'mv', d: 3, n: 4 });
  assert.equal(p.cur.x, 0);
});

test('paint: with the pen up a fast move paints nothing, and junk steps are ignored', () => {
  const p = new Paint(40, 20);
  p.apply({ a: 'mv', d: 1, n: 4 });
  assert.equal(inked(p), 0);
  const before = { ...p.cur };
  for (const bad of [0, 5, 1.5, -1, '2', NaN, Infinity, null, {}]) p.apply({ a: 'mv', d: 1, n: bad });
  for (const bad of [8, -1, 1.5, '1', null]) p.apply({ a: 'mv', d: bad });
  assert.deepEqual(p.cur, before);
});

test('paint: holding an arrow speeds the brush up; Shift jumps', () => {
  const k = new PaintKeys();
  const steps: number[] = [];
  let t = 1000;
  for (let i = 0; i < 12; i++) {
    const a = k.key(key('right'), t) as { a: string; d: number; n?: number };
    assert.equal(a.a, 'mv');
    assert.equal(a.d, 1);
    steps.push(a.n ?? 1);
    t += 33; // a typical key-repeat rate
  }
  assert.deepEqual(steps, [1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3]);
  // A pause resets it, so taps stay precise; so does turning.
  assert.equal((k.key(key('right'), t + REPEAT_MS + 50) as { n?: number }).n, undefined);
  for (let i = 0; i < 9; i++) k.key(key('down'), t + 400 + i * 30);
  assert.equal((k.key(key('left'), t + 400 + 9 * 30) as { n?: number }).n, undefined, 'a new direction starts slow');
  assert.deepEqual(k.key(key('up', true), t + 900), { a: 'mv', d: 0, n: JUMP });
  // The host caps whatever a client claims.
  const p = new Paint(40, 20);
  p.apply({ a: 'mv', d: 1, n: JUMP + 1 });
  assert.equal(p.cur.x, 20);
});

test('paint: the line tool anchors, previews, draws, and undoes in one step', () => {
  const p = new Paint(40, 20);
  p.apply({ a: 'pen' }); // pen down: setting an anchor lifts it
  const [ax, ay] = [p.cur.x, p.cur.y];
  p.apply({ a: 'undo' }); // drop the dot the pen made
  p.apply({ a: 'shape', k: 'line' });
  assert.deepEqual(p.anchor, { x: ax, y: ay, shape: 'line' });
  assert.equal(p.cur.pen, false);
  p.apply({ a: 'col', c: 1 });
  p.apply({ a: 'mv', d: 1, n: 4 });
  p.apply({ a: 'mv', d: 1, n: 4 });
  p.apply({ a: 'mv', d: 2, n: 3 });
  assert.equal(inked(p), 0, 'walking to the far end leaves no trail');
  // The artist sees a dashed preview; the canvas itself is untouched.
  const cur = p.brush(true);
  assert.equal(cur.length, 8);
  assert.deepEqual(pendingShape(cur, p.w, p.h), { x: ax, y: ay, shape: 'line' });
  const pre = withPreview(p.px, p.w, p.h, cur);
  assert.notEqual(pre, p.px);
  assert.ok([...pre].filter((c) => c !== PAPER).length >= 8);
  assert.equal(inked(p), 0);
  assert.equal(p.brush(false).length, 5, 'only the artist is sent the anchor');
  p.apply({ a: 'shape', k: 'line' });
  assert.equal(p.anchor, null);
  const pts = linePoints(ax, ay, ax + 8, ay + 3);
  for (const [x, y] of pts) assert.equal(at(p, x, y), PALETTE[1], `line pixel ${x},${y}`);
  assert.equal(inked(p), pts.length, 'nothing but the line');
  p.apply({ a: 'undo' });
  assert.equal(inked(p), 0, 'one undo takes the whole line back');
});

test('paint: Esc cancels a pending shape, and only then is Esc taken from the table', () => {
  const p = new Paint(40, 20);
  const keys = new PaintKeys();
  assert.equal(keys.key(ESC, 0, p.brush(true)), undefined, 'nothing pending: Esc is the leave dialog');
  assert.deepEqual(keys.key(key('l'), 0, p.brush(true)), { a: 'shape', k: 'line' });
  p.apply({ a: 'shape', k: 'line' });
  const esc = keys.key(ESC, 0, p.brush(true));
  assert.notEqual(esc, undefined);
  assert.deepEqual(esc, { a: 'cancel' });
  assert.deepEqual(keys.key({ ...ESC, meta: false }, 0, p.brush(true)), { a: 'cancel' }, 'and without the meta flag too');
  assert.equal(keys.key({ ...ESC, ctrl: true }, 0, p.brush(true)), undefined);
  p.apply(esc as Record<string, unknown>);
  assert.equal(p.anchor, null);
  p.apply({ a: 'shape', k: 'line' });
  p.apply({ a: 'mv', d: 1, n: 3 });
  p.apply({ a: 'shape', k: 'line' });
  assert.ok(inked(p) > 0);
  // Space while a shape is pending drops the shape and puts the pen down instead.
  p.apply({ a: 'shape', k: 'rect' });
  p.apply({ a: 'pen' });
  assert.equal(p.anchor, null);
  assert.equal(p.cur.pen, true);
});

test('paint: boxes and rings are closed outlines; switching shape keeps the anchor', () => {
  const p = new Paint(40, 30);
  p.apply({ a: 'shape', k: 'rect' });
  const [x0, y0] = [p.cur.x, p.cur.y];
  p.apply({ a: 'mv', d: 7, n: 4 });
  p.apply({ a: 'mv', d: 7, n: 4 });
  p.apply({ a: 'mv', d: 1, n: 2 });
  p.apply({ a: 'shape', k: 'rect' });
  const [x1, y1] = [x0 + 10, y0 + 8];
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [x0 + 5, y0], [x0, y0 + 4]]) assert.equal(at(p, x!, y!), 0, `edge ${x},${y}`);
  assert.equal(at(p, x0 + 5, y0 + 4), PAPER, 'hollow inside');
  // A closed outline holds a fill.
  p.apply({ a: 'col', c: 4 });
  p.apply({ a: 'mv', d: 4, n: 3 }); // inside the box
  p.apply({ a: 'fill' });
  assert.equal(at(p, x0 + 5, y0 + 4), PALETTE[4]);
  assert.equal(at(p, x0 - 1, y0 - 1), PAPER, 'the fill stays inside');
  // Rings: touch the box they are drawn in, hollow, with no gaps.
  const pts = shapePoints('oval', 2, 2, 20, 12);
  const set = new Set(pts.map(([x, y]) => `${x},${y}`));
  for (const k of ['20,7', '2,7', '11,2', '11,12']) assert.ok(set.has(k), `ring touches ${k}`);
  assert.ok(!set.has('11,7'));
  for (const [x, y] of pts) {
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && set.has(`${x + dx},${y + dy}`)) n++;
    assert.ok(n >= 2, `ring pixel ${x},${y} joins its neighbours`);
  }
  const q = new Paint(40, 30);
  q.apply({ a: 'shape', k: 'line' });
  q.apply({ a: 'shape', k: 'oval' }); // a different shape key switches, it does not draw
  assert.equal(q.anchor?.shape, 'oval');
  assert.equal(inked(q), 0);
});

test('paint: undo, clear and fill behave, and junk actions change nothing', () => {
  const p = new Paint(30, 16);
  p.apply({ a: 'pen' });
  p.apply({ a: 'mv', d: 1, n: 4 });
  p.apply({ a: 'pen' });
  const stroke = p.px.slice();
  p.apply({ a: 'clear' });
  assert.equal(inked(p), 0);
  p.apply({ a: 'undo' });
  assert.deepEqual(p.px, stroke, 'undo brings back what clear wiped');
  p.apply({ a: 'undo' });
  assert.equal(inked(p), 0, 'and then the stroke itself');
  p.apply({ a: 'col', c: ERASER });
  p.apply({ a: 'fill' });
  assert.equal(inked(p), 0, 'filling paper with the eraser is a no-op');
  p.apply({ a: 'col', c: 2 });
  p.apply({ a: 'fill' });
  assert.equal(inked(p), p.px.length, 'fill floods an empty page');
  const snap = p.px.slice();
  const cur = { ...p.cur };
  for (const junk of [{ a: 'col', c: 99 }, { a: 'col', c: '3' }, { a: 'size', s: 5 }, { a: 'size', s: '1' }, { a: 'shape', k: 'star' }, { a: 'shape' }, { a: 'nope' }, { a: 7 }]) {
    assert.equal(p.apply(junk as Record<string, unknown>), false, JSON.stringify(junk));
  }
  assert.deepEqual(p.px, snap);
  assert.deepEqual(p.cur, cur);
});

test('paint: the toolbar shows a pending shape, and draws inside its width', () => {
  const c = new Canvas(78, 1);
  const w = drawToolbar(c, 0, 0, [5, 5, 0, 2, 2, 1, 1, 0], 'line');
  assert.ok(w <= 78);
  assert.match(c.row(0), /LINE: L draws/);
  assert.match(c.row(0), /size ■■□/);
  const c2 = new Canvas(78, 1);
  drawToolbar(c2, 0, 0, [5, 5, 1, ERASER, 9e9], null);
  assert.match(c2.row(0), /PEN DOWN/);
  // nonsense numbers from a hostile host do not throw
  drawToolbar(new Canvas(10, 1), 0, 0, [NaN, -4, 7, -99, -1e9], null);
});

test('doodle uses the shared engine: fast strokes, lines, Esc, and new help', () => {
  const players = [0, 1, 2].map((i) => ({ slot: i, nick: `p${i}`, bot: false }));
  const st: Settings = {};
  for (const s of doodleGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  const logic = doodleGame.create({ players, settings: st, arena: { cols: 120, rows: 36 }, rng: makeRng(2), feed: () => undefined });
  type V = { dr: number; cur: number[]; px: string; cw: number; ch: number; ph: string };
  const artist = (logic.view(0) as V).dr;
  const guesser = (artist + 1) % 3;
  logic.input(artist, { a: 'pick', i: 0 });
  logic.input(artist, { a: 'pen' });
  logic.input(artist, { a: 'mv', d: 1, n: 4 });
  const v = JSON.parse(JSON.stringify(logic.view(artist))) as V;
  const px = decode(v.px, v.cw * v.ch);
  const [x, y] = v.cur as [number, number];
  for (let i = 0; i <= 4; i++) assert.equal(px[y * v.cw + x - i], 0, 'no gaps in a fast doodle stroke');
  logic.input(artist, { a: 'pen' });
  logic.input(artist, { a: 'shape', k: 'line' });
  const av = JSON.parse(JSON.stringify(logic.view(artist))) as V;
  const gv = JSON.parse(JSON.stringify(logic.view(guesser))) as V;
  assert.equal(av.cur.length, 8, 'the artist sees the pending line');
  assert.equal(gv.cur.length, 5, 'guessers do not');
  const client = doodleGame.client();
  const ctx = { me: artist, players, nick: (s: number) => `p${s}`, color: true, now: 5000 };
  assert.match(client.help(av, ctx), /L draws the line · Esc cancels/);
  const esc = client.key(ESC, av, ctx);
  assert.deepEqual(esc, { a: 'cancel' }, 'Esc is consumed by the game, not the leave dialog');
  logic.input(artist, esc);
  const after = JSON.parse(JSON.stringify(logic.view(artist))) as V;
  assert.equal(after.cur.length, 5);
  assert.equal(client.key(ESC, after, ctx), undefined, 'with nothing pending Esc leaves as before');
  assert.match(client.help(after, ctx), /L line · R box · O ring/);
  assert.ok(doodleGame.controls.some((l) => /L line/.test(l)) && doodleGame.controls.some((l) => /Shift/.test(l)));
  // and the artist's board shows the preview without throwing, at both sizes
  for (const [w, h] of [[80, 24], [120, 36]] as const) client.draw(new Canvas(w, h), av, ctx);
});
