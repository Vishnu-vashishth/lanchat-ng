import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import {
  ERR_RUN,
  KEY_BACK,
  KEY_WORD,
  MAX_WPM,
  PENALTY_MS,
  accuracyOf,
  correctOf,
  lockOf,
  newTypist,
  progressOf,
  raceLimit,
  sprintGame,
  typeKey,
  wpmOf,
  wrapText,
  wrongOf,
  type SprintView,
  type Typist,
} from '../src/games/sprint.js';
import { PACKS, packOf } from '../src/games/sprint-texts.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';
import type { Key } from '../src/games/term/keys.js';

// Type Sprint: the typing rules, the race on the host, bots, people coming
// and going, hostile input, the passage packs and every screen.

const SEC = 20; // ticks per second

interface Racer {
  seat: { slot: number };
  t: Typist;
  fin: number;
  adj: number;
  recv: number;
  queue: string[];
  left: boolean;
}
interface G {
  phase: string;
  race: number;
  text: string;
  raceT: number;
  limitT: number;
  phaseT: number;
  racers: Racer[];
}

function start(players: Player[], settings: Settings = {}, seed = 1) {
  const st: Settings = {};
  for (const s of sprintGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const feed: string[] = [];
  const logic = sprintGame.create({ players, settings: st, arena: { cols: 120, rows: 36 }, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, feed, g: logic as unknown as G };
}

const humans = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: false }));
const bots = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ slot: i, nick: `b${i}`, bot: true }));
const view = (logic: GameLogic, slot: number | null) => logic.view(slot) as SprintView;
const racer = (g: G, slot: number) => g.racers.find((r) => r.seat.slot === slot)!;

/** Tick until `pred` holds (or the match ends). */
function until(logic: GameLogic, pred: () => boolean, maxSecs = 900): void {
  for (let i = 0; i < maxSecs * SEC && !pred() && !logic.done; i++) logic.tick();
}

/** Raw key messages for a seat, numbered the way a client numbers them. */
function sender(logic: GameLogic, slot: number) {
  let seq = 0;
  let race = -1;
  return (keys: string): void => {
    const r = view(logic, slot).r;
    if (r !== race) {
      race = r;
      seq = 0;
    }
    for (const c of keys) logic.input(slot, { k: 'ty', r, s: seq++, c });
  };
}

/**
 * Race: every human with a plan presses the next right key every `ticks`
 * ticks (stopping after `upTo` characters, if set). Runs until the race ends.
 */
function race(logic: GameLogic, plans: Record<number, { ticks: number; upTo?: number }>): void {
  const g = logic as unknown as G;
  until(logic, () => g.phase === 'race');
  const send = new Map(Object.keys(plans).map((s) => [Number(s), sender(logic, Number(s))]));
  const r0 = g.race;
  for (let i = 0; g.phase === 'race' && g.race === r0 && !logic.done && i < 300 * SEC; i++) {
    for (const [slot, plan] of Object.entries(plans)) {
      const me = racer(g, Number(slot));
      if (!me || me.fin || me.left || g.raceT % plan.ticks !== 0) continue;
      const at = me.t.buf.length;
      if (plan.upTo !== undefined && at >= plan.upTo) continue;
      send.get(Number(slot))!(at > me.t.good ? KEY_BACK : g.text[at]!);
    }
    logic.tick();
  }
}

const KEY = (c: string): Key => {
  if (c === '\n') return { name: 'enter', ch: '', ctrl: false, meta: false, shift: false };
  if (c === KEY_BACK) return { name: 'backspace', ch: '', ctrl: false, meta: false, shift: false };
  if (c === KEY_WORD) return { name: 'w', ch: '', ctrl: true, meta: false, shift: false };
  if (c === ' ') return { name: 'space', ch: ' ', ctrl: false, meta: false, shift: false };
  if (c === '\t') return { name: 'tab', ch: '', ctrl: false, meta: false, shift: false };
  if (c === '\x1b') return { name: 'escape', ch: '', ctrl: false, meta: false, shift: false };
  return { name: /[a-z0-9]/i.test(c) ? c.toLowerCase() : c, ch: c, ctrl: false, meta: false, shift: c !== c.toLowerCase() };
};

/** A player at a keyboard: the real client, its local echo, and the host it talks to. */
class Seat {
  readonly client = sprintGame.client();
  now = 5_000_000;
  constructor(
    readonly logic: GameLogic,
    readonly slot: number | null,
    readonly players: Player[],
  ) {}
  ctx(color = true): ViewCtx {
    return { me: this.slot, players: this.players, nick: (s) => this.players.find((p) => p.slot === s)?.nick ?? `P${s + 1}`, color, now: this.now };
  }
  frame(): unknown {
    return JSON.parse(JSON.stringify(this.logic.view(this.slot)));
  }
  /** Draw the current frame (how a client keeps up with the host). */
  look(): Canvas {
    const c = new Canvas(80, 22);
    this.client.draw(c, this.frame(), this.ctx());
    return c;
  }
  press(c: string, gapMs = 150): unknown {
    this.now += gapMs;
    const out = this.client.key(KEY(c), this.frame(), this.ctx());
    if (out && typeof out === 'object' && this.slot !== null) this.logic.input(this.slot, out);
    return out;
  }
  get local(): Typist {
    return (this.client as unknown as { typist: Typist }).typist;
  }
}

const snap = (t: Typist) => ({ buf: t.buf, good: t.good, match: t.match, keys: t.keys, hits: t.hits, bs: t.bs, done: t.done });

// ---- the typing rules ----

