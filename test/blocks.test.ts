import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, Surface, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { blocksGame, type BlocksView } from '../src/games/blocks.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';
import type { Key } from '../src/games/term/keys.js';

// Block Battle: movement, turns and kicks, drops, hold, lock delay, clears and
// junk, the shared piece bags, knockouts, leaving, bots, the rising floor,
// hostile input and frames, and drawing at the sizes people actually use.

const SEC = 20; // ticks per second
const W = 10;
const H = 23; // 20 visible rows under 3 hidden ones
const HID = 3;
const [I, O, T] = [1, 4, 6]; // piece kinds: I J L O S T Z = 1..7

function start(players: Player[], settings: Settings = {}, seed = 1): { logic: GameLogic; feed: string[] } {
  const st: Settings = {};
  for (const s of blocksGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const feed: string[] = [];
  const logic = blocksGame.create({ players, settings: st, arena: { cols: 120, rows: 36 }, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, feed };
}

const humans = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: false }));
const bots = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `b${i}`, bot: true }));

// Reach into the game's private state to set up exact situations.
interface Junk {
  n: number;
  hole: number;
  from: number;
  t: number;
}
interface Seat {
  slot: number;
  bot: boolean;
  out: boolean;
  alive: boolean;
  board: Uint8Array;
  piece: number;
  rot: number;
  x: number;
  y: number;
  lowest: number;
  lockT: number;
  resets: number;
  acc: number;
  hold: number;
  held: boolean;
  idx: number;
  combo: number;
  b2b: boolean;
  incoming: Junk[];
  target: number;
  lastHit: number;
  payback: number;
  inputs: number;
  drops: number;
  wins: number;
  kos: number;
  lines: number;
  sent: number;
  pieces: number;
  place: number;
  koBy: number;
  dirty: boolean;
}
interface G {
  seats: Seat[];
  phase: string;
  seq: number[];
  round: number;
  roundT: number;
  sdAt: number;
  sd: boolean;
  fast: boolean;
  ensure(n: number): void;
}
const inner = (l: GameLogic) => l as unknown as G;

/** Tick past the countdown. */
function toPlay(logic: GameLogic): G {
  const g = inner(logic);
  for (let i = 0; i < 10 * SEC && g.phase !== 'play'; i++) logic.tick();
  assert.equal(g.phase, 'play');
  return g;
}

/** Fill a well from the bottom: one string per row, '#' filled, anything else empty. */
function fill(s: Seat, rows: string[]): void {
  s.board.fill(0);
  rows.forEach((row, i) => {
    const y = H - rows.length + i;
    for (let x = 0; x < W; x++) s.board[y * W + x] = row[x] === '#' ? 8 : 0;
  });
  s.dirty = true;
}

/** Hand a seat a fresh piece at a given spot. */
function give(s: Seat, kind: number, x: number, y: number, rot = 0): void {
  Object.assign(s, { piece: kind, rot, x, y, lowest: y, lockT: 0, resets: 0, acc: 0, held: false });
}

/** Visible rows as text, '#' filled. */
function rowsOf(s: Seat): string[] {
  const out: string[] = [];
  for (let y = HID; y < H; y++) {
    let r = '';
    for (let x = 0; x < W; x++) r += s.board[y * W + x] ? '#' : '.';
    out.push(r);
  }
  return out;
}

const k = (k: number) => ({ k });
const LEFT = k(1);
const RIGHT = k(2);
const DOWN = k(3);
const DROP = k(4);
const CW = k(5);
const CCW = k(6);
const HOLD = k(7);

/** A hard drop as if it came in a tick of its own (the game caps drops per tick). */
function slam(logic: GameLogic, s: Seat): void {
  s.drops = 0;
  s.inputs = 0;
  logic.input(s.slot, DROP);
}

test('the arcade entry: 2-8 players with bots, and only glyphs the screen can draw', () => {
  assert.equal(blocksGame.id, 'blocks');
  assert.equal(blocksGame.title, 'Block Battle');
  assert.equal(blocksGame.genre, 'real-time');
  assert.deepEqual([blocksGame.min, blocksGame.max, blocksGame.bots], [2, 8, true]);
  const text = [blocksGame.title, blocksGame.tag, blocksGame.about, ...blocksGame.controls, ...blocksGame.art].join('');
  for (const ch of text) assert.equal(safeChar(ch), ch, `undrawable ${JSON.stringify(ch)}`);
  assert.ok(!/tetr/i.test(text), 'generic names only');
  for (const s of blocksGame.settings) assert.ok(s.choices.length >= 2 && s.choices[s.def ?? 0], s.key);
  const wins = blocksGame.settings.find((s) => s.key === 'wins')!;
  assert.equal(wins.choices[wins.def ?? 0]!.v, 3, 'first to 3 by default');
});

