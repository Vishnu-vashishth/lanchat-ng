import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { PTS, feedback, hardMiss, solvePoints, wordrushGame, type WordRushView } from '../src/games/wordrush.js';
import { ADULT, ANSWERS, HINGLISH, PACKS, VALID } from '../src/games/wordrush-words.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';
import type { Key } from '../src/games/term/keys.js';

// Word Rush: the marks, the dictionary and hard mode, a scripted match, what
// each seat may see, scoring, bots, people arriving and leaving, hostile
// input and frames, the word packs, and drawing every phase.

const SEC = 1000 / 100; // ticks per second

interface Seat {
  slot: number;
  score: number;
  gain: number;
  rows: { w: string; m: string }[];
  solved: boolean;
  failed: boolean;
  playing: boolean;
  out: boolean;
  played: number;
  solves: number;
}
interface G {
  word: string;
  phase: string;
  round: number;
  seats: Seat[];
}

function start(n: number, settings: Settings = {}, seed = 1, bots = 0) {
  const st: Settings = {};
  for (const s of wordrushGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const players: Player[] = Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: i >= n - bots }));
  const feed: string[] = [];
  const logic = wordrushGame.create({ players, settings: st, arena: { cols: 80, rows: 24 }, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, players, feed, g: logic as unknown as G };
}

const view = (logic: GameLogic, slot: number | null) => logic.view(slot) as WordRushView;
const seat = (g: G, slot: number) => g.seats.find((s) => s.slot === slot)!;
const guess = (logic: GameLogic, slot: number, w: string) => logic.input(slot, { a: 'g', w });

/** Tick until `pred` holds (or the match ends). */
function until(logic: GameLogic, pred: () => boolean, maxSecs = 3600): void {
  for (let i = 0; i < maxSecs * SEC && !pred() && !logic.done; i++) logic.tick();
}

/** Start the next round's play with a word of our choosing. */
function playWith(logic: GameLogic, g: G, word: string): void {
  until(logic, () => g.phase === 'count');
  g.word = word;
  until(logic, () => g.phase === 'play');
}

function ctxFor(players: Player[], me: number | null, now = 0, color = true): ViewCtx {
  return { me, players, nick: (s) => players.find((p) => p.slot === s)?.nick ?? `P${s + 1}`, color, now };
}

const key = (name: string, mods: Partial<Key> = {}): Key => ({ name, ch: name.length === 1 ? name : '', ctrl: false, meta: false, shift: false, ...mods });

function assertSane(c: Canvas, label: string): void {
  for (let i = 0; i < c.ch.length; i++) {
    assert.ok(c.fg[i]! >= -1 && c.fg[i]! <= 15 && c.bg[i]! >= -1 && c.bg[i]! <= 15, `${label}: color out of range at ${i}`);
    assert.equal(safeChar(c.ch[i]!), c.ch[i], `${label}: unsafe glyph ${JSON.stringify(c.ch[i])}`);
    assert.notEqual(c.ch[i], '?', `${label}: only glyphs the canvas allows`);
  }
}

test('wordrush: marks for right spot, elsewhere and missing, counting repeated letters', () => {
  const cases: [string, string, string][] = [
    ['crane', 'crane', '22222'],
    ['crane', 'ghost', '00000'],
    ['crane', 'react', '11201'],
    ['paper', 'apple', '11210'],
    // one E in the answer: only the first E of the guess lights up
    ['speed', 'abide', '00101'],
    // the right-spot E uses up the answer's only E, so the earlier ones stay grey
    ['geese', 'those', '00022'],
    // two Es in the answer: two light up, the third stays grey
    ['eerie', 'sheep', '11000'],
    ['eerie', 'there', '10102'],
    // two Ls in the answer, both elsewhere
    ['llama', 'hello', '11000'],
    // three Ss in the guess, one in the answer: only the right-spot one counts
    ['sassy', 'basic', '02200'],
    // ... and when the answer's only S is elsewhere, just the first S lights up
    ['sassy', 'bonus', '10000'],
    // two Ss in the answer, one in its spot: one more S lights up elsewhere
    ['sassy', 'oasis', '12200'],
  ];
  for (const [g, a, m] of cases) assert.equal(feedback(g, a), m, `${g} against ${a}`);
});

