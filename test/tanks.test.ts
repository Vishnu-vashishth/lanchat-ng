import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { tanksGame, type TanksView } from '../src/games/tanks.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';
import type { Key } from '../src/games/term/keys.js';

// Tank Hill: physics, weapons, turns, bots, leaving, hostile input and drawing.

const SEC = 20; // ticks per second

function start(players: Player[], settings: Settings = {}, seed = 1, arena = { cols: 120, rows: 36 }): { logic: GameLogic; feed: string[] } {
  const st: Settings = {};
  for (const s of tanksGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const feed: string[] = [];
  const logic = tanksGame.create({ players, settings: st, arena, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, feed };
}

const humans = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: false }));
const bots = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `b${i}`, bot: true }));

// Reach into the game's private state to set up exact situations.
interface Tank {
  slot: number;
  x: number;
  y: number;
  hp: number;
  alive: boolean;
  out: boolean;
  bot: boolean;
  angle: number;
  power: number;
  weapon: number;
  fuel: number;
  ammo: number[];
  fallFrom: number;
  dealt: number;
}
interface Shot {
  x: number;
  y: number;
  w: number;
  roll: number;
  dig: boolean;
}
interface G {
  tanks: Tank[];
  shots: Shot[];
  blasts: { x: number; y: number; kind: number }[];
  h: Int16Array;
  W: number;
  PH: number;
  phase: string;
  cur: number;
  wind: number;
  turnT: number;
  turnTicks: number;
  water: number;
  sd: boolean;
  sdTurn: number;
  turnNo: number;
  hDirty: boolean;
  explode(x: number, y: number, w: number, owner: number, direct: number): void;
  groundAt(x: number): number;
}
const inner = (l: GameLogic) => l as unknown as G;

/** Tick past the countdown to the first turn. */
function toAim(logic: GameLogic): G {
  const g = inner(logic);
  for (let i = 0; i < 10 * SEC && g.phase !== 'aim'; i++) logic.tick();
  assert.equal(g.phase, 'aim');
  return g;
}

/** Level the whole field and stand every tank on it. */
function level(g: G, height: number, xs?: number[]): void {
  g.h.fill(height);
  g.hDirty = true;
  g.tanks.forEach((t, i) => {
    if (xs?.[i] !== undefined) t.x = xs[i]!;
    t.y = height;
    t.fallFrom = -1;
  });
}

/** Run until every shot has landed; returns where the first blast went off. */
function flyOut(logic: GameLogic): { x: number; y: number } | null {
  const g = inner(logic);
  let first: { x: number; y: number } | null = null;
  for (let i = 0; i < 20 * SEC && (g.phase === 'fly' || g.shots.length); i++) {
    logic.tick();
    if (!first && g.blasts[0]) first = { x: g.blasts[0].x, y: g.blasts[0].y };
  }
  return first;
}

/** Fire from the tank whose turn it is, on flat ground, and report the landing. */
function landing(wind: number, angle = 45, power = 60, seed = 1): { x: number; y: number; g: G } {
  const { logic } = start(humans(2), {}, seed);
  const g = toAim(logic);
  level(g, 12, [12, 3]); // the other tank sits behind the shooter, out of the way
  g.wind = wind;
  const me = g.tanks[g.cur]!;
  me.angle = angle;
  me.power = power;
  logic.input(me.slot, { k: 'f' });
  assert.equal(g.phase, 'fly');
  const at = flyOut(logic);
  assert.ok(at, 'the shell came down somewhere');
  return { ...at, g };
}

test('a shell flies, lands and digs a crater; wind pushes it', () => {
  const calm = landing(0);
  const { g } = calm;
  assert.ok(calm.x > 30 && calm.x < g.W, `fired toward the right, landed on the field (${calm.x})`);
  const col = Math.floor(calm.x);
  assert.ok(g.h[col]! < 12, 'the crater lowered the ground where it hit');
  assert.equal(g.h[g.W - 1], 12, 'ground far away is untouched');
  const tail = landing(10);
  const head = landing(-10);
  assert.ok(tail.x > calm.x + 3, `tailwind carries it further (${tail.x} vs ${calm.x})`);
  assert.ok(head.x < calm.x - 3, `headwind holds it back (${head.x} vs ${calm.x})`);
  // Same inputs, same landing: the physics is deterministic.
  assert.equal(landing(0).x, calm.x);
});