test('must fix: a wrong key blocks the car until it is backspaced away', () => {
  const text = 'the cat sat';
  const t = newTypist();
  for (const c of 'tha') typeKey(t, text, true, c);
  assert.deepEqual([t.buf, t.good, progressOf(t, true), wrongOf(t, true)], ['tha', 2, 2, 1], 'the mistake sits in red; the car stays at 2');
  // typing on past it: the red run grows a little, then keys stop registering
  for (const c of 'e cat sat') typeKey(t, text, true, c);
  assert.equal(t.buf.length, 2 + ERR_RUN);
  assert.equal(t.good, 2, 'no progress past a mistake');
  assert.deepEqual([t.keys, t.hits], [12, 2], 'every key counts toward accuracy, only two were right');
  // a matching letter inside the red run still isn't progress
  assert.equal(progressOf(t, true), 2);
  // backspace to the mistake and fix it
  while (t.buf.length > 2) assert.ok(typeKey(t, text, true, KEY_BACK));
  for (const c of 'e cat sat') typeKey(t, text, true, c);
  assert.ok(t.done && t.good === text.length && wrongOf(t, true) === 0);
  assert.equal(typeKey(t, text, true, 'x'), false, 'nothing registers after the finish');
  assert.equal(t.bs, ERR_RUN);
});

test('must fix: backspace stops at the last finished word; Ctrl+W clears back to it', () => {
  const text = 'the cat sat';
  const t = newTypist();
  for (const c of 'the ca') typeKey(t, text, true, c);
  assert.equal(lockOf(t, text, true), 4);
  for (let i = 0; i < 5; i++) typeKey(t, text, true, KEY_BACK);
  assert.equal(t.buf, 'the ', 'finished words are locked in');
  assert.equal(typeKey(t, text, true, KEY_BACK), false, 'a backspace that does nothing reports no change');
  for (const c of 'cxq') typeKey(t, text, true, c);
  assert.ok(typeKey(t, text, true, KEY_WORD));
  assert.deepEqual([t.buf, t.good], ['the ', 4], 'Ctrl+W deletes the whole current word, mistakes and all');
});

test('allowed: mistakes stay, Space skips the rest of a word, extra letters wait', () => {
  const text = 'the cat sat down';
  const t = newTypist();
  for (const c of 'thx') typeKey(t, text, false, c);
  assert.deepEqual([t.buf, progressOf(t, false), correctOf(t, false), wrongOf(t, false)], ['thx', 3, 2, 1], 'the cursor moves on past a wrong key');
  typeKey(t, text, false, ' ');
  typeKey(t, text, false, 'c');
  typeKey(t, text, false, ' '); // mid-word: skips "at"
  assert.equal(t.buf.length, 8, 'now at the start of "sat"');
  assert.equal(wrongOf(t, false), 3, 'x plus the two skipped letters');
  assert.equal(typeKey(t, text, false, KEY_BACK), false, 'no going back into finished words');
  for (const c of 'sat') typeKey(t, text, false, c);
  const keys = t.keys;
  typeKey(t, text, false, 'x'); // one letter too many at the end of "sat"
  assert.deepEqual([t.buf.length, t.keys], [11, keys + 1], 'an extra letter counts as a wrong key; the cursor waits at the gap');
  for (const c of ' down') typeKey(t, text, false, c);
  assert.ok(t.done, 'reaching the end finishes the race, mistakes and all');
  assert.equal(wrongOf(t, false), 3);
  assert.equal(correctOf(t, false), text.length - 3);
});

test('code: Enter ends a line and the next line indents itself', () => {
  const text = 'if x:\n    y = 1\nz()';
  for (const mf of [true, false]) {
    const t = newTypist();
    for (const c of 'if x:\n') typeKey(t, text, mf, c);
    assert.equal(t.buf, 'if x:\n    ', 'the four spaces type themselves');
    assert.equal(t.keys, 6, 'and are not keystrokes');
    for (const c of 'y = 1\nz()') typeKey(t, text, mf, c);
    assert.ok(t.done && t.hits === t.keys);
  }
});

test('speed and accuracy: 5 characters a word, keys right over keys typed', () => {
  assert.equal(wpmOf(250, 60_000), 50);
  assert.equal(wpmOf(100, 30_000), 40);
  assert.equal(wpmOf(100, 999), 0, 'no speed in the first second');
  assert.equal(accuracyOf(newTypist()), 1);
  const t = newTypist();
  for (const c of 'thq') typeKey(t, 'the', true, c);
  typeKey(t, 'the', true, KEY_BACK);
  typeKey(t, 'the', true, 'e');
  assert.equal(accuracyOf(t), 3 / 4, 'backspaces are not keystrokes; the wrong key is');
  // On the host: one key every 3 ticks (150 ms) is 80 wpm.
  const { logic, g } = start(humans(2), { races: 1 });
  race(logic, { 0: { ticks: 3 }, 1: { ticks: 4 } });
  const res = view(logic, 0).res!;
  const n = g.text.length;
  const [a, b] = [res.find((r) => r[0] === 0)!, res.find((r) => r[0] === 1)!];
  assert.equal(a[4], (n - 1) * 3 * 50, 'finished on the tick of the last key');
  assert.equal(a[2], Math.round((n * 12000) / ((n - 1) * 150)), '80 wpm (the first key at 0 s)');
  assert.ok(b[2]! >= 59 && b[2]! <= 61, `60 wpm (${b[2]})`);
  assert.deepEqual([a[3], b[3]], [1000, 1000], 'no mistakes: 100.0%');
});

// ---- the race ----

test('the local echo and the host agree, key for key, in both modes', () => {
  for (const mistakes of ['fix', 'allow']) {
    const players = humans(2);
    const { logic, g } = start(players, { mistakes, races: 1 }, 4);
    const me = new Seat(logic, 0, players);
    until(logic, () => g.phase === 'count');
    me.look(); // the countdown frame carries the passage
    until(logic, () => g.phase === 'race');
    const rng = makeRng(99);
    for (let i = 0; i < 2000 && !me.local.done && g.phase === 'race'; i++) {
      const t = me.local;
      const roll = rng.next();
      const want = g.text[t.buf.length] ?? 'x';
      const c = roll < 0.08 ? 'q' : roll < 0.12 ? ' ' : roll < 0.17 ? KEY_BACK : roll < 0.19 ? KEY_WORD : mistakes === 'fix' && t.buf.length > t.good ? KEY_BACK : want;
      me.press(c);
      logic.tick();
      logic.tick();
      assert.deepEqual(snap(racer(g, 0).t), snap(me.local), `after key ${i} (${mistakes})`);
    }
    assert.ok(me.local.done, `${mistakes}: finished`);
    const row = view(logic, 0).rc.find((r) => r[0] === 0)!;
    assert.deepEqual(row.slice(1, 4), [progressOf(me.local, mistakes === 'fix'), correctOf(me.local, mistakes === 'fix'), Math.round(accuracyOf(me.local) * 100)], 'the host row matches what the player sees');
    assert.ok(row[4]! > 0, 'the host has the finish');
  }
});