test('wordrush: hard mode makes you use what you found, and says how', () => {
  const rows = [{ w: 'crane', m: '20100' }];
  assert.equal(hardMiss('about', rows), '1st letter must be C');
  assert.equal(hardMiss('clout', rows), 'your guess must use A');
  assert.equal(hardMiss('chaos', rows), '');
  assert.equal(hardMiss('cabal', [{ w: 'llama', m: '11000' }]), 'use L 2 times');
  const { logic, g } = start(2, { hard: 'on' }, 3);
  playWith(logic, g, 'chaos');
  guess(logic, 0, 'crane');
  assert.equal(seat(g, 0).rows.length, 1);
  guess(logic, 0, 'about');
  assert.equal(seat(g, 0).rows.length, 1, 'refused, and it costs no guess');
  assert.deepEqual(view(logic, 0).rj, [1, '1st letter must be C']);
  guess(logic, 0, 'chaos');
  assert.ok(seat(g, 0).solved);
  assert.equal(view(logic, 0).hm, 1);
});

test('wordrush: the dictionary turns away non-words in English only, and repeats always', () => {
  const on = start(2, { dict: 'on' }, 4);
  playWith(on.logic, on.g, 'ghost');
  guess(on.logic, 0, 'zzzzz');
  guess(on.logic, 0, 'xqjvk');
  assert.equal(seat(on.g, 0).rows.length, 0, 'not words: refused without costing a guess');
  assert.deepEqual(view(on.logic, 0).rj, [2, 'XQJVK is not in the word list']);
  assert.equal(view(on.logic, 1).rj, undefined, 'only you hear about it');
  guess(on.logic, 0, 'crane');
  guess(on.logic, 0, 'crane');
  assert.equal(seat(on.g, 0).rows.length, 1);
  assert.match(view(on.logic, 0).rj![1], /already tried CRANE/);
  assert.equal(view(on.logic, 0).d, 1);
  for (const [words, dict] of [['english', 'off'], ['hinglish', 'on'], ['adult', 'on']] as const) {
    const x = start(2, { words, dict }, 5);
    playWith(x.logic, x.g, 'ghost');
    guess(x.logic, 0, 'zzzzz');
    assert.deepEqual(seat(x.g, 0).rows, [{ w: 'zzzzz', m: '00000' }], `${words}/${dict}: any five letters`);
    assert.equal(view(x.logic, 0).d, 0);
  }
  // The client checks first, so a non-word shakes at once and never leaves the machine.
  const client = wordrushGame.client();
  const ctx = ctxFor(on.players, 1);
  for (const ch of 'qzxjk') assert.equal(client.key(key(ch), view(on.logic, 1), ctx), null);
  assert.equal(client.key(key('enter'), view(on.logic, 1), ctx), null);
  const c = new Canvas(80, 22);
  client.draw(c, view(on.logic, 1), ctx);
  assert.match(c.lines().join('\n'), /QZXJK is not in the word list/);
  for (let i = 0; i < 5; i++) client.key(key('backspace'), view(on.logic, 1), ctx);
  for (const ch of 'crane') client.key(key(ch), view(on.logic, 1), ctx);
  assert.deepEqual(client.key(key('enter'), view(on.logic, 1), ctx), { a: 'g', w: 'crane' });
});

test('wordrush: an opener locked in during the countdown goes in at GO, for everyone at once', () => {
  const { logic, g } = start(3, {}, 17);
  assert.equal(g.phase, 'count');
  g.word = 'crane';
  guess(logic, 0, 'qzxjk');
  assert.deepEqual(view(logic, 0).rj, [1, 'QZXJK is not in the word list'], 'checked when it is locked in');
  guess(logic, 0, 'crane');
  guess(logic, 0, 'ghost'); // a second one is ignored
  guess(logic, 1, 'slate');
  assert.equal(view(logic, 0).op, 'crane');
  assert.equal(view(logic, 1).op, 'slate');
  for (const s of [2, null]) assert.ok(!/crane|slate/.test(JSON.stringify(view(logic, s))), 'nobody else sees a locked opener');
  assert.ok(g.seats.every((p) => p.rows.length === 0), 'nothing is played before GO');
  assert.equal(logic.addPlayer!({ slot: 3, nick: 'just in time', bot: false }), true);
  guess(logic, 3, 'pride');
  until(logic, () => g.phase === 'play');
  assert.deepEqual(seat(g, 0).rows.map((r) => r.w), ['crane']);
  assert.deepEqual(seat(g, 1).rows.map((r) => r.w), ['slate']);
  assert.deepEqual(seat(g, 3).rows.map((r) => r.w), ['pride'], 'a countdown arrival can lock one in too');
  assert.equal(seat(g, 2).rows.length, 0);
  assert.ok(seat(g, 0).solved, 'a lucky opener cracks it at GO');
  assert.equal(seat(g, 0).score, solvePoints(1, 0, 120 * SEC, true));
  assert.equal(view(logic, 0).op, undefined, 'the lock is gone once it is played');
});