test('a tank falls when the ground under it is blown away, and the drop hurts', () => {
  const { logic } = start(humans(2));
  const g = toAim(logic);
  level(g, 30, [10, 40]);
  const victim = g.tanks.find((t) => t.x === 40)!;
  const shooter = g.tanks[g.cur]!;
  for (let c = 36; c <= 44; c++) g.h[c] = 8; // a deep pit right under it
  for (let i = 0; i < 2 * SEC; i++) logic.tick();
  assert.equal(victim.y, 8, 'landed at the bottom of the pit');
  assert.equal(victim.fallFrom, -1);
  assert.ok(victim.hp < 100 && victim.hp > 40, `a 22 pixel drop costs some health (hp ${victim.hp})`);
  if (shooter !== victim) assert.equal(shooter.dealt, 100 - victim.hp, 'the fall is credited to the player whose turn it is');
  // A small step down is free.
  const before = victim.hp;
  for (let c = 36; c <= 44; c++) g.h[c] = 5;
  for (let i = 0; i < SEC; i++) logic.tick();
  assert.equal(victim.hp, before);
});

test('blasts hurt with distance, direct hits hurt more, and you can hit yourself', () => {
  const { logic } = start(humans(3));
  const g = toAim(logic);
  level(g, 10, [10, 30, 50]);
  const [a, b, c] = g.tanks as [Tank, Tank, Tank];
  g.explode(30.5, 11, 0, 0, 1); // a shell right on b
  const direct = 100 - b.hp;
  g.explode(53, 18, 0, 0, -1); // a shell a few pixels above c
  const near = 100 - c.hp;
  assert.ok(direct >= 35, `direct hit ${direct}`);
  assert.ok(near > 0 && near < direct, `near miss ${near} < direct ${direct}`);
  assert.equal(a.hp, 100, 'out of range');
  g.explode(10.5, 11, 0, 0, -1); // a's own shell at its feet
  assert.ok(a.hp < 100, 'self damage');
});

test('weapons: heavy digs deeper, triple fires three, dirt piles up, the roller rolls downhill, ammo runs out', () => {
  // crater sizes
  const { logic } = start(humans(2));
  const g = toAim(logic);
  level(g, 20, [5, 63]);
  g.explode(20.5, 20, 0, 0, -1);
  const shellDepth = 20 - g.h[20]!;
  g.explode(44.5, 20, 1, 0, -1);
  const heavyDepth = 20 - g.h[44]!;
  assert.ok(shellDepth >= 3 && heavyDepth > shellDepth, `heavy ${heavyDepth} > shell ${shellDepth}`);
  // dirt bomb: raises the ground and can bury a tank
  const t1 = g.tanks[1]!;
  g.explode(t1.x + 0.5, t1.y + 1, 3, 0, 1);
  assert.ok(g.h[t1.x]! > 20 + 4, 'a mound where the dirt landed');
  assert.equal(t1.hp, 100, 'dirt does no damage');
  const v = logic.view(0) as TanksView;
  assert.equal(v.k.find((r) => r[0] === t1.slot)![11], 1, 'shown as buried');

  // triple and ammo
  const { logic: l2 } = start(humans(2));
  const g2 = toAim(l2);
  level(g2, 12, [8, 60]);
  const me = g2.tanks[g2.cur]!;
  l2.input(me.slot, { k: 'w', i: 2 });
  assert.equal(me.weapon, 2);
  l2.input(me.slot, { k: 'f' });
  assert.equal(g2.shots.length, 3, 'three shells in the air');
  assert.equal(me.ammo[2], 1);
  me.ammo[1] = 0;
  g2.phase = 'aim';
  l2.input(me.slot, { k: 'w', i: 1 });
  assert.notEqual(me.weapon, 1, 'an empty weapon cannot be picked');
  me.weapon = 0;
  for (let k = 0; k < 6; k++) {
    l2.input(me.slot, { k: 'w', n: 1 });
    assert.notEqual(me.weapon, 1, 'Tab skips empty weapons');
  }

  // roller: lands on a slope and rolls down onto the tank at the bottom
  const { logic: l3 } = start(humans(2));
  const g3 = toAim(l3);
  level(g3, 6, [5, 50]);
  for (let c = 0; c < 44; c++) g3.h[c] = Math.max(6, 30 - Math.floor(c / 2));
  const roller = g3.tanks[0]!;
  const target = g3.tanks[1]!;
  roller.x = 3;
  roller.y = g3.groundAt(3);
  g3.cur = 0;
  roller.weapon = 4;
  roller.angle = 80;
  roller.power = 30;
  l3.input(roller.slot, { k: 'f' });
  let rolled = false;
  for (let i = 0; i < 10 * SEC && g3.shots.length; i++) {
    l3.tick();
    if (g3.shots[0]?.roll) rolled = true;
  }
  assert.ok(rolled, 'it rolled');
  assert.ok(target.hp < 100, `it rolled into the tank at the bottom (hp ${target.hp})`);
});