test('finishing order scores 10, 7, 5, 4 ...; standings go by points, then average speed', () => {
  const { logic, g, feed } = start(humans(4), { races: 1 });
  race(logic, { 0: { ticks: 4 }, 1: { ticks: 2 }, 2: { ticks: 5 }, 3: { ticks: 3 } });
  assert.equal(g.phase, 'result');
  const res = view(logic, 0).res!;
  assert.deepEqual(res.map((r) => [r[0], r[1], r[5]]), [[1, 1, 10], [3, 2, 7], [0, 3, 5], [2, 4, 4]]);
  assert.ok(feed.some((l) => /p1 finished 1st/.test(l)) && feed.some((l) => /race 1: p1 wins/.test(l)));
  until(logic, () => logic.done);
  assert.deepEqual(logic.standings().map((s) => [s.slot, s.score]), [[1, 10], [3, 7], [0, 5], [2, 4]]);
  // Equal points: the faster average wins.
  const two = start(humans(2), { races: 2 }, 3);
  race(two.logic, { 0: { ticks: 2 }, 1: { ticks: 4 } }); // p0 wins at 120 wpm, p1 60
  race(two.logic, { 0: { ticks: 4 }, 1: { ticks: 3 } }); // p1 wins at 80 wpm, p0 60
  until(two.logic, () => two.logic.done);
  const st = two.logic.standings();
  assert.deepEqual(st.map((s) => [s.slot, s.score]), [[0, 17], [1, 17]], 'tied on points, p0 ahead on average speed');
  for (const s of st) assert.ok((s.detail ?? '').length <= 21 && /wpm/.test(s.detail ?? ''), s.detail);
});

test('allowed: each mistake left in costs a second, which can change the order', () => {
  const { logic, g } = start(humans(2), { mistakes: 'allow', races: 1 });
  until(logic, () => g.phase === 'race');
  const [a, b] = [sender(logic, 0), sender(logic, 1)];
  const text = g.text;
  // Same pace for both; p1 starts half a second later but types it clean, p0 leaves three wrong letters in.
  const wrong = new Set([3, 10, 20].filter((i) => text[i] !== ' ' && text[i] !== 'q'));
  let [ka, kb] = [0, 0];
  for (let tick = 0; kb < text.length && tick < 10_000; tick++) {
    if (tick % 2 === 0 && ka < text.length) a(wrong.has(ka) ? 'q' : text[ka]!), ka++;
    if (tick >= 10 && tick % 2 === 0 && kb < text.length) b(text[kb++]!);
    logic.tick();
  }
  const [ra, rb] = [racer(g, 0), racer(g, 1)];
  assert.equal(rb.fin - ra.fin, 500, 'p0 crossed the line half a second earlier');
  assert.ok(ra.fin && rb.fin && ra.fin < rb.fin, 'p0 crossed the line first');
  assert.equal(ra.adj - ra.fin, wrong.size * PENALTY_MS);
  until(logic, () => g.phase === 'result');
  const res = view(logic, 0).res!;
  assert.deepEqual(res.map((r) => r[0]), [1, 0], 'but the penalty puts p1 first');
  assert.equal(res[1]![7], wrong.size * PENALTY_MS);
  assert.equal(res[1]![6], wrong.size);
});

test('the race clock: time up ends it, the unfinished are ranked by distance, idle seats score 0', () => {
  const { logic, g } = start(humans(3), { races: 1 });
  until(logic, () => g.phase === 'race');
  const limit = g.limitT;
  assert.equal(limit, raceLimit(g.text, PACKS.english.pace) * SEC);
  assert.ok(limit >= 45 * SEC && limit <= 150 * SEC);
  race(logic, { 0: { ticks: 3, upTo: 30 }, 1: { ticks: 3, upTo: 50 } }); // p2 never types
  assert.equal(g.phase, 'result');
  assert.equal(g.raceT, limit, 'ended exactly when the clock ran out');
  const res = view(logic, 0).res!;
  assert.deepEqual(res.map((r) => [r[0], r[1], r[5], r[8]]), [[1, 1, 10, 0], [0, 2, 7, 0], [2, 3, 0, 0]], 'by distance; no points for not typing');
  assert.ok(view(logic, 0).aw!.some((l) => /nobody finished/.test(l)));
});

test('once every human is done the bots get a few seconds, then the race is called', () => {
  const players: Player[] = [{ slot: 0, nick: 'me', bot: false }, { slot: 1, nick: 'slowbot', bot: true }, { slot: 2, nick: 'slowbot2', bot: true }];
  const { logic, g } = start(players, { races: 1, bots: 'easy' });
  until(logic, () => g.phase === 'race');
  race(logic, { 0: { ticks: 1 } }); // 240 wpm: no easy bot is anywhere near done
  const me = racer(g, 0);
  assert.ok(me.fin > 0);
  const after = g.raceT * 50 - me.fin;
  assert.ok(after >= 3900 && after <= 4100, `called ${after} ms after the last human finished`);
  const res = view(logic, 0).res!;
  assert.equal(res[0]![0], 0);
  assert.ok(res.slice(1).every((r) => r[8] === 0 && r[5]! > 0), 'the bots are placed by distance and still score');
});