test('wordrush: a scripted match runs every phase to the end and ranks everyone', () => {
  const { logic, g, feed } = start(3, { rounds: 3, time: 90 }, 6);
  assert.equal(view(logic, 0).ph, 'count');
  for (let r = 1; r <= 3; r++) {
    playWith(logic, g, 'ghost');
    assert.equal(view(logic, 0).r, r);
    const before = g.seats.map((s) => s.score);
    guess(logic, 0, 'crane');
    guess(logic, 0, 'ghost'); // 2 guesses, straight away, first
    until(logic, () => false, 30); // 30 s in
    for (const w of ['blimp', 'fudge', 'ghost']) guess(logic, 1, w); // 3 guesses
    for (const w of ['ghoul', 'crane', 'blimp', 'fudge', 'witty', 'jumpy']) guess(logic, 2, w); // never gets it
    assert.ok(view(logic, 0).t <= 2, 'everyone is done: the round wraps up at once');
    until(logic, () => g.phase === 'reveal');
    const gained = g.seats.map((s, i) => s.score - before[i]!);
    assert.deepEqual(gained, [100 + 4 * 25 + 50 + 50, 100 + 3 * 25 + 33, 3 * PTS.green]);
    const v = view(logic, 2);
    assert.equal(v.w, 'ghost', 'the reveal shows the word');
    assert.deepEqual(v.ps.map((p) => p.w), ['crane' + 'ghost', 'blimp' + 'fudge' + 'ghost', 'ghoul' + 'crane' + 'blimp' + 'fudge' + 'witty' + 'jumpy']);
    assert.deepEqual(v.ps.map((p) => p.g), gained);
    assert.equal(v.ps[0]!.tm, 0);
    assert.equal(v.ps[1]!.tm, 30);
    until(logic, () => g.phase !== 'reveal');
  }
  assert.ok(logic.done, 'three rounds and the match is over');
  assert.equal(view(logic, 0).ph, 'over');
  const st = logic.standings();
  assert.deepEqual(st.map((s) => s.slot), [0, 1, 2]);
  assert.equal(st[0]!.score, 3 * 300);
  assert.match(st[0]!.detail ?? '', /^3\/3 words · 2\.0 avg · 3× first$/);
  assert.match(st[2]!.detail ?? '', /^0\/3 words$/);
  const sum = logic.summary!();
  assert.match(sum[0]!, /3 rounds · 6 of 9 grids cracked · 2\.5 guesses on average/);
  assert.ok(sum.some((l) => l === 'fastest fingers: p0 cracked GHOST in 0:00'));
  assert.ok(sum.some((l) => /luckiest guess: p0 got GHOST in two/.test(l)));
  assert.ok(sum.some((l) => /quickest draw: p0 was first to crack it 3 times/.test(l)));
  assert.equal(feed.filter((l) => /^round \d: the word was GHOST — 2 of 3 cracked it$/.test(l)).length, 3);
  assert.ok(feed.includes('p0 cracked it in 2 — first!'));
  assert.equal(JSON.stringify(logic.standings()), JSON.stringify(st), 'standings are stable after the end');
});