test('a buried tank cannot drive, and its shot has to dig its way out', () => {
  const { logic } = start(humans(2));
  const g = toAim(logic);
  level(g, 12, [10, 60]);
  const me = g.tanks[g.cur]!;
  for (let c = me.x - 4; c <= me.x + 4; c++) g.h[c] = 24; // buried
  const x0 = me.x;
  logic.input(me.slot, { k: 'm', d: 1 });
  for (let i = 0; i < 6; i++) logic.tick();
  assert.equal(me.x, x0, 'stuck in the dirt');
  me.angle = 70;
  me.power = 90;
  logic.input(me.slot, { k: 'f' });
  assert.ok(g.shots[0]?.dig, 'the shell starts inside the dirt');
  flyOut(logic);
  assert.ok(g.h[me.x]! < 24 || g.h[me.x + 1]! < 24 || g.h[me.x + 2]! < 24, 'it blasted a way out');
});

test('turns rotate through the tanks still alive; the clock passes a turn', () => {
  const { logic, feed } = start(humans(3));
  const g = toAim(logic);
  const order: number[] = [];
  const v0 = logic.view(0) as TanksView;
  assert.equal(v0.tl, 20, 'a 20 second clock by default');
  g.tanks[1]!.alive = false; // seat 1 is out of this round
  for (let turn = 0; turn < 4; turn++) {
    order.push(g.tanks[g.cur]!.slot);
    const tc = (logic.view(0) as TanksView).tc;
    for (let i = 0; i < 40 * SEC && (logic.view(0) as TanksView).tc === tc; i++) logic.tick();
  }
  assert.deepEqual(order, [0, 2, 0, 2]);
  assert.ok(feed.filter((l) => l.includes('ran out of time')).length >= 3);
  // The 15 second setting is honored.
  const { logic: quick } = start(humans(2), { turn: 15 });
  toAim(quick);
  assert.equal((quick.view(0) as TanksView).tl, 15);
});