test('bots type at the speed their setting promises, make mistakes and fix them', () => {
  for (const [bots_, target] of [['easy', 30], ['normal', 55], ['hard', 85]] as const) {
    const speeds: number[] = [];
    let mistakes = 0;
    for (const seed of [1, 2, 3]) {
      const { logic, g } = start(bots(4), { bots: bots_, races: 3 }, seed);
      let seen = 0;
      while (!logic.done) {
        logic.tick();
        const v = view(logic, null);
        if (v.ph === 'result' && v.r !== seen) {
          seen = v.r;
          for (const r of v.res!) {
            assert.equal(r[8], 1, `${bots_}: every bot finishes (race ${v.r}, seed ${seed})`);
            speeds.push(r[2]!);
            if (r[3]! < 1000) mistakes++;
          }
        }
      }
      assert.equal(seen, 3);
    }
    const mean = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    assert.ok(Math.abs(mean - target) <= target * 0.1, `${bots_}: ${mean.toFixed(1)} wpm on average, promised ~${target}`);
    assert.ok(Math.max(...speeds) - Math.min(...speeds) >= target * 0.1, `${bots_}: speeds vary from race to race`);
    assert.ok(mistakes >= speeds.length / 2, `${bots_}: bots slip now and then (${mistakes} of ${speeds.length} races)`);
  }
});

test('a seed replays the same match, passages and all', () => {
  const run = (seed: number) => {
    const { logic, g } = start(bots(5), { races: 5, text: 'desi' }, seed);
    const texts: string[] = [];
    while (!logic.done) {
      logic.tick();
      if (g.phase === 'count' && texts.at(-1) !== g.text) texts.push(g.text);
    }
    return JSON.stringify([texts, logic.standings(), logic.summary!()]);
  };
  assert.equal(run(11), run(11));
  assert.notEqual(run(11), run(12));
});

// ---- people coming and going ----

test('latecomers watch this race and are in from the next one', () => {
  const players = humans(3);
  const { logic, g, feed } = start(players, { races: 2 });
  until(logic, () => g.phase === 'race');
  assert.equal(logic.addPlayer!({ slot: 1, nick: 'dupe', bot: false }), false, 'a seat in use');
  assert.equal(logic.addPlayer!({ slot: 3, nick: 'late', bot: false }), true);
  assert.ok(feed.some((l) => l === 'late joins from the next race'));
  const v = view(logic, 3);
  assert.equal(v.me, 1, 'sitting this race out');
  assert.equal(v.tx, undefined);
  assert.ok(!v.rc.some((r) => r[0] === 3), 'no lane this race');
  assert.equal(v.sc.find((r) => r[0] === 3)![2], 2, 'flagged as next race on the scores');
  sender(logic, 3)('abc');
  assert.equal(racer(g, 3), undefined, 'their keys go nowhere');
  const late = new Seat(logic, 3, [...players, { slot: 3, nick: 'late', bot: false }]);
  assert.match(late.client.help(late.frame(), late.ctx()), /next race/);
  assert.equal(late.press('t'), undefined, 'T still opens the chat for them');
  race(logic, { 0: { ticks: 2 }, 1: { ticks: 2 }, 2: { ticks: 2 } });
  until(logic, () => g.phase === 'count');
  assert.equal(view(logic, 3).me, 0, 'racing now');
  assert.ok(view(logic, 3).rc.some((r) => r[0] === 3));
  // never more than ten at the table
  const full = start(humans(10));
  assert.equal(full.logic.addPlayer!({ slot: 10, nick: 'eleventh', bot: false }), false);
  full.logic.drop(9);
  assert.equal(full.logic.addPlayer!({ slot: 9, nick: 'their seat', bot: false }), false, 'a leaver keeps their row');
  assert.equal(full.logic.addPlayer!({ slot: 10, nick: 'new', bot: false }), true);
});

test('leaving: the leaver is dropped from the race; under two players ends the match', () => {
  const { logic, g } = start(humans(3), { races: 3 });
  until(logic, () => g.phase === 'race');
  sender(logic, 2)('abc');
  logic.drop(2);
  assert.ok(!view(logic, 0).rc.some((r) => r[0] === 2), 'gone from the track');
  assert.equal(view(logic, 2).me, 2);
  race(logic, { 0: { ticks: 2 }, 1: { ticks: 3 } });
  assert.equal(g.phase, 'result', 'the two left finish the race');
  assert.deepEqual(view(logic, 0).res!.map((r) => r[0]), [0, 1]);
  logic.drop(1);
  assert.ok(logic.done, 'one player left: the match is over');
  const st = logic.standings();
  assert.equal(st[0]!.slot, 0, 'the one who stayed ranks first');
  assert.match(st[1]!.detail ?? '', /left/);
  assert.match(st[2]!.detail ?? '', /left/);
  // leaving during the countdown, and a lone human with bots still plays on
  const mixed = start([{ slot: 0, nick: 'me', bot: false }, { slot: 1, nick: 'them', bot: false }, { slot: 2, nick: 'bot', bot: true }], { races: 1 });
  mixed.logic.tick();
  mixed.logic.drop(1);
  assert.equal(mixed.logic.done, false, 'a human and a bot are still two');
  race(mixed.logic, { 0: { ticks: 2 } });
  until(mixed.logic, () => mixed.logic.done);
  assert.deepEqual(mixed.logic.standings().map((s) => s.slot), [0, 2, 1]);
});

test('the results screen moves on once every human presses Enter, and never stalls', () => {
  const players = humans(2);
  const { logic, g } = start(players, { races: 2 });
  race(logic, { 0: { ticks: 2 }, 1: { ticks: 2 } });
  assert.equal(g.phase, 'result');
  const a = new Seat(logic, 0, players);
  assert.deepEqual(a.press('\n'), { k: 'go', r: 1 });
  assert.equal(a.press('\n'), undefined, 'once is enough');
  assert.deepEqual(view(logic, 1).rd, [0]);
  assert.ok(g.phaseT > 20, 'still waiting for p1');
  logic.input(1, { k: 'go', r: 1 });
  assert.ok(g.phaseT <= SEC, 'everyone is ready: one more second');
  // Nobody touches a key: every phase still runs out on its own.
  const idle = start(humans(3), { races: 3 });
  until(idle.logic, () => idle.logic.done, 20 * 60);
  assert.ok(idle.logic.done);
  assert.deepEqual(idle.logic.standings().map((s) => s.score), [0, 0, 0]);
});

