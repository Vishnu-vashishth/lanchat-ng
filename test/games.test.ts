import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, clean, safeChar } from '../src/games/term/canvas.js';
import { TermRenderer } from '../src/games/term/renderer.js';
import { isGameMsg, readTable } from '../src/games/proto.js';
import { makeRng } from '../src/games/rng.js';
import { GAMES, findGame, gameById } from '../src/games/registry.js';
import { ADULT_EASY, ADULT_HARD, ADULT_MEDIUM, DESI_EASY, DESI_HARD, DESI_MEDIUM, EASY, HARD, MEDIUM, SPELLINGS, accepts, isClose, words } from '../src/games/words.js';
import type { GameDef, GameLogic, Player, Settings } from '../src/games/types.js';

// Rules and safety checks for the arcade, below the network layer.

function start(id: string, players: Player[], settings: Settings = {}, seed = 1): { logic: GameLogic; feed: string[] } {
  const def = gameById(id) as GameDef;
  const st: Settings = {};
  for (const s of def.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const feed: string[] = [];
  const logic = def.create({ players, settings: st, arena: { cols: 120, rows: 36 }, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, feed };
}

const humans = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: false }));
const bots = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `b${i}`, bot: true }));
// Reach into a game's private state to set up exact positions.
const inner = <T>(x: unknown) => x as T;

test('drawing never lets peer text break the grid or inject escapes', () => {
  assert.equal(safeChar('\x1b'), '?');
  assert.equal(safeChar('\x07'), '?');
  assert.equal(safeChar('字'), '?'); // wide CJK would shift every later cell
  assert.equal(safeChar('😀'), '?');
  assert.equal(safeChar('é'), 'é');
  assert.equal(safeChar('♥'), '♥');
  assert.equal(clean('evil\x1b]0;pwned\x07nick'), 'evil?]0;pwned?nick');
  const c = new Canvas(10, 1);
  c.text(0, 0, 'a\x1b[2Jb');
  assert.equal(c.row(0), 'a?[2Jb    ');
});