test('moves land the moment they arrive and stop at walls and the stack', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  give(me, T, 3, HID);
  logic.input(0, LEFT);
  assert.equal(me.x, 2, 'applied on arrival, no tick needed');
  for (let i = 0; i < 9; i++) logic.input(0, LEFT);
  assert.equal(me.x, 0, 'stops at the left wall');
  for (let i = 0; i < 12; i++) logic.input(0, RIGHT);
  assert.equal(me.x, 7, 'a three-wide piece stops at the right wall');
  // a block in the way
  give(me, T, 3, 10);
  me.board[11 * W + 1] = 8;
  logic.input(0, LEFT);
  logic.input(0, LEFT);
  assert.equal(me.x, 2, 'blocked by the stack');
});

test('soft drop goes one row a press; hard drop lands and locks at once', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  me.board.fill(0);
  give(me, O, 4, HID);
  logic.input(0, DOWN);
  logic.input(0, DOWN);
  assert.equal(me.y, HID + 2);
  assert.equal(me.piece, O, 'soft drop never locks');
  const pieces = me.pieces;
  logic.input(0, DROP);
  assert.equal(me.pieces, pieces + 1, 'locked straight away');
  const rows = rowsOf(me);
  assert.equal(rows[19], '....##....');
  assert.equal(rows[18], '....##....');
  assert.ok(me.piece > 0, 'the next piece is already in play');
  // soft drop at the bottom does nothing
  give(me, O, 0, H - 2);
  logic.input(0, DOWN);
  assert.equal(me.y, H - 2);
  assert.equal(me.piece, O);
});

test('turns go both ways and kick off walls and the stack', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  me.board.fill(0);
  give(me, T, 4, 10);
  logic.input(0, CW);
  assert.deepEqual([me.rot, me.x, me.y], [1, 4, 10], 'free turn stays put');
  logic.input(0, CW);
  logic.input(0, CW);
  logic.input(0, CW);
  assert.equal(me.rot, 0, 'four quarter turns come back around');
  logic.input(0, CCW);
  assert.equal(me.rot, 3, 'counter-clockwise');
  // T pointing right, flat against the left wall: turning needs a kick to the right
  give(me, T, -1, 10, 1);
  logic.input(0, CW);
  assert.deepEqual([me.rot, me.x], [2, 0], 'kicked off the left wall');
  // a standing long piece against the right wall kicks left when laid down
  give(me, I, 7, 10, 1);
  logic.input(0, CW);
  assert.deepEqual([me.rot, me.x], [2, 6], 'long piece kicked off the right wall');
  // floor kick: a long piece lying on the floor stands up by moving up
  give(me, I, 3, H - 3, 0); // row H-2
  logic.input(0, CW);
  assert.equal(me.rot, 1);
  assert.ok(me.y + 3 <= H - 1, 'stood up inside the well');
  // walled in on every side: the turn fails and nothing changes
  give(me, T, 4, 10);
  for (let y = 8; y < 15; y++) for (let x = 2; x < 9; x++) me.board[y * W + x] = 8;
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [2, 1]]) me.board[(10 + dy!) * W + 4 + dx!] = 0;
  logic.input(0, CW);
  assert.deepEqual([me.rot, me.x, me.y], [0, 4, 10], 'no kick fits');
  // the square never turns
  me.board.fill(0);
  give(me, O, 4, 10);
  logic.input(0, CW);
  assert.equal(me.rot, 0);
});

test('hold swaps once per piece; the first hold takes the next piece', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  const first = me.piece;
  const second = g.seq[me.idx]!;
  logic.input(0, HOLD);
  assert.equal(me.hold, first);
  assert.equal(me.piece, second, 'the queue moves up');
  assert.equal(me.held, true);
  logic.input(0, HOLD);
  assert.equal(me.piece, second, 'only once per piece');
  assert.equal(me.hold, first);
  logic.input(0, DROP);
  const third = me.piece;
  const idx = me.idx;
  logic.input(0, HOLD);
  assert.equal(me.piece, first, 'after a lock, hold swaps back');
  assert.equal(me.hold, third);
  assert.equal(me.idx, idx, 'a swap takes nothing from the queue');
});

test('lock delay: half a second on the ground, refilled by moves up to a cap', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  const opp = g.seats[1]!;
  opp.piece = 0; // keep the other seat out of the way
  me.board.fill(0);
  give(me, T, 4, H - 2);
  const pieces = me.pieces;
  for (let i = 0; i < 9; i++) logic.tick();
  assert.equal(me.pieces, pieces, 'still sliding after 0.45 s');
  logic.tick();
  assert.equal(me.pieces, pieces + 1, 'locked after 0.5 s');
  // moving refills it
  me.board.fill(0);
  give(me, T, 4, H - 2);
  for (let i = 0; i < 8; i++) logic.tick();
  logic.input(0, LEFT);
  for (let i = 0; i < 8; i++) logic.tick();
  assert.equal(me.pieces, pieces + 1, 'the move bought more time');
  // but not forever: wiggling every tick still locks once the resets run out
  me.board.fill(0);
  give(me, T, 4, H - 2);
  let ticks = 0;
  while (me.pieces === pieces + 1 && ticks < 200) {
    logic.input(0, ticks % 2 ? LEFT : RIGHT);
    logic.tick();
    ticks++;
  }
  assert.ok(ticks <= 15 + 11, `locked anyway after ${ticks} ticks of wiggling`);
});