test('only the player whose turn it is can aim, drive or fire', () => {
  const { logic } = start(humans(2));
  const g = toAim(logic);
  const me = g.tanks[g.cur]!;
  const other = g.tanks.find((t) => t !== me)!;
  const snap = () => JSON.stringify([other.angle, other.power, other.weapon, other.x, me.angle, g.shots.length]);
  const before = snap();
  for (const input of [{ k: 'a', d: 5 }, { k: 'p', d: 5 }, { k: 'w', i: 2 }, { k: 'm', d: 1 }, { k: 'f' }]) logic.input(other.slot, input);
  for (let i = 0; i < 4; i++) logic.tick();
  assert.equal(snap(), before, 'the other seat changes nothing');
  logic.input(me.slot, { k: 'a', d: 5 });
  logic.input(me.slot, { k: 'p', d: -5 });
  assert.notEqual(snap(), before, 'the active seat does');
  // nothing counts before the countdown ends or while a shot is in the air
  const { logic: l2 } = start(humans(2));
  const g2 = inner(l2);
  const t0 = g2.tanks[0]!;
  const a0 = t0.angle;
  l2.input(0, { k: 'a', d: 5 });
  l2.input(1, { k: 'a', d: 5 });
  assert.equal(t0.angle, a0, 'ignored during the countdown');
  toAim(l2);
  const cur = g2.tanks[g2.cur]!;
  l2.input(cur.slot, { k: 'f' });
  const a1 = cur.angle;
  l2.input(cur.slot, { k: 'a', d: 5 });
  l2.input(cur.slot, { k: 'f' });
  assert.equal(cur.angle, a1, 'ignored in flight');
  // a bot's seat cannot be driven from outside
  const { logic: l3 } = start([{ slot: 0, nick: 'h', bot: false }, { slot: 1, nick: 'b', bot: true }]);
  const g3 = toAim(l3);
  g3.cur = 1;
  const bot = g3.tanks[1]!;
  const ba = bot.angle;
  l3.input(1, { k: 'a', d: 9 });
  l3.input(1, { k: 'f' });
  assert.equal(bot.angle, ba);
  assert.equal(g3.shots.length, 0);
});

test('hostile or malformed inputs are ignored', () => {
  const { logic } = start(humans(2));
  const g = toAim(logic);
  const me = g.tanks[g.cur]!;
  const state = () => JSON.stringify([me.angle, me.power, me.weapon, me.x, me.fuel, g.shots.length, g.phase]);
  const before = state();
  // As they would arrive off the wire (JSON), so no prototype tricks.
  const junk = [
    'null', '42', '"f"', 'true', '[]', '[1,2]', '{}', '{"k":"a"}', '{"k":"a","d":1e999}', '{"k":"a","d":-1e999}',
    '{"k":"a","d":1.5}', '{"k":"a","d":"5"}', '{"k":"a","d":16}', '{"k":"a","d":0}', '{"k":"p","d":-999}', '{"k":"p","d":null}',
    '{"k":"m","d":2}', '{"k":"m","d":"1"}', '{"k":"m","d":[1]}', '{"k":"w","i":99}', '{"k":"w","i":-1}', '{"k":"w","i":1.5}',
    '{"k":"w","i":"2"}', '{"k":"w","n":7}', '{"k":"F"}', '{"k":["f"]}', '{"k":{"k":"f"}}', '{"__proto__":{"k":"f"}}', '{"k":"fire"}',
  ];
  for (const raw of junk) logic.input(me.slot, JSON.parse(raw));
  logic.input(me.slot, undefined);
  logic.input(99, { k: 'f' });
  logic.input(-1, { k: 'f' });
  assert.equal(state(), before, 'nothing changed');
  // Legit extremes stay inside the limits.
  for (let i = 0; i < 40; i++) logic.input(me.slot, { k: 'a', d: 15 });
  assert.equal(me.angle, 180);
  for (let i = 0; i < 40; i++) logic.input(me.slot, { k: 'p', d: -15 });
  assert.equal(me.power, 5);
  // and the match keeps running
  for (let i = 0; i < 60 * SEC && !logic.done; i++) logic.tick();
  JSON.stringify(logic.view(0));
});

test('rising water ends a long round, and lower tanks sink first', () => {
  const { logic, feed } = start(humans(3), { wins: 1 });
  const g = toAim(logic);
  level(g, 20, [10, 35, 60]);
  for (let c = 31; c <= 39; c++) g.h[c] = 4; // the middle tank sits in a hole
  g.tanks[1]!.y = 4;
  g.turnNo = g.sdTurn; // the next turn starts sudden death
  const tc = (logic.view(0) as TanksView).tc;
  for (let i = 0; i < 40 * SEC && (logic.view(0) as TanksView).tc === tc; i++) logic.tick();
  assert.equal(g.sd, true);
  assert.equal((logic.view(0) as TanksView).sd, 0);
  const w0 = g.water;
  for (let i = 0; i < 90 * SEC && g.tanks[1]!.alive; i++) logic.tick();
  assert.ok(g.water > w0, 'the water rose');
  assert.equal(g.tanks[1]!.alive, false, 'the tank in the hole sank');
  assert.ok(feed.some((l) => l.includes('sank')));
  // Nobody ever shoots: turns time out, the water rises every round, and the match ends.
  for (let i = 0; i < 25 * 60 * SEC && !logic.done; i++) logic.tick();
  assert.ok(logic.done, 'nobody shooting and the match still ends');
});