// ---- hostile input ----

test('hostile or malformed input is ignored', () => {
  const { logic, g } = start(humans(2));
  until(logic, () => g.phase === 'race');
  const me = racer(g, 0);
  const state = () => JSON.stringify([snap(me.t), me.recv, me.queue]);
  const before = state();
  const junk = [
    'null', '42', '"a"', 'true', '[]', '[1,2]', '{}', '{"k":"ty"}', '{"k":"ty","r":1}', '{"k":"ty","r":1,"s":0}', '{"k":"ty","r":1,"s":0,"c":""}',
    '{"k":"ty","r":1,"s":-1,"c":"a"}', '{"k":"ty","r":1,"s":1.5,"c":"a"}', '{"k":"ty","r":1,"s":"0","c":"a"}', '{"k":"ty","r":1,"s":1e999,"c":"a"}',
    '{"k":"ty","r":1,"s":0,"c":"\\u00e9"}', '{"k":"ty","r":1,"s":0,"c":"\\u001b[2J"}', '{"k":"ty","r":1,"s":0,"c":"\\t"}', '{"k":"ty","r":1,"s":0,"c":["a"]}',
    '{"k":"ty","r":1,"s":0,"c":{"0":"a"}}', `{"k":"ty","r":1,"s":0,"c":"${'a'.repeat(33)}"}`, '{"k":"ty","r":2,"s":0,"c":"a"}', '{"k":"ty","r":"1","s":0,"c":"a"}',
    '{"k":"ty","r":0,"s":0,"c":"a"}', '{"k":"TY","r":1,"s":0,"c":"a"}', '{"k":["ty"],"r":1,"s":0,"c":"a"}', '{"k":"ty","r":1,"s":3,"c":"a"}',
    '{"__proto__":{"k":"ty"},"r":1,"s":0,"c":"a"}', '{"k":"go","r":1}', '{"k":"sync"}',
  ];
  for (const raw of junk) logic.input(0, JSON.parse(raw));
  logic.input(0, undefined);
  for (const slot of [99, -1, 1.5, NaN]) logic.input(slot, { k: 'ty', r: 1, s: 0, c: 'a' });
  assert.equal(state(), before, 'nothing changed');
  // A resend of keys the host already has only adds the new ones.
  const want = g.text.slice(0, 3);
  logic.input(0, { k: 'ty', r: 1, s: 0, c: want.slice(0, 2) });
  logic.input(0, { k: 'ty', r: 1, s: 0, c: want });
  for (let i = 0; i < 5; i++) logic.tick();
  assert.deepEqual([me.t.buf, me.recv], [want, 3]);
  // Keys from the countdown or another race never land.
  const fresh = start(humans(2));
  fresh.logic.input(0, { k: 'ty', r: 1, s: 0, c: 'T' });
  assert.equal(racer(fresh.g, 0).t.keys, 0, 'typing before GO is ignored');
  // and bots can't be steered
  const withBot = start([{ slot: 0, nick: 'me', bot: false }, { slot: 1, nick: 'bot', bot: true }]);
  until(withBot.logic, () => withBot.g.phase === 'race');
  withBot.logic.input(1, { k: 'ty', r: 1, s: 0, c: 'zzzz' });
  assert.equal(racer(withBot.g, 1).recv, 0);
});

test('impossible speeds are clamped: a pasted passage moves no faster than the limit', () => {
  const { logic, g } = start(humans(2), { races: 1 });
  until(logic, () => g.phase === 'race');
  const text = g.text;
  const send = sender(logic, 0);
  send(text); // the whole passage in one instant, a key per message
  const me = racer(g, 0);
  assert.ok(me.t.buf.length <= 1, `nothing like the whole passage lands at once (${me.t.buf.length})`);
  assert.ok(me.queue.length <= 64, 'the rest waits in a bounded queue');
  logic.input(0, { k: 'ty', r: 1, s: me.recv, c: text.slice(0, 32) }); // and batches don't bypass it
  for (let i = 0; i < SEC; i++) logic.tick();
  const perSec = (MAX_WPM * 5) / 60;
  assert.ok(me.t.buf.length <= 1 + perSec + 1, `one second later: ${me.t.buf.length} chars`);
  // Typing as fast as the wire allows for the whole race: the speed never beats the limit.
  const fast = start([{ slot: 0, nick: 'cheat', bot: false }, { slot: 1, nick: 'bot', bot: true }], { races: 1 }, 2);
  until(fast.logic, () => fast.g.phase === 'race');
  const go = sender(fast.logic, 0);
  for (let i = 0; i < 80 * SEC && fast.g.phase === 'race'; i++) {
    const t = racer(fast.g, 0).t;
    if (!t.done) go(fast.g.text.slice(t.buf.length + racer(fast.g, 0).queue.length, t.buf.length + racer(fast.g, 0).queue.length + 8));
    fast.logic.tick();
  }
  const res = view(fast.logic, 0).res!.find((r) => r[0] === 0)!;
  assert.equal(res[8], 1, 'finished');
  assert.ok(res[2]! <= MAX_WPM + 3, `clamped to ${res[2]} wpm`);
  assert.ok(res[2]! >= MAX_WPM - 10, `and not slowed below the limit (${res[2]} wpm)`);
});