test('gravity pulls the piece down and speeds up as the round goes on', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  me.board.fill(0);
  give(me, T, 4, HID);
  for (let i = 0; i < 2 * SEC; i++) logic.tick();
  const slow = me.y - HID;
  assert.ok(slow >= 1 && slow <= 3, `about a row a second at first (${slow} in 2 s)`);
  g.roundT = 100 * SEC; // speed 6
  give(me, T, 4, HID);
  for (let i = 0; i < SEC; i++) logic.tick();
  assert.ok(me.y - HID >= 3, `faster later (${me.y - HID} rows in 1 s)`);
  assert.ok((logic.view(0) as BlocksView).lv > 1);
});

test('clears send junk with one gap per batch; it lands after a delay', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const [me, opp] = g.seats as [Seat, Seat];
  fill(me, ['#.........', '#########.', '#########.', '#########.', '#########.']);
  give(me, I, 7, 10, 1); // standing up over the gap
  me.combo = 0;
  me.b2b = false;
  logic.input(0, DROP);
  assert.equal(me.lines, 4);
  assert.deepEqual(rowsOf(me).slice(18), ['..........', '#.........'], 'four lines cleared, the rest dropped');
  assert.equal(opp.incoming.length, 1);
  assert.equal(opp.incoming[0]!.n, 4, 'a four-line clear sends four');
  assert.equal(opp.incoming[0]!.from, 0);
  const hole = opp.incoming[0]!.hole;
  const v = logic.view(1) as BlocksView;
  assert.equal(v.in[0]![1], 4, 'the target sees it coming');
  assert.equal(v.p[1]![6], 4, 'incoming meter');
  // not yet: the delay lets them answer it
  opp.board.fill(0);
  give(opp, O, 0, H - 2);
  logic.input(1, DROP);
  assert.ok(rowsOf(opp).slice(0, 18).every((r) => r === '..........'), 'no junk before the delay is up');
  for (let i = 0; i < SEC; i++) logic.tick();
  give(opp, O, 0, HID);
  logic.input(1, DROP); // no clear: the junk comes in under it
  const rows = rowsOf(opp);
  assert.deepEqual(rows.slice(12, 16), ['##........', '##........', '##........', '##........'], 'the stack was pushed up four rows');
  for (const r of rows.slice(16)) {
    assert.equal(r.split('').filter((c) => c === '.').length, 1, `one gap per junk row: ${r}`);
    assert.equal(r.indexOf('.'), hole, 'the same gap for the whole batch');
  }
  assert.equal(opp.incoming.length, 0);
});

test('your clears cancel incoming junk first; combos and back-to-back quads add more', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const [me, opp] = g.seats as [Seat, Seat];
  const pending = (s: Seat) => s.incoming.reduce((a, j) => a + j.n, 0);
  // a double (1 junk) against 3 incoming: cancels one, sends nothing
  me.incoming = [{ n: 3, hole: 2, from: 1, t: 5 }];
  fill(me, ['#.........', '########..', '########..']);
  give(me, O, 8, 10);
  slam(logic, me);
  assert.equal(me.lines, 2);
  assert.equal(pending(me), 2, 'one row cancelled');
  assert.equal(opp.incoming.length, 0, 'nothing got through');
  // a double on a 4-clear chain: 1 + 2 for the combo
  me.incoming = [];
  me.combo = 3;
  fill(me, ['#.........', '########..', '########..']);
  give(me, O, 8, 10);
  slam(logic, me);
  assert.equal(me.combo, 4);
  assert.equal(pending(opp), 3, 'combo bonus');
  // a four-line clear against 2 incoming: cancels both, sends the other 2
  opp.incoming = [];
  me.combo = 0;
  me.b2b = false;
  me.incoming = [{ n: 2, hole: 0, from: 1, t: 0 }];
  fill(me, ['#.........', '#########.', '#########.', '#########.', '#########.']);
  give(me, I, 7, 10, 1);
  slam(logic, me);
  assert.equal(pending(me), 0);
  assert.equal(pending(opp), 2, 'the rest goes out');
  // back-to-back four-line clears: 4 + 1
  opp.incoming = [];
  me.combo = 0;
  me.b2b = true;
  fill(me, ['#.........', '#########.', '#########.', '#########.', '#########.']);
  give(me, I, 7, 10, 1);
  slam(logic, me);
  assert.equal(pending(opp), 5, 'back-to-back bonus');
  const v = logic.view(0) as BlocksView;
  const row = v.p[0]!;
  assert.equal(row[18], 4, 'the clear is in the view for the callout');
  assert.equal(row[20]! & 1, 1, 'flagged back-to-back');
  assert.equal(row[21], 5, 'junk sent');
  assert.equal(row[22], 1, 'to whom');
  assert.ok(row[24]! > 0, 'and which rows flash');
  // a single with no combo sends nothing
  opp.incoming = [];
  me.combo = 0;
  fill(me, ['#.........', '#########.']);
  give(me, I, 7, 10, 1);
  slam(logic, me);
  assert.equal(me.combo, 1);
  assert.equal(opp.incoming.length, 0);
  // emptying the well is worth a lot
  fill(me, ['########..', '########..']);
  me.combo = 0;
  give(me, O, 8, 10);
  slam(logic, me);
  assert.equal(pending(opp), 1 + 5, 'double plus the all-clear bonus');
});