test('full bot matches finish in reasonable time for 2, 4 and 8 tanks', () => {
  for (const n of [2, 4, 8]) {
    for (const seed of [1, 2, 3]) {
      const { logic } = start(bots(n), {}, seed);
      let ticks = 0;
      let biggest = 0;
      while (!logic.done && ticks < 30 * 60 * SEC) {
        logic.tick();
        ticks++;
        if (ticks % 13 === 0) biggest = Math.max(biggest, JSON.stringify(logic.view(0)).length);
      }
      assert.ok(logic.done, `${n} bots, seed ${seed}: finished`);
      assert.ok(ticks < 15 * 60 * SEC, `${n} bots, seed ${seed}: ${Math.round(ticks / SEC)}s simulated`);
      assert.ok(biggest < 2500, `views stay small (${biggest} bytes)`);
      const s = logic.standings();
      assert.equal(s.length, n);
      assert.equal(new Set(s.map((x) => x.slot)).size, n);
      assert.ok((logic.summary?.() ?? []).length >= 1);
    }
  }
});

test('bots fight at normal pace too, and the same seed replays the same match', () => {
  // One human who never touches the keys: every one of their turns runs out
  // the clock, and the match must still end.
  const run = (seed: number) => {
    const { logic, feed } = start([{ slot: 0, nick: 'idle', bot: false }, ...bots(3).slice(1)], { wins: 1 }, seed);
    let ticks = 0;
    while (!logic.done && ticks < 30 * 60 * SEC) {
      logic.tick();
      ticks++;
    }
    return { logic, feed, ticks };
  };
  const a = run(5);
  assert.ok(a.logic.done, 'finished');
  assert.ok(a.feed.some((l) => / hit /.test(l)), 'the bots actually hit things');
  const b = run(5);
  assert.equal(b.ticks, a.ticks);
  assert.deepEqual(b.logic.standings(), a.logic.standings());
  assert.deepEqual(b.feed, a.feed);
});

test('once every human is out of the round, the bots finish it quickly', () => {
  const { logic } = start([{ slot: 0, nick: 'me', bot: false }, ...bots(4).slice(1)], {}, 2);
  const g = toAim(logic);
  g.tanks[0]!.alive = false;
  g.tanks[0]!.hp = 0;
  const round = (logic.view(0) as TanksView).r;
  let ticks = 0;
  while ((logic.view(0) as TanksView).r === round && !logic.done && ticks < 10 * 60 * SEC) {
    logic.tick();
    ticks++;
  }
  assert.equal(g.sd, false, 'a new round started (the water is reset)');
  assert.ok(ticks < 60 * SEC, `the rest of the round took ${Math.round(ticks / SEC)}s`);
});

test('when everyone else leaves, the last player wins and the match ends', () => {
  for (const n of [2, 4]) {
    const { logic } = start(humans(n));
    const g = toAim(logic);
    // leave in different phases: one of them on their own turn
    const leavers = [...Array(n).keys()].filter((s) => s !== 0);
    for (const s of leavers) {
      if (g.tanks[g.cur]!.slot === s) logic.drop(s);
      else {
        logic.drop(s);
        logic.tick();
      }
    }
    let ticks = 0;
    while (!logic.done && ticks < 60 * SEC) {
      logic.tick();
      ticks++;
    }
    assert.ok(logic.done, `${n} players: ends`);
    assert.equal(logic.standings()[0]!.slot, 0, 'the one who stayed ranks first');
    assert.match(logic.standings()[1]!.detail ?? '', /left/);
  }
  // Someone leaving on their turn just passes it on while two or more remain.
  const { logic } = start(humans(3));
  const g = toAim(logic);
  const leaver = g.tanks[g.cur]!.slot;
  logic.drop(leaver);
  for (let i = 0; i < 5 * SEC && g.phase !== 'aim'; i++) logic.tick();
  assert.equal(g.phase, 'aim');
  assert.notEqual(g.tanks[g.cur]!.slot, leaver);
  assert.equal(logic.done, false);
});