test('wordrush: nobody sees anyone else\'s letters, or the word, before the reveal', () => {
  const { logic, g } = start(5, {}, 7);
  until(logic, () => g.phase === 'count');
  g.word = 'quilt';
  const secrets = ['quilt', 'crane', 'fjord', 'blimp', 'sheep', 'witty', 'jumpy', 'vodka'];
  const typed = new Map<number, string[]>([[0, []], [1, []], [2, []], [3, []], [4, []]]);
  const check = (when: string) => {
    for (const s of [null, 0, 1, 2, 3, 4]) {
      const v = view(logic, s);
      const blob = JSON.stringify(v);
      assert.equal(v.w, undefined, `${when}: no word for seat ${s}`);
      const mine = s === null ? [] : typed.get(s)!;
      for (const w of secrets) if (!mine.includes(w)) assert.ok(!blob.includes(w), `${when}: seat ${s} must not see "${w}"`);
      for (const r of v.ps) if (r.s !== s) assert.equal(r.w, undefined, `${when}: seat ${s} gets only squares for seat ${r.s}`);
    }
  };
  check('countdown');
  until(logic, () => g.phase === 'play');
  const play = (s: number, w: string) => {
    guess(logic, s, w);
    typed.get(s)!.push(w);
  };
  play(0, 'crane');
  play(1, 'fjord');
  play(2, 'blimp');
  check('first guesses');
  play(1, 'quilt'); // solved: seat 1 may see its own last row, which is the word
  for (const w of ['sheep', 'witty', 'jumpy', 'vodka', 'crane', 'fjord']) play(3, w); // out of guesses
  assert.ok(seat(g, 3).failed);
  const v1 = view(logic, 1);
  assert.ok(JSON.stringify(v1).includes('quilt') && v1.w === undefined, 'a solver sees the word only as their own last row');
  check('a solve and a fail');
  // Rivals' marks are shared, never their letters.
  assert.equal(view(logic, 0).ps.find((r) => r.s === 3)!.m.length, 30);
  until(logic, () => g.phase === 'reveal');
  for (const s of [null, 0, 2, 4]) {
    const v = view(logic, s);
    assert.equal(v.w, 'quilt', 'the reveal shows everyone the word');
    assert.equal(v.ps.find((r) => r.s === 3)!.w, 'sheepwittyjumpyvodkacranefjord', 'and every grid');
  }
});

test('wordrush: scoring rewards the solve, spare guesses, speed and being first', () => {
  const T = 120 * SEC;
  assert.equal(solvePoints(1, 0, T, true), PTS.solve + 5 * PTS.spare + PTS.speed + PTS.first);
  assert.equal(solvePoints(6, T, T, false), PTS.solve, 'on the last guess at the buzzer: just the solve');
  assert.equal(solvePoints(3, T / 2, T, false), 100 + 75 + 25);
  assert.equal(solvePoints(4, T / 4, T, false), 100 + 50 + 38);
  for (let n = 1; n < 6; n++) assert.ok(solvePoints(n, 50, T, false) > solvePoints(n + 1, 50, T, false), 'fewer guesses, more points');
  assert.ok(solvePoints(6, T, T, false) > 4 * PTS.green, 'any solve beats the best miss');
  // Live: the first solver's bonus, points shown at once, the misses' consolation at the end.
  const { logic, g } = start(4, { time: 120 }, 8);
  playWith(logic, g, 'ghost');
  until(logic, () => false, 12);
  guess(logic, 2, 'ghost');
  assert.equal(seat(g, 2).score, solvePoints(1, 12 * SEC, T, true));
  assert.equal(view(logic, 0).ps.find((r) => r.s === 2)!.g, seat(g, 2).score, 'everyone sees the points land');
  assert.ok(view(logic, 0).ps.find((r) => r.s === 2)!.f & 16, 'and who was first');
  guess(logic, 0, 'ghost');
  assert.equal(seat(g, 0).score, solvePoints(1, 12 * SEC, T, false), 'second: no first bonus');
  guess(logic, 1, 'ghoul'); // G H O pinned
  guess(logic, 1, 'hosts'); // nothing new in its spot
  until(logic, () => g.phase === 'reveal');
  assert.equal(seat(g, 1).score, 3 * PTS.green);
  assert.equal(seat(g, 3).score, 0, 'no guesses, no points');
  // Next round, this round's points start again from zero.
  until(logic, () => g.phase === 'play');
  assert.ok(view(logic, 0).ps.every((r) => r.g === undefined));
});

test('wordrush: bots crack most words within six and finish their matches', () => {
  for (const bots of ['easy', 'normal', 'hard']) {
    let played = 0;
    let solved = 0;
    for (const seed of [1, 2, 3]) {
      const { logic, g } = start(4, { bots, rounds: 5 }, seed, 4);
      until(logic, () => false, 30 * 60);
      assert.ok(logic.done, `${bots}: the match finishes`);
      for (const p of g.seats) {
        played += p.played;
        solved += p.solves;
      }
      assert.equal(logic.standings().length, 4);
    }
    assert.ok(solved / played >= 0.85, `${bots}: ${solved} of ${played} cracked`);
  }
  // Hard mode: every bot guess obeys the rules, so none is ever refused.
  const { logic, g } = start(6, { hard: 'on', words: 'hinglish', bots: 'easy', rounds: 3 }, 9, 6);
  until(logic, () => false, 30 * 60);
  assert.ok(logic.done);
  assert.ok(g.seats.every((p) => (p as unknown as { refused: number }).refused === 0));
});