test('every seat gets the same pieces, dealt from shuffled bags of seven', () => {
  const { logic } = start(humans(3), {}, 11);
  const g = toPlay(logic);
  g.ensure(140);
  for (let b = 0; b < 20; b++) {
    const bag = g.seq.slice(b * 7, b * 7 + 7).sort();
    assert.deepEqual(bag, [1, 2, 3, 4, 5, 6, 7], `bag ${b} has each piece once`);
  }
  const seen: number[][] = [[], [], []];
  // seats play at different speeds, in a different order, and still get the same run
  for (const [slot, n] of [[2, 30], [0, 12], [1, 21], [0, 18]] as const) {
    const s = g.seats[slot]!;
    for (let i = 0; i < n; i++) {
      seen[slot]!.push(s.piece);
      s.board.fill(0);
      logic.input(slot, DROP);
      s.drops = 0;
      s.inputs = 0;
    }
  }
  assert.deepEqual(seen[0], seen[2]);
  assert.deepEqual(seen[1], seen[2]!.slice(0, 21));
  assert.deepEqual(seen[2], g.seq.slice(0, 30));
  const other = inner(start(humans(3), {}, 12).logic);
  other.ensure(28);
  assert.notDeepEqual(other.seq.slice(0, 28), g.seq.slice(0, 28), 'another seed deals another run');
});

test('topping out knocks you out; the last attacker gets the knockout and the round', () => {
  const { logic, feed } = start(humans(3));
  const g = toPlay(logic);
  const [a, b, c] = g.seats as [Seat, Seat, Seat];
  b.lastHit = 0;
  // a stack up to the spawn rows, with no complete line
  fill(b, Array.from({ length: 18 }, () => '.#########'));
  for (let i = 0; i < 6 && b.alive; i++) slam(logic, b);
  assert.equal(b.alive, false, 'nowhere to put the next piece');
  assert.equal(a.kos, 1, 'the knockout goes to whoever hit them last');
  assert.equal(b.koBy, 0);
  assert.equal(b.place, 3);
  assert.ok(feed.some((l) => l === 'p0 knocked out p1'));
  assert.equal(g.phase, 'play', 'two still standing');
  // junk pushing the stack out of the top is a knockout too
  c.lastHit = -1;
  fill(c, Array.from({ length: 17 }, (_, i) => (i % 2 ? '#########.' : '.#########')));
  c.incoming = [{ n: 6, hole: 3, from: 0, t: 0 }];
  give(c, O, 4, HID); // lands on the stack in plain sight: no lock-out
  logic.input(2, DROP);
  assert.equal(c.alive, false, 'six junk rows pushed the stack out of the well');
  for (const r of rowsOf(c).slice(14)) assert.equal(r, '###.######', 'the junk came in under it');
  assert.ok(feed.some((l) => l === 'p2 topped out'), 'no attacker on record: topped out');
  logic.tick();
  assert.equal(g.phase, 'round');
  assert.equal(a.wins, 1, 'last stack standing takes the round');
  const v = logic.view(1) as BlocksView;
  assert.equal(v.p[1]![1], 1, 'knocked out in the view');
  assert.match(v.m, /P0 WINS ROUND 1/);
});