test('the client drops pasted keys before they are ever sent', () => {
  const players = humans(2);
  const { logic, g } = start(players);
  const me = new Seat(logic, 0, players);
  until(logic, () => g.phase === 'count');
  me.look();
  until(logic, () => g.phase === 'race');
  const sent = [...g.text.slice(0, 40)].map((c) => me.press(c, 0)); // one instant, like a paste
  const out = sent.filter((x) => x && typeof x === 'object').length;
  assert.ok(out <= 6, `only ${out} keys went out`);
  assert.equal(me.local.buf.length, out, 'and only those were echoed');
  assert.match(me.look().lines().join('\n'), /no pasting/);
  for (let i = 0; i < 10; i++) logic.tick();
  assert.deepEqual(snap(racer(g, 0).t), snap(me.local), 'host and client still agree');
});

// ---- views ----

test('the passage rides in the countdown, not in every frame; a client can ask again', () => {
  const players = humans(10);
  const { logic, g } = start(players);
  const v0 = view(logic, 0);
  assert.equal(v0.ph, 'count');
  assert.equal(v0.tx, g.text, 'the countdown carries the passage');
  assert.equal(view(logic, null).tx, undefined, 'watchers never need it');
  until(logic, () => g.phase === 'race' && g.raceT > 3 * SEC);
  const mid = view(logic, 0);
  assert.equal(mid.tx, undefined, 'mid-race frames are numbers only');
  assert.ok(JSON.stringify(mid).length < 600, `10 racers: ${JSON.stringify(mid).length} bytes`);
  // A client that missed it asks (at most once a second) and gets it for a moment.
  const me = new Seat(logic, 0, players);
  const stale = me.frame();
  assert.deepEqual(me.client.key(KEY('a'), stale, me.ctx()), { k: 'sync', r: 1 });
  me.now += 200;
  assert.equal(me.client.key(KEY('b'), stale, me.ctx()), null, 'not again straight away');
  me.now += 1000;
  assert.deepEqual(me.client.key(KEY('c'), stale, me.ctx()), { k: 'sync', r: 1 }, 'but again a second later');
  logic.input(0, { k: 'sync', r: 1 });
  assert.equal(view(logic, 0).tx, g.text);
  assert.equal(view(logic, 1).tx, undefined, 'only to the seat that asked');
  const out = me.press(g.text[0]!) as { k: string; c: string };
  assert.deepEqual([out.k, out.c], ['ty', g.text[0]], 'and the next key types');
  for (let i = 0; i < 3 * SEC; i++) logic.tick();
  assert.equal(view(logic, 0).tx, undefined);
});

test('keys: every typing key is the race\'s during the race; T and Tab chat otherwise', () => {
  const players = humans(2);
  const { logic, g } = start(players);
  const me = new Seat(logic, 0, players);
  const watcher = new Seat(logic, null, players);
  until(logic, () => g.phase === 'count');
  me.look();
  assert.equal(me.press('T'), null, 'countdown: an early T is swallowed, not a chat box');
  assert.equal(me.press('\t'), undefined, 'Tab still opens the chat');
  assert.equal(me.press('\x1b'), undefined, 'Esc leaves');
  until(logic, () => g.phase === 'race');
  me.look();
  const first = g.text[0]!;
  assert.deepEqual(me.press(first), { k: 'ty', r: 1, s: 0, c: first });
  assert.deepEqual(me.press('t'), { k: 'ty', r: 1, s: 1, c: 't' }, 'T types a t');
  assert.deepEqual(me.press(KEY_BACK), { k: 'ty', r: 1, s: 2, c: KEY_BACK });
  assert.equal(me.press('\t'), null, 'Tab is swallowed mid-race (no chat box stealing your keys)');
  assert.equal(me.press('\x1b'), undefined, 'Esc still leaves');
  assert.deepEqual(me.press(KEY_WORD), { k: 'ty', r: 1, s: 3, c: KEY_WORD }, 'Ctrl+W deletes the word');
  assert.equal(me.press(KEY_WORD), null, 'at the start of a word it changes nothing, so sends nothing');
  const arrow = me.client.key({ name: 'left', ch: '', ctrl: false, meta: false, shift: false }, me.frame(), me.ctx());
  assert.ok(arrow === undefined || arrow === null, 'keys that type nothing send nothing');
  assert.equal(watcher.press('t'), undefined, 'watchers send nothing');
  // finish the passage: then T is the chat key again
  for (let i = 0; i < 3000 && !me.local.done; i++) {
    me.press(me.local.buf.length > me.local.good ? KEY_BACK : g.text[me.local.buf.length]!);
    logic.tick();
  }
  assert.ok(me.local.done);
  for (let i = 0; i < 4; i++) logic.tick();
  assert.equal(me.press('t'), undefined, 'finished: T opens the chat');
  assert.match(me.client.help(me.frame(), me.ctx()), /finished/);
});

// ---- the passages ----

test('passage packs: 30+ original ASCII passages each, the right length, 18+ only when picked', () => {
  const all = new Set<string>();
  for (const [id, pack] of Object.entries(PACKS)) {
    assert.ok(pack.texts.length >= 30, `${id}: ${pack.texts.length} passages`);
    for (const t of pack.texts) {
      const label = `${id}: ${t.slice(0, 40)}`;
      assert.match(t, /^[\x20-\x7e\n]+$/, `${label}: plain ASCII`);
      assert.ok(!/^\s|\s$/.test(t) && !/ \n/.test(t), `${label}: no stray whitespace`);
      for (const line of t.split('\n')) assert.ok(!/\S {2,}/.test(line) && line.length > 0, `${label}: single spaces`);
      if (id === 'code') {
        const lines = t.split('\n');
        assert.ok(lines.length <= 6 && lines.every((l) => l.length <= 60), `${label}: a few short lines`);
        assert.ok(t.length >= 50 && t.length <= 230, `${label}: ${t.length} chars`);
      } else {
        const words = t.split(' ').length;
        assert.ok(!t.includes('\n') && words >= 20 && words <= 45, `${label}: ${words} words`);
      }
      assert.ok(!all.has(t), `${label}: used once`);
      all.add(t);
      // every passage can be finished by typing what comes next (indentation types itself)
      const ty = newTypist();
      for (let i = 0; i < t.length * 2 && !ty.done; i++) typeKey(ty, t, true, t[ty.buf.length]!);
      assert.ok(ty.done && ty.hits === ty.keys, `${label}: typeable without a mistake`);
      if (/\n /.test(t)) assert.ok(ty.keys < t.length, `${label}: the indentation was free`);
    }
  }
  assert.equal(packOf('bogus'), 'english');
  assert.equal(packOf(undefined), 'english');
  // a pack's passages only come from that pack; 18+ is announced
  for (const text of ['english', 'code', 'desi', 'adult'] as const) {
    const { logic, g, feed } = start(bots(2), { races: 5, text }, 21);
    const seen = new Set<string>();
    while (!logic.done) {
      logic.tick();
      const v = view(logic, 0);
      if (v.tx) seen.add(v.tx);
    }
    assert.equal(seen.size, 5, `${text}: a fresh passage every race`);
    for (const t of seen) assert.ok(PACKS[text].texts.includes(t), `${text}: from its own pack`);
    assert.equal(feed.some((l) => /18\+/.test(l)), text === 'adult');
    assert.equal(g.text.length > 0, true);
  }
});