test('wordrush: a bot match replays exactly from its seed', () => {
  const run = () => {
    const { logic } = start(5, { words: 'hinglish', bots: 'normal', rounds: 3 }, 42, 4);
    until(logic, () => false, 30 * 60);
    return JSON.stringify([logic.view(0), logic.view(null), logic.standings(), logic.summary!()]);
  };
  assert.equal(run(), run());
});

test('wordrush: latecomers play from the next round; leaving down to one ends the match', () => {
  const { logic, g } = start(3, {}, 10);
  // Arriving in the countdown: nobody has guessed yet, so they're dealt in.
  assert.equal(logic.addPlayer!({ slot: 3, nick: 'early', bot: false }), true);
  assert.equal(seat(g, 3).playing, true);
  until(logic, () => g.phase === 'play');
  assert.equal(logic.addPlayer!({ slot: 1, nick: 'dupe', bot: false }), false, 'a seat in use');
  assert.equal(logic.addPlayer!({ slot: 4, nick: 'late', bot: false }), true);
  const lv = view(logic, 4);
  assert.ok(lv.ps.find((r) => r.s === 4)!.f & 8, 'marked as waiting');
  guess(logic, 4, 'crane');
  assert.equal(seat(g, 4).rows.length, 0, 'no guessing until next round');
  const client = wordrushGame.client();
  assert.equal(client.key(key('t'), lv, ctxFor([], 4)), undefined, 'so T opens the chat');
  // Everyone else finishes: the round ends without waiting on the latecomer.
  g.word = 'ghost';
  for (const s of [0, 1, 2, 3]) guess(logic, s, 'ghost');
  until(logic, () => g.phase === 'reveal');
  until(logic, () => g.phase === 'play');
  assert.equal(seat(g, 4).playing, true, 'dealt in next round');
  g.word = 'ghost';
  guess(logic, 4, 'ghost');
  assert.ok(seat(g, 4).solved);
  // Someone leaves mid-round: once everyone left is done, the round wraps up.
  logic.drop(0);
  for (const s of [1, 2]) guess(logic, s, 'ghost');
  assert.notEqual(g.phase, 'reveal');
  logic.drop(3);
  assert.ok(view(logic, 1).t <= 2, 'the last one still guessing left: round over');
  assert.ok(view(logic, 1).ps.find((r) => r.s === 3)!.f & 4);
  guess(logic, 0, 'crane'); // gone: ignored
  assert.equal(seat(g, 0).rows.length, 0);
  // Down to one player: the match ends, with everyone in the standings.
  logic.drop(1);
  assert.ok(!logic.done, 'two still here');
  logic.drop(4);
  assert.ok(logic.done);
  const v = view(logic, 2);
  assert.equal(v.ph, 'over');
  assert.equal(v.x, 1, 'it ended early');
  const st = logic.standings();
  assert.equal(st.length, 5);
  assert.equal(st[0]!.slot, 2, 'the one who stayed ranks first');
  assert.ok(st.slice(1).every((s) => /left/.test(s.detail ?? '')));
  assert.doesNotThrow(() => logic.tick());
  // Gone before the first round was over: no made-up results.
  const short = start(2, {}, 18);
  short.logic.drop(1);
  assert.ok(short.logic.done);
  assert.deepEqual(short.logic.summary!(), ['the match ended before the first round was over']);
  // Never more than twelve.
  const full = start(12, {}, 11);
  assert.equal(full.logic.addPlayer!({ slot: 12, nick: 'thirteenth', bot: false }), false);
  full.logic.drop(5);
  assert.equal(full.logic.addPlayer!({ slot: 12, nick: 'in', bot: false }), true);
});

test('wordrush: nothing stalls: an idle table still plays every round to the end', () => {
  for (const [n, settings] of [[2, {}], [12, { rounds: 10, time: 180 }], [3, { time: 90, words: 'adult' }]] as const) {
    const { logic, g } = start(n, settings, 12);
    until(logic, () => false, 60 * 60);
    assert.ok(logic.done, 'every phase has a clock');
    assert.equal(g.round, (settings as Settings).rounds ?? 5);
  }
});