test('a piece locked entirely above the well is a knockout', () => {
  const { logic } = start(humans(2));
  const g = toPlay(logic);
  const me = g.seats[0]!;
  fill(me, Array.from({ length: 20 }, () => '#########.'.replace(/^#/, '.')));
  // the only way down is blocked: drop a piece that rests in the hidden rows
  for (let y = HID; y < H; y++) me.board[y * W + 4] = 8;
  give(me, O, 4, 0);
  logic.input(0, DROP);
  assert.equal(me.alive, false);
});

test('when everyone else leaves, the last player wins and the match ends', () => {
  for (const n of [2, 3]) {
    const { logic, feed } = start(humans(n));
    toPlay(logic);
    for (let s = n - 1; s >= 1; s--) {
      logic.drop(s);
      logic.tick();
    }
    assert.ok(feed.some((l) => /left — knocked out/.test(l)));
    let ticks = 0;
    while (!logic.done && ticks < 30 * SEC) {
      logic.tick();
      ticks++;
    }
    assert.ok(logic.done, `${n} players: ends`);
    const st = logic.standings();
    assert.equal(st[0]!.slot, 0, 'the one who stayed ranks first');
    assert.match(st[1]!.detail ?? '', /left/);
  }
  // with three, one leaving keeps the round going
  const { logic } = start(humans(3));
  const g = toPlay(logic);
  logic.drop(1);
  logic.tick();
  assert.equal(g.phase, 'play');
  assert.equal(g.seats[1]!.alive, false);
  assert.notEqual(g.seats[0]!.target, 1, 'nobody keeps attacking an empty seat');
  assert.notEqual(g.seats[2]!.target, 1);
  // leaving between rounds ends it too
  const two = start(humans(2));
  const g2 = inner(two.logic);
  two.logic.drop(1);
  for (let i = 0; i < 30 * SEC && !two.logic.done; i++) two.logic.tick();
  assert.ok(two.logic.done && g2.seats[0]!.wins === 1);
});

test('bots play legal moves, move visibly, and finish matches at 2, 4 and 8 players', () => {
  for (const [n, wins, skill] of [[2, 3, 'normal'], [4, 1, 'hard'], [8, 1, 'easy']] as const) {
    const { logic } = start(bots(n), { wins, bots: skill }, n);
    const g = inner(logic);
    let ticks = 0;
    let jumps = 0;
    let steps = 0;
    const last = new Map<number, { pieces: number; piece: number; x: number; rot: number }>();
    while (!logic.done && ticks < 40 * 60 * SEC) {
      logic.tick();
      ticks++;
      if (ticks % 100 === 0) JSON.stringify(logic.view(0));
      for (const s of g.seats) {
        if (!s.alive || !s.piece) continue;
        assert.ok(pieceFits(s), `seat ${s.slot}: piece ${s.piece} at ${s.x},${s.y} turn ${s.rot} overlaps or leaves the well`);
        const prev = last.get(s.slot);
        if (prev && prev.pieces === s.pieces && prev.piece === s.piece) {
          const dx = Math.abs(prev.x - s.x);
          if (dx || prev.rot !== s.rot) steps++;
          if (dx > 2) jumps++;
        }
        last.set(s.slot, { pieces: s.pieces, piece: s.piece, x: s.x, rot: s.rot });
      }
    }
    assert.ok(logic.done, `${n} bots finish`);
    assert.ok(ticks < 30 * 60 * SEC, `${n} bots took ${Math.round(ticks / SEC / 60)} simulated minutes`);
    assert.equal(logic.standings().length, n);
    assert.ok(steps > 50, 'pieces slide and turn on their way down');
    if (skill !== 'hard') assert.equal(jumps, 0, 'no teleporting');
    assert.ok(g.seats.some((s) => s.sent > 0), 'they attack');
    assert.ok(logic.summary!().length >= 2);
  }
});

const CELLS_T: Record<number, number[][][]> = {};
function pieceFits(s: Seat): boolean {
  // mirror the game's shapes: rotate the spawn shapes inside their box
  if (!CELLS_T[1]) {
    const base: [number, number[][]][] = [
      [0, []],
      [4, [[0, 1], [1, 1], [2, 1], [3, 1]]],
      [3, [[0, 0], [0, 1], [1, 1], [2, 1]]],
      [3, [[2, 0], [0, 1], [1, 1], [2, 1]]],
      [2, [[0, 0], [1, 0], [0, 1], [1, 1]]],
      [3, [[1, 0], [2, 0], [0, 1], [1, 1]]],
      [3, [[1, 0], [0, 1], [1, 1], [2, 1]]],
      [3, [[0, 0], [1, 0], [1, 1], [2, 1]]],
    ];
    base.forEach(([n, cells], kind) => {
      const turns: number[][][] = [];
      let cur = cells;
      for (let r = 0; r < 4; r++) {
        turns.push(cur);
        cur = cur.map(([x, y]) => [n - 1 - y!, x!]);
      }
      CELLS_T[kind] = turns;
    });
  }
  return CELLS_T[s.piece]![s.rot]!.every(([dx, dy]) => {
    const x = s.x + dx!;
    const y = s.y + dy!;
    return x >= 0 && x < W && y >= 0 && y < H && !s.board[y * W + x];
  });
}

test('bots and inputs replay exactly from the same seed, however often views are taken', () => {
  const run = (views: boolean) => {
    const { logic, feed } = start([{ slot: 0, nick: 'me', bot: false }, ...bots(4).slice(1)], { wins: 1 }, 21);
    let ticks = 0;
    while (!logic.done && ticks < 20 * 60 * SEC) {
      if (ticks % 7 === 0) logic.input(0, [LEFT, RIGHT, CW, DROP, HOLD, DOWN][(ticks / 7) % 6]!);
      logic.tick();
      if (views) for (const slot of [0, 1, 2, 3, null]) logic.view(slot);
      ticks++;
    }
    return { ticks, st: logic.standings(), feed, view: JSON.stringify(logic.view(0)) };
  };
  const a = run(true);
  const b = run(false);
  assert.equal(a.ticks, b.ticks);
  assert.deepEqual(a.st, b.st);
  assert.deepEqual(a.feed, b.feed);
  assert.equal(a.view, b.view);
});

test('sudden death: the floor rises on everyone, never clears, and ends the round', () => {
  const { logic, feed } = start(humans(2), { sudden: 90 });
  const g = toPlay(logic);
  const [a, b] = g.seats as [Seat, Seat];
  assert.ok((logic.view(0) as BlocksView).sd > 60, 'the countdown shows');
  g.roundT = g.sdAt - 1;
  a.board.fill(0);
  b.board.fill(0);
  logic.tick();
  assert.equal(g.sd, true);
  assert.ok(feed.some((l) => /sudden death/.test(l)));
  assert.equal((logic.view(0) as BlocksView).sd, 0);
  for (const s of [a, b]) assert.ok(s.board.subarray((H - 1) * W).every((v) => v === 9), 'a solid floor row');
  // a full floor row is not a line
  give(a, O, 0, HID);
  logic.input(0, DROP);
  assert.ok(a.board.subarray((H - 1) * W).every((v) => v === 9), 'still there after a lock');
  assert.equal(a.lines, 0);
  // idle players: the floor and gravity finish the round on their own
  let ticks = 0;
  while (g.phase === 'play' && ticks < 120 * SEC) {
    logic.tick();
    ticks++;
  }
  assert.equal(g.phase, 'round', `round over ${Math.round(ticks / SEC)}s into sudden death`);
});

test('once every human is out, the bots finish the round fast', () => {
  const { logic } = start([{ slot: 0, nick: 'me', bot: false }, ...bots(4).slice(1)], {}, 4);
  const g = toPlay(logic);
  fill(g.seats[0]!, Array.from({ length: 19 }, () => '.#########')); // bury the human
  for (let i = 0; i < 5 && g.seats[0]!.alive; i++) slam(logic, g.seats[0]!);
  assert.equal(g.seats[0]!.alive, false);
  let ticks = 0;
  while (g.phase === 'play' && ticks < 10 * 60 * SEC) {
    logic.tick();
    ticks++;
  }
  assert.ok(g.fast || g.phase === 'round');
  assert.ok(ticks < 45 * SEC, `the rest took ${Math.round(ticks / SEC)}s`);
});

test('targets: random rivals, the leader, or payback — and the view says who', () => {
  const { logic } = start(humans(4), { target: 'leader' });
  const g = toPlay(logic);
  g.seats[2]!.wins = 2;
  logic.tick();
  for (const s of g.seats) if (s.slot !== 2) assert.equal(s.target, 2, 'everyone goes after the leader');
  assert.notEqual(g.seats[2]!.target, 2);
  assert.equal((logic.view(0) as BlocksView).p[0]![8], 2);
  const pb = start(humans(3), { target: 'payback' });
  const g3 = toPlay(pb.logic);
  g3.seats[0]!.payback = 2;
  pb.logic.tick();
  assert.equal(g3.seats[0]!.target, 2, 'payback goes to whoever hit you last');
  // random: every rival gets attacked over time
  const rnd = start(humans(4), {}, 3);
  const gr = toPlay(rnd.logic);
  const me = gr.seats[0]!;
  const hit = new Set<number>();
  for (let i = 0; i < 40; i++) {
    fill(me, ['#########.', '#########.']);
    give(me, I, 7, 10, 1);
    me.combo = 0;
    hit.add(me.target);
    rnd.logic.input(0, DROP);
    me.drops = 0;
    me.inputs = 0;
  }
  assert.deepEqual([...hit].sort(), [1, 2, 3]);
  assert.ok(!hit.has(0), 'never yourself');
});

test('junk input from a client is ignored', () => {
  const { logic } = start([...humans(2), { slot: 2, nick: 'bot', bot: true }]);
  const g = inner(logic);
  // nothing moves during the countdown
  const before = JSON.stringify(logic.view(0));
  logic.input(0, LEFT);
  assert.equal(JSON.stringify(logic.view(0)), before);
  toPlay(logic);
  const me = g.seats[0]!;
  give(me, T, 4, 10);
  const snap = () => JSON.stringify([me.x, me.y, me.rot, me.piece, me.hold, me.pieces]);
  const s0 = snap();
  const junk: unknown[] = [null, undefined, 42, 'x', [], [1], {}, { k: 0 }, { k: 8 }, { k: 1.5 }, { k: '1' }, { k: NaN }, { k: -1 }, { k: 1e9 }, { k: Infinity }, { k: [1] }, { k: { k: 1 } }, { d: 1 }, { k: null }];
  for (const d of junk) logic.input(0, d);
  assert.equal(snap(), s0, 'malformed inputs change nothing');
  logic.input(9, LEFT); // no such seat
  logic.input(-1, LEFT);
  logic.input(2, DROP); // the bot's seat
  assert.equal(snap(), s0);
  // a flood is capped per tick
  const pieces = me.pieces;
  for (let i = 0; i < 1000; i++) {
    me.board.fill(0);
    logic.input(0, DROP);
  }
  assert.ok(me.pieces - pieces <= 3, `at most a few drops a tick (${me.pieces - pieces})`);
  // knocked out players cannot move
  me.alive = false;
  const s1 = snap();
  logic.input(0, LEFT);
  assert.equal(snap(), s1);
});

// ---- the client ----

const PLAYERS = (n: number) => humans(n).map((p, i) => ({ ...p, nick: ['alice', 'bob', 'carol', 'dave', 'erin', 'frank', 'gina', 'hal'][i]!, bot: i > 0 }));
function ctxFor(players: Player[], me: number | null, color = true, now = 50_000): ViewCtx {
  return { me, players, nick: (s) => players.find((p) => p.slot === s)?.nick ?? `P${s + 1}`, color, now };
}

/** Every cell holds one safe narrow glyph and one of the 16 ANSI colors. */
function assertSane(c: Canvas): void {
  for (let i = 0; i < c.ch.length; i++) {
    assert.ok(c.fg[i]! >= -1 && c.fg[i]! <= 15 && c.bg[i]! >= -1 && c.bg[i]! <= 15, `color out of range at ${i}`);
    assert.equal(safeChar(c.ch[i]!), c.ch[i], `unsafe glyph ${JSON.stringify(c.ch[i])}`);
    assert.notEqual(c.ch[i], '?', 'only glyphs the canvas allows');
  }
}

/** A surface that counts writes outside its bounds. */
class Probe extends Surface {
  outside = 0;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    super();
  }
  put(x: number, y: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) this.outside++;
  }
}

/** Frames from a real bot match seen from seat 0 and from the stands, by phase and special moment. */
function frames(n: number, seed = 4): Map<string, unknown> {
  const { logic } = start(PLAYERS(n), { wins: 1 }, seed);
  const g = inner(logic);
  g.seats[0]!.bot = true; // seat 0 plays itself so its own callouts show up
  const out = new Map<string, unknown>();
  const grab = (key: string, slot: number | null = 0) => {
    if (!out.has(key)) out.set(key, JSON.parse(JSON.stringify(logic.view(slot))));
  };
  for (let i = 0; i < 30 * 60 * SEC && !logic.done; i++) {
    const v = logic.view(0) as BlocksView;
    grab(v.ph);
    const me = v.p[0]!;
    if (v.ph === 'play') {
      grab('watching', null);
      if (me[17]) grab('my-clear');
      if (me[18]! >= 2) grab('my-multi');
      if (me[25]) grab('my-ko-of-someone');
      if (me[6]! > 0) grab('incoming');
      if (me[1] === 1) grab('me-out');
      if (v.p.some((r, j) => j > 0 && r[1] === 1)) grab('rival-out');
      if (v.p.some((r, j) => j > 0 && r[17])) grab('rival-clear');
      if (v.sd === 0) grab('sudden-death');
      if (v.m === 'GO!') grab('go');
    }
    logic.tick();
  }
  if (logic.done) grab('over');
  return out;
}

test('every phase draws at 80x24 and 120x36, in color and without, with safe glyphs', () => {
  const client = blocksGame.client();
  for (const n of [2, 3, 5, 8]) {
    const all = frames(n, n);
    for (const key of ['count', 'play', 'round', 'over', 'watching', 'my-clear', 'incoming', 'rival-clear']) assert.ok(all.has(key), `${n} players: saw ${key}`);
    const players = PLAYERS(n);
    for (const [name, frame] of all) {
      for (const [cols, rows] of [[80, 24], [120, 36]] as const) {
        // the screen gives the board the body (header and footer take two rows),
        // minus a 31 column score panel on wide terminals
        const aw = cols >= 111 ? cols - 31 : cols;
        const m = client.measure(frame, aw, rows - 2);
        assert.ok(m, `${n}p ${name} fits ${cols}x${rows}`);
        for (const [w, h] of [[cols, rows], [m.w, m.h]] as const) {
          for (const ctx of [ctxFor(players, 0), ctxFor(players, 1), ctxFor(players, null), ctxFor(players, 0, false)]) {
            for (const dt of [0, 100, 250, 900]) {
              const c = new Canvas(w, h);
              client.draw(c, frame, { ...ctx, now: ctx.now + dt });
              assertSane(c);
            }
            client.help(frame, ctx);
            client.status?.(frame, ctx);
            for (const line of client.scoreboard?.(frame, ctx) ?? []) assert.ok(line.text.length <= 40, line.text);
          }
        }
      }
    }
  }
});

test('80x24 fits your well and every rival, up to eight players', () => {
  const client = blocksGame.client();
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    const frame = frames(n, 10 + n).get('play')!;
    const players = PLAYERS(n);
    const m = client.measure(frame, 80, 22);
    assert.ok(m && m.w <= 80 && m.h <= 22, `${n} players`);
    const c = new Canvas(m.w, m.h);
    client.draw(c, frame, ctxFor(players, 0));
    const text = c.lines().join('\n');
    assert.ok(text.includes('HOLD') && text.includes('NEXT'), `${n} players: hold and next panels`);
    for (const p of players.slice(1)) assert.ok(text.includes(p.nick.slice(0, 3)), `${n} players: ${p.nick} is on screen`);
  }
  // one rival gets a full-size well next to yours
  const duel = frames(2, 3).get('play')!;
  const m = client.measure(duel, 80, 22)!;
  assert.equal(m.h, 22);
  assert.ok(m.w >= 66, 'two big wells side by side');
});