// ---- the client ----

const PLAYERS = humans(4).map((p, i) => ({ ...p, bot: i > 0 }));
function ctxFor(me: number | null, color = true, now = 50_000): ViewCtx {
  return { me, players: PLAYERS, nick: (s) => PLAYERS.find((p) => p.slot === s)?.nick ?? `P${s + 1}`, color, now };
}

/** Every cell holds one safe narrow glyph and one of the 16 ANSI colors. */
function assertSane(c: Canvas): void {
  for (let i = 0; i < c.ch.length; i++) {
    assert.ok(c.fg[i]! >= -1 && c.fg[i]! <= 15 && c.bg[i]! >= -1 && c.bg[i]! <= 15, `color out of range at ${i}`);
    assert.equal(safeChar(c.ch[i]!), c.ch[i], `unsafe glyph ${JSON.stringify(c.ch[i])}`);
    assert.notEqual(c.ch[i], '?', 'only glyphs the canvas allows');
  }
}

/** Frames from a real match, one per phase plus the special moments. */
function frames(arena: { cols: number; rows: number }): Map<string, unknown> {
  const { logic } = start(PLAYERS, {}, 4, arena);
  const g = inner(logic);
  const out = new Map<string, unknown>();
  const grab = (key: string) => {
    if (!out.has(key)) out.set(key, JSON.parse(JSON.stringify(logic.view(0))));
  };
  for (let i = 0; i < 30 * 60 * SEC && !logic.done; i++) {
    const v = logic.view(0) as TanksView;
    grab(v.ph);
    if (v.ph === 'aim' && v.cur === 0) {
      grab('my-turn');
      // the human fires something different every turn
      logic.input(0, { k: 'w', i: (v.tc >> 1) % 5 });
      logic.input(0, { k: 'f' });
    }
    if (v.pr.some((p) => p[1]! >= g.PH)) grab('above-the-top');
    if (v.pr.some((p) => p[3] === 1)) grab('rolling');
    if (v.ex.length) grab('blast');
    if (v.wl > 0) grab('water');
    if (v.dm.length) grab('damage');
    logic.tick();
  }
  if (logic.done) grab('over');
  return out;
}

test('every phase draws at 80x24 and 120x36, in color and without', () => {
  const client = tanksGame.client();
  for (const arena of [{ cols: 80, rows: 24 }, { cols: 120, rows: 36 }]) {
    const all = frames(arena);
    for (const ph of ['count', 'aim', 'my-turn', 'fly', 'settle', 'round', 'over', 'blast', 'damage']) assert.ok(all.has(ph), `saw ${ph} at ${arena.cols}x${arena.rows}`);
    for (const [name, frame] of all) {
      // The board fits the terminal it was sized for (header and footer take two rows,
      // and wide screens keep a 31 column score panel).
      const side = arena.cols >= 111;
      const m = client.measure(frame, side ? arena.cols - 31 : arena.cols, arena.rows - 2);
      assert.ok(m, `${name} fits ${arena.cols}x${arena.rows}`);
      assert.deepEqual(client.need(frame), m);
      for (const [w, h] of [[80, 24], [120, 36], [m.w, m.h]] as const) {
        for (const ctx of [ctxFor(0), ctxFor(1), ctxFor(null), ctxFor(0, false)]) {
          const c = new Canvas(w, h);
          client.draw(c, frame, ctx);
          assertSane(c);
          client.help(frame, ctx);
          client.status?.(frame, ctx);
          for (const line of client.scoreboard?.(frame, ctx) ?? []) assert.ok(line.text.length <= 40, line.text);
        }
      }
    }
  }
});