test('passages wrap at word boundaries and keep every character', () => {
  for (const pack of Object.values(PACKS))
    for (const t of pack.texts)
      for (const w of [30, 52, 76]) {
        const lines = wrapText(t, w);
        let at = 0;
        for (const ln of lines) {
          assert.equal(ln.a, at, 'no gaps');
          assert.ok(ln.b - ln.a <= w + 1, 'fits (a space may hang)');
          at = t[ln.b] === '\n' ? ln.b + 1 : ln.b;
        }
        assert.equal(at, t.length, 'nothing lost');
      }
});

// ---- the client ----

/** Every cell holds one safe narrow glyph and one of the 16 ANSI colors. */
function assertSane(c: Canvas, label: string, allowQ: boolean): void {
  for (let i = 0; i < c.ch.length; i++) {
    assert.ok(c.fg[i]! >= -1 && c.fg[i]! <= 15 && c.bg[i]! >= -1 && c.bg[i]! <= 15, `${label}: color out of range at ${i}`);
    assert.equal(safeChar(c.ch[i]!), c.ch[i], `${label}: unsafe glyph ${JSON.stringify(c.ch[i])}`);
    if (!allowQ) assert.notEqual(c.ch[i], '?', `${label}: only glyphs the canvas allows`);
  }
}

interface Shot {
  label: string;
  frame: unknown;
  seat: Seat;
}

/** Frames from real matches: every phase, typing with mistakes, finished, late, watching. */
function shots(): Shot[] {
  const out: Shot[] = [];
  const grab = (label: string, seat: Seat) => {
    seat.look();
    out.push({ label, frame: seat.frame(), seat });
  };
  for (const [n, settings, seed] of [
    [4, { text: 'english' }, 1],
    [9, { text: 'desi', mistakes: 'allow' }, 2],
    [2, { text: 'code' }, 3],
    [3, { text: 'adult', races: 1 }, 4],
  ] as const) {
    const players: Player[] = Array.from({ length: n }, (_, i) => ({ slot: i, nick: n === 9 ? `player-${i}-with-a-very-long-name` : `p${i}`, bot: i >= 2 }));
    const { logic, g } = start(players, settings, seed);
    const me = new Seat(logic, 0, players);
    const watch = new Seat(logic, null, players);
    grab(`${n} count`, me);
    grab(`${n} count watcher`, watch);
    until(logic, () => g.phase === 'race');
    grab(`${n} go`, me);
    // type with a few mistakes, leaving some red on screen
    for (let i = 0; i < 25; i++) {
      me.press(i % 7 === 3 ? 'q' : (g.text[me.local.buf.length] ?? 'x'));
      logic.tick();
    }
    for (let i = 0; i < 3 * SEC; i++) logic.tick();
    grab(`${n} racing`, me);
    grab(`${n} racing watcher`, watch);
    if (logic.addPlayer!({ slot: n, nick: 'late', bot: false })) {
      const late = new Seat(logic, n, [...players, { slot: n, nick: 'late', bot: false }]);
      grab(`${n} latecomer`, late);
    }
    for (let i = 0; i < 4000 && !me.local.done && g.phase === 'race'; i++) {
      me.press(me.local.buf.length > me.local.good && settings.mistakes !== 'allow' ? KEY_BACK : (g.text[me.local.buf.length] ?? 'x'));
      logic.tick();
    }
    for (let i = 0; i < 3; i++) logic.tick();
    if (g.phase === 'race') grab(`${n} finished`, me);
    until(logic, () => g.phase === 'result');
    grab(`${n} result`, me);
    grab(`${n} result watcher`, watch);
    until(logic, () => logic.done || (g.phase === 'result' && g.race === (settings as Settings).races));
    if (!logic.done) grab(`${n} last result`, me);
  }
  return out;
}

test('every phase draws at 80x24 and 120x36, in color and without, in safe glyphs only', () => {
  const all = shots();
  const phases = new Set(all.map((s) => (s.frame as SprintView).ph));
  for (const ph of ['count', 'race', 'result']) assert.ok(phases.has(ph as SprintView['ph']), `drew ${ph}`);
  for (const { label, frame, seat } of all) {
    const v = frame as SprintView;
    const client = seat.client;
    const ctx = seat.ctx();
    for (const [cols, rows] of [[80, 24], [120, 36]] as const) {
      // the board as the screen sizes it: header and footer take two rows, wide screens keep a 31-column side panel
      const side = cols >= 110;
      const m = client.measure(frame, side ? cols - 31 : cols, rows - 2);
      assert.ok(m && m.w <= (side ? cols - 31 : cols) && m.h <= rows - 2, `${label} fits ${cols}x${rows}`);
      const need = client.need(frame);
      assert.ok(need.w <= 80 && need.h <= 22, `${label}: 80x24 is enough`);
      for (const [w, h] of [[80, 24], [120, 36], [m.w, m.h], [need.w, need.h]] as const) {
        for (const c of [ctx, seat.ctx(false)]) {
          const canvas = new Canvas(w, h);
          assert.doesNotThrow(() => client.draw(canvas, frame, c), label);
          const shown = canvas.lines().join('\n');
          // a '?' on screen must be one the passage itself has
          assertSane(canvas, `${label} ${w}x${h}`, (client as unknown as { text: string }).text.includes('?'));
          if (v.ph === 'race' && v.me === 0 && !seat.local.done && h >= 22) assert.match(shown, /wpm/, `${label}: live speed on screen`);
          if (v.ph === 'result') assert.match(shown, /RESULTS/, label);
        }
      }
      assert.ok(client.help(frame, ctx).length > 0 && client.status!(frame, ctx).length > 0, label);
      for (const line of client.scoreboard!(frame, ctx)) assert.ok(line.text.length <= 24, `${label}: side panel line "${line.text}"`);
    }
  }
});