test('measure and need are honest: never bigger than offered, never drawing outside', () => {
  const client = blocksGame.client();
  for (const n of [2, 4, 8]) {
    const all = frames(n, 30 + n);
    const players = PLAYERS(n);
    for (const frame of [all.get('play')!, all.get('watching')!, all.get('count')!]) {
      const need = client.need(frame);
      assert.ok(client.measure(frame, need.w, need.h), 'need is enough');
      assert.equal(client.measure(frame, need.w - 1, need.h), null, 'and the least that is');
      assert.equal(client.measure(frame, need.w, need.h - 1), null);
      for (let w = 20; w <= 200; w += 7) {
        for (let h = 10; h <= 60; h += 5) {
          const m = client.measure(frame, w, h);
          if (!m) continue;
          assert.ok(m.w <= w && m.h <= h, `${m.w}x${m.h} within ${w}x${h}`);
          assert.ok(w < need.w || h < need.h || m, 'fits whenever need does');
          const probe = new Probe(m.w, m.h);
          for (const ctx of [ctxFor(players, 0, true, 9_000), ctxFor(players, null, true, 9_000)]) client.draw(probe, frame, ctx);
          assert.equal(probe.outside, 0, `drew outside ${m.w}x${m.h}`);
        }
      }
    }
  }
});