test('wordrush: hostile or malformed input is ignored', () => {
  const { logic, g } = start(3, {}, 13);
  until(logic, () => g.phase === 'play');
  const snap = () => JSON.stringify([0, 1, 2, null].map((s) => logic.view(s)));
  const before = snap();
  const junk: unknown[] = [
    null, undefined, 42, 'crane', [], [{ a: 'g', w: 'crane' }], {}, { a: 1 }, { a: '__proto__' }, { a: 'constructor' }, { a: 'toString', w: 'crane' },
    { a: 'g' }, { a: 'g', w: 5 }, { a: 'g', w: null }, { a: 'g', w: ['crane'] }, { a: 'g', w: { toString: () => 'crane' } }, { a: 'g', w: 'cran' },
    { a: 'g', w: 'cranes' }, { a: 'g', w: 'cr4ne' }, { a: 'g', w: 'crané' }, { a: 'g', w: '\u001b[2J' }, { a: 'g', w: 'c'.repeat(100000) },
    { a: 'g', w: 'crane'.repeat(4) }, { a: 'g', w: '     ' }, { a: 'g', w: '' }, { a: 'x', w: 'crane' },
  ];
  for (const d of junk) for (const s of [0, 1, 2, 7, -1, 1.5, NaN]) assert.doesNotThrow(() => logic.input(s as number, d));
  assert.equal(snap(), before, 'nothing changed');
  // Outside play, even a good guess does nothing.
  until(logic, () => g.phase === 'reveal');
  const vb = snap();
  guess(logic, 0, 'crane');
  assert.equal(snap(), vb);
});

test('wordrush: a frame from a hostile host never crashes or hangs the client', () => {
  const client = wordrushGame.client();
  const players: Player[] = [{ slot: 0, nick: 'a', bot: false }, { slot: 1, nick: 'b\u001b]0;x', bot: false }];
  const ctx = ctxFor(players, 0);
  const frames: unknown[] = [
    null, 7, 'x', [], { ph: 'nope', ps: [] }, { ph: 'play' }, { ph: 'play', ps: 'x' },
    { ph: 'play', ps: Array.from({ length: 5000 }, (_, i) => ({ s: i, sc: 1e15, f: -1, m: '2'.repeat(1e5), w: 'x'.repeat(1e5), g: 1e9, tm: -5 })), t: 1e12, T: 0, r: -5, R: 1e9, pk: 'zz', d: 'yes', hm: {}, rj: [1e20, 'x'.repeat(1e5)] },
    { ph: 'reveal', ps: [{ s: 0, sc: 0, f: 255, m: '012', w: 'abc' }, { s: 0, m: '22222', w: 'CRANE' }, null, 5], t: 3, T: 4, r: 1, R: 5, w: '\u001b[2J', x: 'y' },
    { ph: 'over', ps: [{ s: 1, sc: 5, f: 4, m: '9'.repeat(30), nk: '\u0007evil' }], w: 'ghost' },
    { ph: 'count', ps: [{ s: 0, sc: 0, f: 0, m: '' }], t: 999, T: 1, r: 1, R: 1 },
  ];
  for (const f of frames) {
    const t0 = Date.now();
    for (const c of [new Canvas(80, 24), new Canvas(120, 36), new Canvas(60, 16), new Canvas(20, 5)]) {
      assert.doesNotThrow(() => {
        client.measure(f, c.w, c.h);
        client.need(f);
        client.draw(c, f, ctx);
        client.help(f, ctx);
        client.status!(f, ctx);
        client.scoreboard!(f, ctx);
        for (const k of ['a', 'enter', 'backspace', 't', 'tab', 'escape']) client.key(key(k), f, ctx);
      });
      for (const ch of c.ch) assert.equal(safeChar(ch), ch);
    }
    assert.ok(Date.now() - t0 < 1000, 'no runaway work');
  }
});