test('the race screen shows the track, the passage with its cursor, and live speed', () => {
  const players: Player[] = [{ slot: 0, nick: 'alice', bot: false }, { slot: 1, nick: 'Rahul', bot: true }, { slot: 2, nick: 'Priya', bot: true }];
  const { logic, g } = start(players, { text: 'english' }, 5);
  const me = new Seat(logic, 0, players);
  until(logic, () => g.phase === 'count');
  const count = me.look().lines().join('\n');
  assert.match(count, /GET READY/);
  assert.ok(count.includes(g.text.slice(0, 20)), 'the passage is there to read ahead');
  until(logic, () => g.phase === 'race');
  for (let i = 0; i < 12; i++) {
    me.press(g.text[i]!);
    logic.tick();
    logic.tick();
  }
  for (let i = 0; i < 2 * SEC; i++) logic.tick();
  const c = me.look();
  const lines = c.lines();
  const text = lines.join('\n');
  for (const nick of ['alice', 'Rahul', 'Priya']) assert.ok(text.includes(nick), nick);
  assert.match(text, /START/);
  assert.match(text, /FINISH/);
  assert.match(text, /wpm/);
  assert.match(text, /accuracy/);
  // the cursor sits on the next character, black on white
  const at = lines.findIndex((l) => l.includes(g.text.slice(0, 12)));
  assert.ok(at > 0, 'the passage is on screen');
  const x = lines[at]!.indexOf(g.text.slice(0, 12)) + 12;
  const i = at * c.w + x;
  assert.equal(c.ch[i], g.text[12]);
  assert.equal(c.bg[i], 15, 'cursor block');
  assert.equal(c.fg[i - 1], 2, 'typed text in green');
});

test('frames from a hostile host never crash or hang the client', () => {
  const all = shots();
  const race = all.find((s) => s.label === '4 racing')!;
  const result = all.find((s) => s.label === '4 result')!;
  const good = race.frame as SprintView;
  const bad: unknown[] = [
    null, 42, 'x', [], {}, { ph: 'race' }, { ...good, ph: 'bogus' }, { ...good, rc: 'x' }, { ...good, rc: [null, 'x', [1e9, -1e9, NaN, 'a'], [0, 1e12, 1e12, 999, 1e12, 99, 1e9]] },
    { ...good, rc: Array(500).fill([3, 50, 50, 90, 0, 0, 0]) }, { ...good, n: 1e9, tx: 'x' }, { ...good, n: 5, tx: '\x1b[2J\x07' }, { ...good, n: 3000, tx: '\n'.repeat(3000) },
    { ...good, sc: [[1e9, 1e9, 1e9], 'x', null] }, { ...good, t: -5, lim: 0, end: 1e9, r: -1, R: 0 }, { ...good, pk: { evil: 1 }, mf: 'x', me: 99 },
    { ...(result.frame as object), res: [[0, 0, 1e9, 1e9, -1, 1e9, 1e9, 1e9, 1e9], 'x', [99, 1]], aw: ['x'.repeat(9000), 42, { a: 1 }], rd: [1e9, 'x'] },
    { ...(result.frame as object), res: Array(300).fill([0, 1, 50, 900, 1000, 10, 0, 0, 1]) },
  ];
  const t0 = Date.now();
  for (const f of bad) {
    for (const seat of [race.seat, new Seat(race.seat.logic, null, race.seat.players)]) {
      for (const color of [true, false]) {
        const c = new Canvas(80, 24);
        seat.client.draw(c, f, seat.ctx(color));
        assertSane(c, JSON.stringify(f).slice(0, 60), true);
        seat.client.measure(f, 80, 22);
        seat.client.need(f);
        seat.client.key(KEY('a'), f, seat.ctx());
        seat.client.key(KEY('\n'), f, seat.ctx());
        seat.client.help(f, seat.ctx());
        seat.client.status!(f, seat.ctx());
        seat.client.scoreboard!(f, seat.ctx());
      }
    }
  }
  assert.ok(Date.now() - t0 < 1500, 'no runaway loops');
});

test('a full match with bots ends and the summary has something to say', () => {
  const { logic } = start([{ slot: 0, nick: 'me', bot: false }, ...bots(4).slice(1)], { races: 3 }, 8);
  let ticks = 0;
  while (!logic.done && ticks < 30 * 60 * SEC) {
    logic.tick();
    ticks++;
  }
  assert.ok(logic.done && ticks < 10 * 60 * SEC, `three races in ${Math.round(ticks / SEC)}s`);
  const st = logic.standings();
  assert.equal(st.length, 4);
  assert.equal(st.at(-1)!.slot, 0, 'the idle human is last');
  assert.equal(st.at(-1)!.score, 0);
  const lines = logic.summary!();
  assert.ok(lines.length >= 3 && lines.length <= 12);
  for (const l of lines) assert.ok(l.length <= 120, l);
  assert.match(lines.join('\n'), /top speed/);
  assert.match(lines[0]!, /3 races/);
});