test('frames from a hostile host cannot crash or hang the client', () => {
  const client = blocksGame.client();
  const good = frames(4).get('play') as BlocksView;
  const bad: unknown[] = [
    null, 42, 'x', [], {}, { ...good, ph: 'bogus' }, { ...good, p: 'x' }, { ...good, b: null },
    { ...good, b: good.b.map(() => '!'.repeat(30)) }, { ...good, b: good.b.map(() => '1'.repeat(9999)) }, { ...good, b: good.b.map(() => '123') },
    { ...good, p: [[0, 1e9, -1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1e9, 1, 7, 99, 1e9, -1e9, 99, 1, 1e12, 99, 1e9, 99, 1e9, 1e9, 1e9, -1, 1e9, 1e9, 1e9, 1e9], 'x', null, [NaN], [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 2, 4, 4]] },
    { ...good, p: Array(500).fill(good.p[0]), b: Array(500).fill(good.b[0]) },
    { ...good, q: [99, -1, 'x', 1e9], in: [[1e9, 1e9, 1], 'x', [null]], m: 'x'.repeat(5000), me: 1e9, cd: -5, sd: NaN, lv: 1e9, T: 0 },
    { ...good, p: good.p.map((r) => r.map((x, i) => (i === 11 ? 1 : i === 13 ? 0 : i === 14 ? 0 : x))) }, // a piece inside the stack
  ];
  const players = PLAYERS(4);
  const t0 = Date.now();
  for (const f of bad) {
    for (const ctx of [ctxFor(players, 0), ctxFor(players, null, false)]) {
      for (const [w, h] of [[80, 22], [120, 34], [40, 12]] as const) {
        const c = new Canvas(w, h);
        client.draw(c, f, ctx);
        assertSane(c);
      }
      client.measure(f, 80, 22);
      client.need(f);
      client.key({ name: 'space', ch: ' ', ctrl: false, meta: false, shift: false }, f, ctx);
      client.help(f, ctx);
      client.status?.(f, ctx);
      client.scoreboard?.(f, ctx);
    }
  }
  assert.ok(Date.now() - t0 < 3000, 'no runaway loops');
});