test('wordrush: the keys — letters into your row, Enter to guess, chat and leaving still work', () => {
  const { logic, g, players } = start(2, {}, 14);
  const client = wordrushGame.client();
  const ctx = ctxFor(players, 0);
  const f = () => view(logic, 0);
  // In the countdown you type your opener, and Enter locks it in for GO.
  for (const ch of 'trace') assert.equal(client.key(key(ch), f(), ctx), null, 'letters (T too) go into the grid');
  assert.equal(client.key(key('tab'), f(), ctx), undefined, 'Tab opens the chat');
  assert.equal(client.key(key('escape'), f(), ctx), undefined, 'Esc leaves');
  assert.equal(client.key(key('c', { ctrl: true }), f(), ctx), undefined);
  const lock = client.key(key('enter'), f(), ctx);
  assert.deepEqual(lock, { a: 'g', w: 'trace' }, 'Enter locks the opener in');
  logic.input(0, lock);
  assert.equal(view(logic, 0).op, 'trace');
  assert.equal(client.key(key('enter'), f(), ctx), null, 'one opener only');
  g.word = 'ghost';
  until(logic, () => g.phase === 'play');
  assert.deepEqual(seat(g, 0).rows, [{ w: 'trace', m: '10000' }], 'it is played the moment the round starts');
  assert.match(client.help(f(), ctx), /Enter guess/);
  client.key(key('x'), f(), ctx);
  client.key(key('y'), f(), ctx);
  assert.equal(client.key(key('backspace'), f(), ctx), null);
  assert.equal(client.key(key('enter'), f(), ctx), null, 'one letter is not a guess');
  for (const ch of 'host') client.key(key(ch), f(), ctx);
  client.key(key('z'), f(), ctx); // a sixth letter is dropped
  assert.equal(client.key(key('enter'), f(), ctx), null, 'XHOST is not a word');
  client.key(key('backspace'), f(), ctx);
  client.key(key('backspace'), f(), ctx);
  client.key(key('backspace'), f(), ctx);
  client.key(key('backspace'), f(), ctx);
  client.key(key('backspace'), f(), ctx);
  for (const ch of 'GHOST'.toLowerCase()) client.key(key(ch, { shift: true, ch: ch.toUpperCase() }), f(), ctx);
  const out = client.key(key('enter'), f(), ctx);
  assert.deepEqual(out, { a: 'g', w: 'ghost' });
  logic.input(0, out);
  assert.ok(seat(g, 0).solved);
  assert.equal(client.key(key('t'), f(), ctx), undefined, 'done: T opens the chat again');
  assert.match(client.help(f(), ctx), /cracked it/);
  assert.equal(client.key(key('a'), view(logic, null), ctxFor(players, null)), undefined, 'spectators type nothing into the game');
});

test('wordrush: every word pack is well formed, and 18+ comes only when chosen', () => {
  const five = /^[a-z]{5}$/;
  assert.ok(ANSWERS.length >= 400, `${ANSWERS.length} English answers`);
  assert.ok(VALID.size >= 3000, `${VALID.size} valid guesses`);
  assert.ok(HINGLISH.length >= 80, `${HINGLISH.length} Hinglish answers`);
  assert.ok(ADULT.length >= 45 && ADULT.length <= 70, `${ADULT.length} 18+ answers`);
  for (const [name, list] of [['english', ANSWERS], ['hinglish', HINGLISH], ['adult', ADULT], ['valid', [...VALID]]] as const) {
    for (const w of list) assert.match(w, five, `${name}: "${w}"`);
    assert.equal(new Set(list).size, list.length, `${name}: no repeats`);
  }
  for (const w of ANSWERS) assert.ok(VALID.has(w), `answer "${w}" is a valid guess`);
  const overlap = (a: readonly string[], b: readonly string[]) => a.filter((w) => b.includes(w));
  assert.deepEqual(overlap(ANSWERS, ADULT), [], 'no 18+ word is an English answer');
  assert.deepEqual(overlap(HINGLISH, ADULT), [], 'no 18+ word is a Hinglish answer');
  assert.deepEqual(overlap(ANSWERS, HINGLISH), []);
  assert.equal(PACKS.english.dict, true);
  assert.ok(!PACKS.hinglish.dict && !PACKS.adult.dict, 'free spelling outside English');
  for (const words of ['english', 'hinglish', 'adult'] as const) {
    const { logic, g, feed } = start(2, { words, rounds: 10, time: 90 }, 15);
    const dealt = new Set<string>();
    for (let r = 1; r <= 10 && !logic.done; r++) {
      until(logic, () => g.phase === 'play' && g.round === r);
      dealt.add(g.word);
      until(logic, () => g.round > r);
    }
    assert.equal(dealt.size, 10, `${words}: a fresh word every round`);
    for (const w of dealt) assert.ok(PACKS[words].answers.includes(w), `${words}: "${w}" is from the pack`);
    if (words === 'adult') assert.ok(feed.some((l) => l.includes('18+')), '18+ is announced to the table');
    else assert.ok([...dealt].every((w) => !ADULT.includes(w)) && !feed.some((l) => l.includes('18+')));
  }
});