test('frames from a hostile host cannot crash or hang the client', () => {
  const client = tanksGame.client();
  const good = frames({ cols: 80, rows: 24 }).get('fly') as TanksView;
  const bad: unknown[] = [
    null, 42, 'x', [], {}, { ...good, W: 1e9 }, { ...good, t: 'zz' }, { ...good, t: '!'.repeat(good.W) }, { ...good, H: -3 },
    { ...good, k: [[0, 1e9, -1e9, 1e9, 1, 0, 1e9, -5, 99, 1e9, 1e9, 1, 1e12, 99, 99, 99, 99], 'x', null, [NaN]] },
    { ...good, pr: [[1e9, 1e9, 99, 1, ...Array(400).fill(1e9)]] }, { ...good, ex: Array(500).fill([5, 5, 1e9, 1e9, 0, 99]) },
    { ...good, dm: [[0, 1e9, -1e9]], m: 'x'.repeat(5000), wl: 1e9, wd: -1e9, cur: 1e9, ph: 'bogus' }, { ...good, ex: [[5, 5, 14, 3, 0, 1]] },
  ];
  const t0 = Date.now();
  for (const f of bad) {
    for (const ctx of [ctxFor(0), ctxFor(null, false)]) {
      const c = new Canvas(80, 24);
      client.draw(c, f, ctx);
      assertSane(c);
      client.measure(f, 80, 22);
      client.need(f);
      client.key({ name: 'space', ch: ' ', ctrl: false, meta: false, shift: false }, f, ctx);
      client.help(f, ctx);
      client.scoreboard?.(f, ctx);
    }
  }
  assert.ok(Date.now() - t0 < 1500, 'no runaway loops');
});

test('keys: aim, power, drive, weapons and fire on your turn; swallowed while you wait', () => {
  const client = tanksGame.client();
  const k = (name: string, shift = false): Key => ({ name, ch: name.length === 1 ? name : '', ctrl: false, meta: false, shift });
  const all = frames({ cols: 80, rows: 24 });
  const mine = all.get('my-turn') as TanksView;
  const ctx = ctxFor(0, true, 1000);
  assert.deepEqual(client.key(k('left'), mine, ctx), { k: 'a', d: 1 });
  assert.deepEqual(client.key(k('right'), mine, ctxFor(0, true, 5000)), { k: 'a', d: -1 });
  assert.deepEqual(client.key(k('left', true), mine, ctx), { k: 'a', d: 10 }, 'Shift = big steps');
  assert.deepEqual(client.key(k('up'), mine, ctxFor(0, true, 9000)), { k: 'p', d: 1 });
  assert.deepEqual(client.key(k('down'), mine, ctxFor(0, true, 12000)), { k: 'p', d: -1 });
  // holding a key speeds it up
  let step = 0;
  for (let i = 0; i < 20; i++) step = (client.key(k('up'), mine, ctxFor(0, true, 20_000 + i * 30)) as { d: number }).d;
  assert.ok(step >= 3, `held: ${step} per press`);
  assert.deepEqual(client.key(k('a'), mine, ctx), { k: 'm', d: -1 });
  assert.deepEqual(client.key(k('d'), mine, ctx), { k: 'm', d: 1 });
  assert.deepEqual(client.key(k('tab'), mine, ctx), { k: 'w', n: 1 });
  assert.deepEqual(client.key(k('tab', true), mine, ctx), { k: 'w', n: -1 });
  assert.deepEqual(client.key(k('3'), mine, ctx), { k: 'w', i: 2 });
  assert.deepEqual(client.key(k('space'), mine, ctx), { k: 'f' });
  assert.match(client.help(mine, ctx), /angle.*power.*drive.*weapon.*fire/);
  // Waiting for someone else: game keys are swallowed (Tab must not open the chat mid-match).
  const waiting = { ...mine, cur: 1 };
  assert.equal(client.key(k('tab'), waiting, ctx), null);
  assert.equal(client.key(k('space'), waiting, ctx), null);
  assert.equal(client.key(k('t'), waiting, ctx), undefined, 'T still opens the chat');
  assert.equal(client.key(k('escape'), mine, ctx), undefined, 'Esc still leaves');
  assert.equal(client.key(k('space'), mine, ctxFor(null)), undefined, 'spectators send nothing');
});