test('keys: arrows, WASD, Space, X/Z and C play; T, Tab and Esc are left to the screen', () => {
  const client = blocksGame.client();
  const key = (name: string, extra: Partial<Key> = {}): Key => ({ name, ch: name.length === 1 ? name : '', ctrl: false, meta: false, shift: false, ...extra });
  const all = frames(3);
  const play = all.get('play')!;
  const players = PLAYERS(3);
  const ctx = ctxFor(players, 0);
  const want: [string, number][] = [['left', 1], ['a', 1], ['right', 2], ['d', 2], ['down', 3], ['s', 3], ['space', 4], ['up', 5], ['x', 5], ['w', 5], ['z', 6], ['c', 7]];
  for (const [name, a] of want) assert.deepEqual(client.key(key(name), play, ctx), { k: a }, name);
  assert.deepEqual(client.key(key('x', { shift: true }), play, ctx), { k: 5 }, 'caps lock still turns');
  for (const name of ['t', 'tab', 'escape', 'enter', 'q']) assert.equal(client.key(key(name), play, ctx), undefined, `${name} goes to the screen`);
  assert.equal(client.key(key('c', { ctrl: true }), play, ctx), undefined, 'Ctrl+C is not a hold');
  assert.equal(client.key(key('space'), play, ctxFor(players, null)), undefined, 'spectators send nothing');
  assert.equal(client.key(key('space'), all.get('count')!, ctx), null, 'swallowed during the countdown');
  const out = { ...(play as BlocksView), p: (play as BlocksView).p.map((r, i) => (i === 0 ? r.map((x, j) => (j === 1 ? 1 : x)) : r)) };
  assert.equal(client.key(key('left'), out, ctx), null, 'swallowed once knocked out');
  assert.match(client.help(play, ctx), /move.*drop.*turn.*hold/);
  assert.match(client.status!(play, ctx), /round 1/);
});