test('renderer repaints only cells that changed', () => {
  let out = '';
  const r = new TermRenderer({ write: (s: string) => (out += s) }, true);
  r.enter();
  const c = new Canvas(20, 5);
  c.text(0, 0, 'hello');
  r.flush(c);
  out = '';
  r.flush(c);
  assert.equal(out, '', 'identical frame writes nothing');
  c.text(0, 2, 'X');
  r.flush(c);
  assert.match(out, /\x1b\[3;1H/);
  assert.ok(out.includes('X') && !out.includes('hello'));
});

test('game messages are validated before use', () => {
  assert.equal(isGameMsg({ t: 'game', room: 'lobby', gid: 'abc123', op: 'join' }), true);
  assert.equal(isGameMsg({ t: 'game', room: 'lobby', gid: 'ZZZ', op: 'join' }), false);
  assert.equal(isGameMsg({ t: 'game', room: 'lobby', gid: 'abc', op: 'hack' }), false);
  assert.equal(isGameMsg({ t: 'game', room: '', gid: 'abc', op: 'ad' }), false);
  const t = readTable({ kind: 'snake', phase: 'lobby', members: [{ slot: 999, nick: 'x'.repeat(500) }], you: -5, settings: { a: { evil: 1 }, b: 2 } });
  assert.ok(t);
  assert.equal(t.members[0]!.slot, 63);
  assert.equal(t.members[0]!.nick.length, 32);
  assert.equal(t.you, 0);
  assert.deepEqual(t.settings, { b: 2 });
  assert.equal(readTable({ kind: 'snake', phase: 'bogus' }), null);
});

test('every game has a playable definition and is findable by name', () => {
  assert.deepEqual(GAMES.map((g) => g.id), ['snake', 'blast', 'paddle', 'blocks', 'sprint', 'tanks', 'doodle', 'chain', 'imposter', 'wordrush', 'lexicon']);
  for (const g of GAMES) {
    assert.ok(g.min >= 1 && g.max >= g.min, g.id);
    assert.equal(findGame(g.id), g);
    assert.equal(findGame(g.title.toLowerCase()), g);
  }
  assert.equal(findGame('snak')?.id, 'snake');
  assert.equal(findGame('cards'), undefined);
});

test('every game plays a full bot match to the end and ranks everyone', () => {
  for (const g of GAMES) {
    const n = Math.min(g.max, 4);
    const { logic } = start(g.id, g.bots ? bots(n) : humans(n), {}, 7);
    let ticks = 0;
    const limit = (30 * 60 * 1000) / logic.tickMs;
    while (!logic.done && ticks < limit) {
      logic.tick();
      ticks++;
    }
    assert.ok(logic.done, `${g.id} should finish`);
    const s = logic.standings();
    assert.equal(s.length, n, g.id);
    for (const slot of [0, 1]) JSON.stringify(logic.view(slot));
  }
});

test('snake: a longer snake wins a head-on, equal lengths both die', () => {
  for (const [lenA, lenB, aLives, bLives] of [[6, 4, true, false], [4, 4, false, false]] as const) {
    const { logic } = start('snake', humans(2), { map: 'open' });
    type S = { body: number[]; dir: number; alive: boolean; queue: number[] };
    const g = inner<{ snakes: S[]; W: number; phase: string; t: number; items: Map<number, unknown> }>(logic);
    g.phase = 'play';
    g.items.clear();
    const y = 5;
    const at = (x: number) => y * g.W + x;
    // A heads right from x=10, B heads left from x=12: both reach x=11 together.
    g.snakes[0]!.body = Array.from({ length: lenA }, (_, k) => at(10 - k));
    g.snakes[0]!.dir = 1;
    g.snakes[1]!.body = Array.from({ length: lenB }, (_, k) => at(12 + k));
    g.snakes[1]!.dir = 3;
    g.t = 1; // next tick is a move tick
    logic.tick();
    assert.equal(g.snakes[0]!.alive, aLives, `A (${lenA}) vs B (${lenB})`);
    assert.equal(g.snakes[1]!.alive, bLives);
  }
});

test('snake: turning back on yourself is ignored, turns are buffered', () => {
  const { logic } = start('snake', humans(1), { map: 'open' });
  const g = inner<{ snakes: { dir: number; queue: number[] }[] }>(logic);
  const s = g.snakes[0]!;
  logic.input(0, { d: (s.dir + 1) % 4 });
  logic.input(0, { d: s.dir });
  assert.equal(s.queue.length, 2);
  logic.input(0, { d: 'nope' });
  logic.input(0, { d: 9 });
  assert.equal(s.queue.length, 2);
});

test('blast: bombs set each other off, crates break, a shield saves you once', () => {
  const { logic } = start('blast', humans(2));
  type P = { x: number; y: number; alive: boolean; shield: boolean; invuln: number };
  const g = inner<{
    players: P[];
    bombs: { x: number; y: number; fuse: number; owner: number; power: number }[];
    grid: Uint8Array;
    W: number;
    phase: string;
  }>(logic);
  g.phase = 'play';
  const W = g.W;
  for (let i = 0; i < g.grid.length; i++) if (g.grid[i] === 2) g.grid[i] = 0; // clear crates, keep walls
  g.grid[3 * W + 5] = 2; // one crate at (5,3)
  // A goes off now; B sits in A's blast, C in B's: one chain. C's arm hits the crate.
  g.bombs = [
    { x: 1, y: 1, fuse: 1, owner: 0, power: 2 },
    { x: 3, y: 1, fuse: 40, owner: 1, power: 2 },
    { x: 5, y: 1, fuse: 40, owner: 1, power: 2 },
  ];
  Object.assign(g.players[0]!, { x: 7, y: 9, alive: true, shield: false });
  Object.assign(g.players[1]!, { x: 5, y: 2, alive: true, shield: true, invuln: 0 });
  logic.tick();
  assert.equal(g.bombs.length, 0, 'all three bombs chained');
  assert.equal(g.grid[3 * W + 5], 0, 'crate destroyed');
  assert.equal(g.players[1]!.alive, true, 'shield absorbed the blast');
  assert.equal(g.players[1]!.shield, false);
});

test('doodle: 18+ words appear only when the host turns them on', () => {
  const adult = new Set([...words(ADULT_EASY), ...words(ADULT_MEDIUM), ...words(ADULT_HARD)]);
  const picks = (setting: string) => {
    const { logic, feed } = start('doodle', humans(3), { adult: setting }, 9);
    const g = inner<{ pickWords(): string[] }>(logic);
    const turns = Array.from({ length: 60 }, () => g.pickWords());
    return { turns, feed, tagged: (logic.view(0) as { a?: number }).a === 1 };
  };
  const off = picks('off');
  assert.ok(off.turns.flat().every((w) => !adult.has(w)), 'off: never an 18+ word');
  assert.ok(!off.tagged && !off.feed.some((l) => l.includes('18+')), 'off: no 18+ tag or notice');
  const mix = picks('mix');
  for (const t of mix.turns) assert.equal(t.filter((w) => adult.has(w)).length, 1, 'mixed in: exactly one of the three choices');
  assert.ok(mix.tagged && mix.feed.some((l) => l.includes('18+')), 'mixed in: tagged and announced to the table');
  const only = picks('only');
  assert.ok(only.turns.flat().every((w) => adult.has(w)), 'only 18+: nothing else');
  // Every word must be letters and spaces, or hints and guess matching break.
  const lists = [EASY, MEDIUM, HARD, DESI_EASY, DESI_MEDIUM, DESI_HARD, ADULT_EASY, ADULT_MEDIUM, ADULT_HARD];
  for (const list of lists) for (const w of words(list)) assert.match(w, /^[a-z]+( [a-z]+)*$/, w);
  // Every extra spelling belongs to a real word (catches typos in the table).
  const every = new Set(lists.flatMap((l) => words(l)));
  for (const w of Object.keys(SPELLINGS)) assert.ok(every.has(w), `spelling for unknown word "${w}"`);
});

test('doodle: Desi theme, an own-words round, and a reroll once a turn', () => {
  const desi = new Set([DESI_EASY, DESI_MEDIUM, DESI_HARD].flatMap((l) => words(l)));
  const { logic: dl } = start('doodle', humans(3), { theme: 'desi' }, 4);
  const pick = inner<{ pickWords(): string[] }>(dl);
  for (let i = 0; i < 30; i++) assert.ok(pick.pickWords().every((w) => desi.has(w)), 'Desi theme: only Desi words');

  type V = { ph: string; mw?: string[]; ow?: number; o: string[]; oi?: number; rr?: number; dr: number };
  const { logic } = start('doodle', humans(3), { own: 'on' }, 4);
  const g = inner<{ own: { word: string; by: number }[] }>(logic);
  assert.equal((logic.view(0) as V).ph, 'own', 'the match opens with the own-words round');
  logic.input(0, { a: 'own', t: 'Sharma ji, office canteen, x9, a' }); // two good, two refused
  logic.input(1, { a: 'own', t: 'pappu bhai' });
  logic.input(2, { a: 'own', t: 'chai break' });
  assert.deepEqual((logic.view(0) as V).mw, ['sharma ji', 'office canteen']);
  assert.equal((logic.view(0) as V).ow, 4);
  assert.ok(!JSON.stringify(logic.view(2)).includes('pappu'), "nobody sees anyone else's words");
  logic.input(0, { a: 'own', t: 'alpha, beta, gamma, delta' });
  assert.equal((logic.view(0) as V).mw!.length, 5, 'at most five each');
  for (const s of [0, 1, 2]) logic.input(s, { a: 'ready' });
  logic.tick();
  const drawer = (logic.view(0) as V).dr;
  const v = logic.view(drawer) as V;
  assert.equal(v.ph, 'choose', 'everyone done: the first turn starts');
  assert.ok(v.oi !== undefined && v.oi >= 0, 'one choice is a player word');
  const written = g.own.find((x) => x.word === v.o[v.oi!]);
  assert.ok(written && written.by !== drawer, "and it is someone else's");
  logic.input(drawer, { a: 'reroll' });
  const v2 = logic.view(drawer) as V;
  assert.equal(v2.rr, 0, 'the reroll is used up');
  assert.ok(v2.o.every((w) => !v.o.includes(w)), 'three new words');
  logic.input(drawer, { a: 'reroll' });
  assert.deepEqual((logic.view(drawer) as V).o, v2.o, 'only once a turn');
  const before = g.own.length;
  logic.input(drawer, { a: 'pick', i: v2.oi });
  assert.equal(g.own.length, before - 1, 'a player word is drawn only once');
});

test('doodle: guesses forgive plurals, spacing and common spellings', () => {
  const yes: [string, string][] = [
    ['boobs', 'boob'], ['condom', 'Condoms!'], ['ice cream', 'icecream'], ['sixty nine', '69'], ['gaand', 'gand'],
    ['suhagraat', 'suhaag raat'], ['gaand phati', 'gand phat gayi'], ['love bite', 'hickey'], ['cat', 'is it a cat?'],
  ];
  for (const [word, guess] of yes) assert.ok(accepts(word, guess), `"${guess}" should count for "${word}"`);
  const no: [string, string][] = [['ass', 'as'], ['penis', 'peanuts'], ['cat', 'catapult'], ['lund', 'lauda']];
  for (const [word, guess] of no) assert.ok(!accepts(word, guess), `"${guess}" should not count for "${word}"`);
  assert.ok(isClose('vagina', 'vigina') && isClose('chumma', 'chumna') && !isClose('dick', 'duck duck'));
});

test('blast: starting corners are dealt every round, not by seat', () => {
  type G = { players: { x: number; y: number }[]; W: number; H: number; newRound(): void };
  // Three players: every seat gets every corner over time, so nobody is always
  // the one starting between both rivals.
  const g3 = inner<G>(start('blast', humans(3), {}, 5).logic);
  const seen = [new Set<string>(), new Set<string>(), new Set<string>()];
  for (let r = 0; r < 60; r++) {
    g3.newRound();
    g3.players.forEach((p, k) => seen[k]!.add(`${p.x},${p.y}`));
  }
  for (const s of seen) assert.equal(s.size, 4, 'each seat starts in all four corners');
  // Two players always start in opposite corners.
  const g2 = inner<G>(start('blast', humans(2), {}, 5).logic);
  for (let r = 0; r < 20; r++) {
    g2.newRound();
    const [a, b] = g2.players;
    assert.equal(a!.x + b!.x, g2.W - 1);
    assert.equal(a!.y + b!.y, g2.H - 1);
  }
});

test('paddle: a ball past an open goal costs a life; a paddle sends it back', () => {
  const { logic } = start('paddle', humans(2));
  type Side = { pos: number; target: number; len: number; lives: number; alive: boolean };
  type Ball = { x: number; y: number; vx: number; vy: number; speed: number; last: number; wait: number };
  const g = inner<{ sides: Side[]; balls: Ball[]; phase: string; U: number }>(logic);
  g.phase = 'play';
  const L = g.sides[0]!;
  const lives = L.lives;
  // aimed well away from the left paddle
  L.pos = L.target = 4;
  g.balls = [{ x: 3, y: g.U - 8, vx: -0.8, vy: 0, speed: 0.8, last: -1, wait: 0 }];
  for (let i = 0; i < 10; i++) logic.tick();
  assert.equal(L.lives, lives - 1);
  // straight at the paddle
  L.pos = L.target = 10;
  g.balls = [{ x: 4, y: 10 + L.len / 2, vx: -0.8, vy: 0, speed: 0.8, last: -1, wait: 0 }];
  for (let i = 0; i < 4; i++) logic.tick();
  assert.equal(L.lives, lives - 1, 'no further life lost');
  assert.ok(g.balls[0]!.vx > 0, 'ball bounced back');
});

test('paddle: a tap nudges smoothly, holding glides at full speed, letting go brakes', () => {
  assert.equal(gameById('paddle')!.settings.find((s) => s.key === 'pace')!.choices[0]!.v, 'fast', 'fast is the default pace');
  const { logic } = start('paddle', humans(2));
  type Side = { pos: number; vel: number };
  const g = inner<{ sides: Side[]; balls: unknown[]; phase: string }>(logic);
  g.phase = 'play';
  g.balls = [];
  const L = g.sides[0]!;
  // Press `presses` times, one per tick (a held key's auto-repeat), then let go.
  const run = (dir: number, presses: number, ticks: number): number[] => {
    const at = [L.pos];
    for (let i = 0; i < ticks; i++) {
      if (i < presses) logic.input(0, { m: dir });
      logic.tick();
      at.push(L.pos);
    }
    return at;
  };
  const steps = (at: number[]) => at.slice(1).map((p, i) => p - at[i]!);

  L.pos = 6;
  const tap = run(1, 1, 10);
  const moved = tap.at(-1)! - tap[0]!;
  assert.ok(moved > 1 && moved < 3.5, `a tap moves about a row (moved ${moved.toFixed(2)} units)`);
  assert.ok(steps(tap).every((d) => d >= 0 && d < 1), 'in small steps, no jump');
  assert.equal(L.vel, 0, 'then rests');

  L.pos = 6;
  const hold = run(1, 10, 18);
  const d = steps(hold);
  assert.ok(Math.max(...d) > 1.85, 'holding reaches full speed');
  assert.ok(d.slice(0, 10).every((x, i) => i === 0 || x >= d[i - 1]! - 1e-9), 'and never stutters while held');
  const after = hold.at(-1)! - hold[10]!;
  assert.ok(after < 4, `stops soon after the key is let go (coasted ${after.toFixed(2)} units)`);
  assert.equal(L.vel, 0);

  run(1, 4, 4);
  run(-1, 1, 1);
  assert.ok(L.vel < 0, 'the other key turns it around at once');
});

test('paddle: swinging the paddle as you hit curves the return; edge hits are faster', () => {
  const { logic } = start('paddle', humans(2));
  type Side = { vel: number };
  type Ball = { x: number; y: number; vx: number; vy: number; speed: number; last: number; wait: number };
  const g = inner<{ sides: Side[]; hit(b: Ball, sd: Side, offset: number): void }>(logic);
  const L = g.sides[0]!;
  const ball = (): Ball => ({ x: 2, y: 20, vx: -1, vy: 0, speed: 1, last: -1, wait: 0 });
  const hitWith = (vel: number, offset = 0) => {
    const b = ball();
    L.vel = vel;
    g.hit(b, L, offset);
    return b;
  };
  const still = hitWith(0);
  assert.ok(Math.abs(still.vy) < 1e-9 && still.vx > 0, 'a still paddle sends a center hit straight back');
  assert.ok(hitWith(1.9).vy > 0.3 && hitWith(-1.9).vy < -0.3, 'moving down curves it down, moving up curves it up');
  assert.ok(hitWith(0, 1).speed > still.speed, 'an edge hit comes off faster');
});

test('doodle: only the artist sees the word; guesses score; near-misses stay private', () => {
  const { logic } = start('doodle', humans(3), { hints: 'off' });
  const v0 = logic.view(0) as { dr: number; o: string[] };
  const artist = v0.dr;
  const [g1, g2] = [0, 1, 2].filter((s) => s !== artist) as [number, number];
  const choices = (logic.view(artist) as { o: string[] }).o;
  assert.equal(choices.length, 3);
  assert.deepEqual((logic.view(g1) as { o: string[] }).o, [], 'guessers do not see the choices');
  logic.input(g1, { a: 'pick', i: 0 }); // not the artist: ignored
  logic.input(artist, { a: 'pick', i: 0 });
  const word = (logic.view(artist) as { w: string }).w;
  assert.equal(word, choices[0]);
  const gv = logic.view(g1) as { w: string; h: string };
  assert.equal(gv.w, '', 'guessers never receive the word');
  assert.match(gv.h, /^[_ ]+$/, 'hint shows only blanks');
  assert.equal(gv.h.length, word.length);
  if (word.length >= 4) {
    logic.input(g1, { a: 'guess', t: word.slice(0, -1) });
    const mine = (logic.view(g1) as { log: [number, string, number][] }).log.filter((e) => e[2] === 2);
    const theirs = (logic.view(g2) as { log: [number, string, number][] }).log.filter((e) => e[2] === 2);
    assert.equal(mine.length, 1, 'the guesser hears it was close');
    assert.equal(theirs.length, 0, 'nobody else does');
  }
  logic.input(g2, { a: 'guess', t: word.toUpperCase() });
  const after = logic.view(g2) as { w: string; sc: number[][] };
  assert.equal(after.w, word, 'a solver may now see the word');
  assert.ok((after.sc.find((r) => r[0] === g2)?.[1] ?? 0) > 0);
  assert.ok((after.sc.find((r) => r[0] === artist)?.[1] ?? 0) > 0, 'the artist scores too');
  // a solver's chat is hidden from people still guessing
  logic.input(g2, { a: 'guess', t: `it is ${word}` });
  const stillGuessing = logic.view(g1) as { log: [number, string, number][] };
  assert.ok(!stillGuessing.log.some((e) => e[1].includes(word)), 'no leaks to people still guessing');
});