test('wordrush: every phase draws at 80x24 and 120x36, in safe glyphs and colors only', () => {
  const frames: [string, unknown, number | null, Player[]][] = [];
  const grab = (label: string, logic: GameLogic, players: Player[], seats: (number | null)[]) => {
    for (const s of seats) frames.push([`${label} seat ${s}`, JSON.parse(JSON.stringify(logic.view(s))), s, players]);
  };
  for (const n of [2, 4, 12]) {
    const { logic, g, players } = start(n, { words: n === 12 ? 'adult' : 'english', hard: n === 4 ? 'on' : 'off' }, 16, n - 1);
    if (n === 12) players.forEach((p, i) => (p.nick = `player-number-${i}-with-a-long-name`));
    grab(`${n} count`, logic, players, [0, null]);
    until(logic, () => g.phase === 'play');
    g.word = 'ghost';
    guess(logic, 0, 'crane');
    until(logic, () => false, 25);
    grab(`${n} play`, logic, players, [0, 1, null]);
    if (logic.addPlayer!({ slot: n, nick: 'late', bot: false })) grab(`${n} latecomer`, logic, [...players, { slot: n, nick: 'late', bot: false }], [n]);
    for (const w of ['blimp', 'fudge', 'witty', 'jumpy', 'vodka']) guess(logic, 0, w);
    grab(`${n} out of guesses`, logic, players, [0]);
    until(logic, () => g.phase === 'reveal');
    grab(`${n} reveal`, logic, players, [0, 1, null]);
    until(logic, () => g.phase === 'play');
    guess(logic, 0, g.word);
    grab(`${n} solved`, logic, players, [0]);
    for (let s = 1; s < n + 1 && !logic.done; s++) logic.drop(s);
    grab(`${n} over`, logic, players, [0, null]);
  }
  const phases = new Set(frames.map(([, f]) => (f as WordRushView).ph));
  for (const ph of ['count', 'play', 'reveal', 'over']) assert.ok(phases.has(ph as WordRushView['ph']), `drew ${ph}`);
  for (const [label, f, me, players] of frames) {
    for (const [cols, rows] of [[80, 24], [120, 36]] as const) {
      // The chat screen gives the board two rows less, and a 31-column score panel on wide screens.
      const side = cols >= 110;
      for (const color of [true, false]) {
        const client = wordrushGame.client();
        const ctx = ctxFor(players, me, 123456, color);
        const m = client.measure(f, side ? cols - 31 : cols, rows - 2);
        assert.ok(m && m.w <= cols && m.h <= rows - 2, `${label} fits ${cols}x${rows}`);
        const board = new Canvas(m.w, m.h);
        assert.doesNotThrow(() => client.draw(board, f, ctx), label);
        assertSane(board, `${label} ${cols}x${rows}`);
        const full = new Canvas(cols, rows);
        assert.doesNotThrow(() => client.draw(full, f, ctx), label);
        assertSane(full, `${label} ${cols}x${rows} full`);
        const text = board.lines().join('\n');
        const v = f as WordRushView;
        if (/ play seat 0|out of guesses/.test(label)) assert.match(text, /c\W+r\W+a\W+n\W+e/i, `${label}: your letters are on your grid`);
        if (v.ph === 'reveal') assert.match(text, /cracked|nobody/i, `${label}: the reveal says what happened`);
        assert.ok(client.help(f, ctx).length > 0 && client.status!(f, ctx).length > 0);
        // The side panel has 27 cells, three of them for the seat swatch.
        for (const line of client.scoreboard!(f, ctx)) assert.ok(line.text.length <= (line.slot === undefined ? 27 : 24), `side panel line: ${line.text}`);
      }
      const need = wordrushGame.client().need(f);
      assert.ok(need.w <= 80 && need.h <= 22, `${label}: 80x24 is enough (needs ${need.w}x${need.h})`);
      assert.ok(wordrushGame.client().measure(f, need.w, need.h), `${label}: fits what need() asks for`);
    }
  }
});
