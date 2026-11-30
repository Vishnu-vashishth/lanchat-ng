import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { MAX_TEXT, chainGame, rotation, tidy, type ChainView } from '../src/games/chain.js';
import { ADULT, DESI, EVERYDAY, PACKS } from '../src/games/chain-prompts.js';
import type { Key } from '../src/games/term/keys.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';

// Doodle Chain: hand-offs, privacy, a whole match, people leaving, hostile
// input, and every screen at both terminal sizes.

const SEC = 10; // ticks per second

function start(n: number, settings: Settings = {}, seed = 1, arena = { cols: 120, rows: 36 }) {
  const players: Player[] = Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: false }));
  const st: Settings = {};
  for (const s of chainGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const feed: string[] = [];
  const logic = chainGame.create({ players, settings: st, arena, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, feed, players };
}

/** A view as a client receives it: a JSON copy. */
const view = (logic: GameLogic, slot: number | null): ChainView => JSON.parse(JSON.stringify(logic.view(slot))) as ChainView;
const phase = (logic: GameLogic) => view(logic, null).ph;
const key = (name: string, shift = false): Key => ({ name, ch: name.length === 1 ? name : '', ctrl: false, meta: false, shift });
/** A lone Esc exactly as readline reports it once its escape-sequence timeout fires: flagged as meta. */
const ESC: Key = { name: 'escape', ch: '', ctrl: false, meta: true, shift: false };

type Entry = { by: number; pic: boolean; text: string; rle: string; auto: boolean; late: boolean; likes: Set<number> };
type Inner = { rot: number[][]; seats: { slot: number; out: boolean }[]; chains: { owner: number; entries: Entry[] }[]; S: number };
const inner = (logic: GameLogic) => logic as unknown as Inner;

/** Seat `slot` draws something no other seat draws: `k` short strokes on its own row. */
function scribble(logic: GameLogic, slot: number, k = 1): void {
  for (let i = 0; i < 3 + slot; i++) logic.input(slot, { a: 'mv', d: 0 });
  logic.input(slot, { a: 'col', c: slot % 9 });
  logic.input(slot, { a: 'pen' });
  for (let i = 0; i < k + slot; i++) logic.input(slot, { a: 'mv', d: 1, n: 2 });
  logic.input(slot, { a: 'pen' });
}

const PROMPT = (slot: number) => `prompt number ${slot} from p${slot}`;

/** Play every step with everyone taking part; returns what each seat was handed at each step. */
function playThrough(logic: GameLogic, n: number) {
  const handed: { step: number; slot: number; tx?: string; px?: string }[] = [];
  let step = 0;
  for (let guard = 0; guard < 40 && phase(logic) !== 'show'; guard++) {
    const ph = phase(logic);
    step = view(logic, null).st;
    for (let s = 0; s < n; s++) {
      const v = view(logic, s);
      handed.push({ step, slot: s, tx: v.tx, px: ph === 'desc' ? v.px : undefined });
    }
    if (ph === 'write') for (let s = 0; s < n; s++) logic.input(s, { a: 'txt', t: PROMPT(s) });
    else if (ph === 'draw') {
      for (let s = 0; s < n; s++) scribble(logic, s, step);
      for (let s = 0; s < n; s++) logic.input(s, { a: 'done' });
    } else for (let s = 0; s < n; s++) logic.input(s, { a: 'txt', t: `guess ${step} by p${s}` });
    logic.tick();
  }
  return handed;
}

test('chain: hand-offs form a Latin square: never your own chain, never the same chain twice', () => {
  for (let n = 3; n <= 12; n++) {
    for (const steps of [n, Math.min(n, 8), Math.min(n, 4)]) {
      const rot = rotation(n, steps, makeRng(n * 31 + steps));
      assert.equal(rot.length, steps);
      assert.deepEqual(rot[0], Array.from({ length: n }, (_, j) => j), 'step 1: everyone starts their own chain');
      rot.forEach((row) => assert.equal(new Set(row).size, n, `n=${n}: one chain per player per step`));
      for (let c = 0; c < n; c++) {
        const handlers = rot.map((row) => row.indexOf(c));
        assert.equal(new Set(handlers).size, steps, `n=${n}: chain ${c} never visits anyone twice`);
        assert.ok(handlers.slice(1).every((j) => j !== c), `n=${n}: chain ${c} never comes back to its owner`);
      }
    }
  }
  // And the game really deals that way, end to end.
  for (let n = 3; n <= 12; n++) {
    const { logic } = start(n, { steps: 12 }, n);
    playThrough(logic, n);
    assert.equal(phase(logic), 'show');
    const g = inner(logic);
    assert.equal(g.S, n, 'one full pass round the table');
    for (const ch of g.chains) {
      const authors = ch.entries.map((e) => e.by);
      assert.equal(authors.length, n);
      assert.equal(authors[0], ch.owner);
      assert.equal(new Set(authors).size, n, 'everyone touches each chain exactly once');
    }
  }
});

test('chain: the default chain length is one pass, capped at 8', () => {
  for (const [n, want] of [[3, 3], [5, 5], [8, 8], [12, 8]] as const) assert.equal(inner(start(n).logic).S, want);
  assert.equal(inner(start(10, { steps: 4 }).logic).S, 4);
});

test('chain: a full match from the first prompt to the results', () => {
  const n = 5;
  const { logic } = start(n, { pack: 'desi' }, 7);
  assert.equal(phase(logic), 'write');
  const handed = playThrough(logic, n);
  // Everyone was handed something at every step after the first, and never their own words.
  for (const h of handed.filter((x) => x.step > 1)) {
    assert.ok(h.tx !== undefined || h.px !== undefined, `step ${h.step}: p${h.slot} had a task`);
    if (h.tx !== undefined) assert.ok(!h.tx.includes(`p${h.slot}`), `p${h.slot} was handed their own words: ${h.tx}`);
  }
  // Showcase: every chain plays from its first prompt to the end, then a recap.
  assert.equal(phase(logic), 'show');
  const seen: string[] = [];
  let likes = 0;
  for (let i = 0; i < 400 && !logic.done; i++) {
    const v = view(logic, 1);
    assert.ok(v.sh);
    const sh = v.sh!;
    seen.push(`${sh.c}:${sh.k}`);
    if (sh.k === 'card' && sh.i === 1) assert.equal(sh.d?.[0], sh.o, 'a chain opens with its owner');
    if (sh.k !== 'recap' && sh.f && sh.f[0] !== 0) {
      const before = sh.f[1];
      logic.input(0, { a: 'like' });
      logic.input(0, { a: 'like' }); // once per entry
      assert.equal(view(logic, 1).sh!.f![1], before + 1);
      likes++;
    }
    for (let t = 0; t < 6; t++) logic.tick(); // past the minimum time on screen
    logic.input(0, { a: 'next' });
  }
  assert.ok(logic.done, 'the match ends after the last slide');
  assert.ok(likes >= n * 3, `likes landed (${likes})`);
  assert.equal(seen.filter((s) => s.endsWith('recap')).length, n, 'every chain gets its recap');
  assert.equal(seen.filter((s) => s.endsWith(':pic')).length, n * 2, 'every drawing is shown');
  const st = logic.standings();
  assert.equal(st.length, n);
  assert.equal(st.reduce((a, s) => a + s.score, 0), likes, 'standings count likes received');
  for (let i = 1; i < st.length; i++) assert.ok(st[i - 1]!.score >= st[i]!.score, 'best first');
  assert.ok(st.every((s) => (s.detail ?? '').length <= 60));
  const lines = logic.summary!();
  assert.ok(lines.length >= 2 && lines.every((l) => l.length <= 120), lines.join(' | '));
  assert.equal(view(logic, 0).ph, 'over');
});

test('chain: a seat only ever sees its own task until the showcase', () => {
  const n = 4;
  const { logic } = start(n, {}, 3);
  const g = inner(logic);
  // Writing: you see your own prompt once sent, and nobody else's.
  for (let s = 0; s < n; s++) {
    logic.input(s, { a: 'txt', t: PROMPT(s) });
    if (s === n - 1) break; // the last one ends the round
    assert.equal(view(logic, s).my, PROMPT(s));
    for (const o of [...Array(n).keys()].filter((o) => o !== s)) assert.ok(!JSON.stringify(view(logic, o)).includes(PROMPT(s)), `p${o} saw p${s}'s prompt`);
    assert.ok(!JSON.stringify(view(logic, null)).includes(PROMPT(s)));
  }
  // Drawing: you are handed exactly one prompt, never your own.
  assert.equal(phase(logic), 'draw');
  for (let s = 0; s < n; s++) {
    const v = view(logic, s);
    const blob = JSON.stringify(v);
    const chain = g.chains[g.rot[1]![g.seats.findIndex((p) => p.slot === s)]!]!;
    assert.equal(v.tx, chain.entries[0]!.text, 'handed the prompt of the chain it works on');
    const others = [...Array(n).keys()].filter((o) => PROMPT(o) !== v.tx);
    for (const o of others) assert.ok(!blob.includes(PROMPT(o)), `p${s} must not see prompt ${o}`);
    assert.ok(!blob.includes(PROMPT(s)), 'never its own prompt');
  }
  const spec = JSON.stringify(view(logic, null));
  for (let o = 0; o < n; o++) assert.ok(!spec.includes(PROMPT(o)), 'spectators see nothing');
  assert.equal(view(logic, null).px, undefined);
  // Drawing: each seat gets only its own canvas.
  for (let s = 0; s < n; s++) scribble(logic, s, 2);
  const canvases = [...Array(n).keys()].map((s) => view(logic, s).px!);
  assert.equal(new Set(canvases).size, n, 'four different drawings');
  for (let s = 0; s < n; s++) {
    const blob = JSON.stringify(view(logic, s));
    for (let o = 0; o < n; o++) if (o !== s) assert.ok(!blob.includes(canvases[o]!), `p${s} must not get p${o}'s canvas`);
  }
  for (let s = 0; s < n; s++) logic.input(s, { a: 'done' });
  // Describing: only the drawing you were handed — and no words of the chain.
  assert.equal(phase(logic), 'desc');
  for (let s = 0; s < n; s++) {
    const v = view(logic, s);
    const blob = JSON.stringify(v);
    const others = canvases.filter((c) => c !== v.px);
    assert.equal(others.length, n - 1, 'handed exactly one of the drawings');
    assert.notEqual(v.px, canvases[s], 'never your own drawing');
    for (const c of others) assert.ok(!blob.includes(c));
    for (let o = 0; o < n; o++) assert.ok(!blob.includes(PROMPT(o)), 'the prompt behind the drawing stays hidden');
  }
  // The showcase reveals everything, to everyone alike (apart from your own like buttons).
  playThrough(logic, n);
  assert.equal(phase(logic), 'show');
  const a = view(logic, 0);
  const b = view(logic, null);
  assert.deepEqual({ ...a.sh, f: undefined }, { ...b.sh, f: undefined });
  assert.equal(b.sh!.f![2], 2, 'spectators cannot like');
});

test('chain: canvases travel only to the seat that needs them, and showcase views stay small', () => {
  const n = 6;
  const { logic } = start(n, {}, 5);
  for (let s = 0; s < n; s++) logic.input(s, { a: 'txt', t: PROMPT(s) });
  for (let s = 0; s < n; s++) scribble(logic, s, 3);
  const before = [...Array(n).keys()].map((s) => JSON.stringify(view(logic, s)));
  scribble(logic, 2, 4);
  const after = [...Array(n).keys()].map((s) => JSON.stringify(view(logic, s)));
  for (let s = 0; s < n; s++) {
    if (s === 2) assert.notEqual(after[s], before[s], 'the artist sees their own strokes');
    else assert.equal(after[s], before[s], `p${s}'s view does not change when p2 draws (no resend)`);
  }
  for (let s = 0; s < n; s++) logic.input(s, { a: 'done' });
  playThrough(logic, n);
  let biggest = 0;
  for (let i = 0; i < 10_000 && !logic.done; i++) {
    const v = view(logic, 0);
    biggest = Math.max(biggest, JSON.stringify(v).length);
    assert.ok(!(v.sh?.p && v.px), 'one canvas at most');
    logic.tick();
  }
  assert.ok(logic.done);
  assert.ok(biggest < 4000, `showcase frames stay compact (${biggest} bytes)`);
});

test('chain: hostile and out-of-turn input is ignored', () => {
  const n = 3;
  const { logic } = start(n, {}, 9);
  const g = inner(logic);
  const snapshot = () => JSON.stringify([0, 1, 2, null].map((s) => logic.view(s)));
  const junk: unknown[] = [
    null, undefined, 42, 'txt', [], [1, 2], {}, { a: 5 }, { a: 'txt' }, { a: 'txt', t: 9 }, { a: 'txt', t: ['x'] }, { a: 'txt', t: ' \n\t ' },
    { a: 'like' }, { a: 'next' }, { a: 'done' }, { a: 'mv', d: 1 }, { a: 'pen' }, { a: 'fill' }, { a: '__proto__' }, { a: 'constructor' },
    JSON.parse('{"__proto__":{"a":"txt","t":"x"}}'), JSON.parse('{"a":"txt","t":{"toString":"x"}}'),
  ];
  const write0 = snapshot();
  // Only text belongs in the writing round; nothing else moves anything.
  for (const j of junk) logic.input(0, j);
  assert.equal(snapshot(), write0);
  // Seats that do not exist, or the wrong kind of value for a seat number, are nobody.
  for (const slot of [7, -1, 1.5, NaN]) logic.input(slot, { a: 'txt', t: 'sneaky' });
  assert.equal(snapshot(), write0);
  // Control characters are made safe, long text is cut, and whitespace is tidied.
  logic.input(0, { a: 'txt', t: `evil\x1b]0;pwned\x07   ${'x'.repeat(500)}` });
  const mine = view(logic, 0).my!;
  assert.ok(mine.length <= MAX_TEXT);
  assert.ok(!/[\x00-\x1f\x7f]/.test(mine));
  assert.equal(tidy('  a \n\t b  '), 'a b');
  for (let s = 0; s < n; s++) logic.input(s, { a: 'txt', t: PROMPT(s) });
  assert.equal(phase(logic), 'draw');
  // Drawing: paint actions only touch your own canvas; text and showcase actions do nothing.
  const draw0 = snapshot();
  for (const j of [{ a: 'txt', t: 'hi' }, { a: 'like' }, { a: 'next' }, { a: 'mv', d: 99 }, { a: 'mv', d: 1, n: 50 }, { a: 'col', c: 'red' }, { a: 'size', s: 3 }, { a: 'shape', k: 'star' }, { a: 'hack' }]) logic.input(1, j);
  assert.equal(snapshot(), draw0);
  for (let i = 0; i < 2000; i++) logic.input(1, { a: 'mv', d: i % 8, n: 1 + (i % 4) });
  const cur = view(logic, 1).cur!;
  assert.ok(cur[0]! >= 0 && cur[0]! < view(logic, 1).cw && cur[1]! >= 0 && cur[1]! < view(logic, 1).ch, 'the brush stays on the canvas');
  // Showcase: you cannot like your own work, and only the host seat can skip.
  playThrough(logic, n);
  assert.equal(phase(logic), 'show');
  for (let t = 0; t < 6; t++) logic.tick();
  const sh = view(logic, 0).sh!;
  const author = sh.f![0];
  logic.input(author, { a: 'like' });
  assert.equal(view(logic, 0).sh!.f![1], 0, 'no liking yourself');
  const other = [0, 1, 2].find((s) => s !== 0)!;
  logic.input(other, { a: 'next' });
  assert.equal(view(logic, 0).sh!.i, sh.i, 'only the host seat skips ahead');
  logic.input(0, { a: 'next' });
  assert.notEqual(JSON.stringify(view(logic, 0).sh), JSON.stringify(sh), 'the host does');
  logic.input(0, { a: 'next' });
  assert.equal(view(logic, 0).sh!.i, sh.i + 1, 'but not twice in a blink');
  assert.equal(g.seats.length, 3);
});

test('chain: someone leaving mid-game is filled in sensibly and their chain still plays', () => {
  const n = 4;
  const { logic } = start(n, {}, 11);
  const g = inner(logic);
  // p3 leaves before writing anything: their chain starts with a random prompt.
  for (let s = 0; s < 3; s++) logic.input(s, { a: 'txt', t: PROMPT(s) });
  logic.drop(3);
  assert.equal(phase(logic), 'draw', 'the round ends once everyone still here is done');
  const own = g.chains.find((c) => c.owner === 3)!;
  assert.ok(own.entries[0]!.auto && [...EVERYDAY].includes(own.entries[0]!.text));
  // p2 scribbles, then drops mid-drawing: what they had is kept.
  scribble(logic, 2, 3);
  logic.drop(2);
  for (let s = 0; s < 2; s++) logic.input(s, { a: 'done' }); // p0, p1 hand in blank pages
  assert.equal(phase(logic), 'desc');
  const late = g.chains.flatMap((c) => c.entries).filter((e) => e.pic);
  assert.equal(late.length, 1, 'blank pages are skipped, the leaver kept');
  assert.ok(late[0]!.late && late[0]!.by === 2);
  // Whoever follows a skipped drawing rewords the line instead of describing nothing.
  const tasks = [0, 1].map((s) => view(logic, s));
  assert.ok(tasks.some((v) => v.rw === 1 && typeof v.tx === 'string' && v.tx.length > 0));
  assert.ok(tasks.some((v) => typeof v.px === 'string' && v.rw === undefined));
  for (let s = 0; s < 2; s++) logic.input(s, { a: 'txt', t: `said by p${s}` });
  // Nobody waits on the two who left: rounds end when the two left are done.
  for (let guard = 0; guard < 10 && phase(logic) !== 'show'; guard++) {
    if (phase(logic) === 'draw') for (let s = 0; s < 2; s++) logic.input(s, { a: 'done' });
    else for (let s = 0; s < 2; s++) logic.input(s, { a: 'txt', t: `more from p${s}` });
  }
  assert.equal(phase(logic), 'show');
  const owners = new Set<number>();
  for (let i = 0; i < 1000 && !logic.done; i++) {
    owners.add(view(logic, 0).sh!.o);
    logic.tick();
  }
  assert.ok(logic.done);
  assert.deepEqual([...owners].sort(), [0, 1, 2, 3], "the leavers' chains are shown too");
  assert.ok(logic.standings().some((s) => s.detail?.includes('left')));
  // Fewer than two players left ends the match at once.
  const two = start(3, {}, 2).logic;
  two.drop(1);
  assert.equal(two.done, false);
  two.drop(0);
  assert.equal(two.done, true);
  assert.equal(two.standings().length, 3);
  // Latecomers watch.
  assert.equal(start(3).logic.addPlayer!({ slot: 5, nick: 'late', bot: false }), false);
});

test('chain: every phase has a timer, so an idle table still finishes', () => {
  for (const n of [3, 6]) {
    const { logic } = start(n, {}, n);
    let ticks = 0;
    const phases = new Set<string>();
    while (!logic.done && ticks < 30 * 60 * SEC) {
      phases.add(phase(logic));
      logic.tick();
      ticks++;
    }
    assert.ok(logic.done, 'finished with nobody touching anything');
    assert.deepEqual([...phases].sort(), ['desc', 'draw', 'show', 'write'].filter((p) => n > 2 || p !== 'desc').sort());
    assert.ok(ticks < 15 * 60 * SEC, `${n} idle players: ${ticks / SEC}s`);
    // Nobody wrote anything, so every chain opened with a random prompt from the pack.
    for (const ch of inner(logic).chains) assert.ok(ch.entries[0]!.auto && EVERYDAY.includes(ch.entries[0]!.text));
    assert.equal(new Set(inner(logic).chains.map((c) => c.entries[0]!.text)).size, n, 'no prompt dealt twice');
  }
});

test('chain: the same seed plays the same match', () => {
  const run = () => {
    const { logic } = start(5, { pack: 'adult' }, 42);
    const frames: string[] = [];
    for (let i = 0; i < 3000 && !logic.done; i++) {
      if (i % 50 === 0) frames.push(JSON.stringify([0, 3, null].map((s) => logic.view(s))));
      if (i === 30) logic.input(1, { a: 'txt', t: 'one real prompt' });
      logic.tick();
    }
    return frames;
  };
  assert.deepEqual(run(), run());
});

test('chain: prompt packs are big enough, short enough, and 18+ only when picked', () => {
  for (const [id, pack] of Object.entries(PACKS)) {
    assert.ok(pack.length >= 40, `${id} has ${pack.length}`);
    assert.equal(new Set(pack).size, pack.length, `${id} has repeats`);
    for (const p of pack) {
      assert.ok(p.length <= MAX_TEXT, `too long: ${p}`);
      assert.equal(tidy(p), p, `not tidy: ${p}`);
      assert.ok([...p].every((ch) => safeChar(ch) === ch), `unsafe glyph in ${p}`);
    }
  }
  assert.ok(DESI.includes('uncle dancing at a wedding') && DESI.includes('an auto rickshaw on the moon'));
  const adult = new Set(ADULT);
  const dealt = (pack: string) => {
    const { logic, feed } = start(6, { pack }, 8);
    for (let i = 0; i < 46 * SEC; i++) logic.tick();
    return { texts: inner(logic).chains.map((c) => c.entries[0]!.text), feed, tag: view(logic, 0).a };
  };
  const off = dealt('everyday');
  assert.ok(off.texts.every((t) => !adult.has(t)) && !off.tag && !off.feed.some((l) => l.includes('18+')));
  const on = dealt('adult');
  assert.ok(on.texts.every((t) => adult.has(t)), '18+ pack deals 18+ prompts');
  assert.ok(on.tag === 1 && on.feed.some((l) => l.includes('18+')), 'and says so to the table');
  assert.ok(dealt('desi').texts.every((t) => DESI.includes(t)));
});

// ---- the client ----

function ctxFor(players: Player[], me: number | null, now: number, color = true): ViewCtx {
  return { me, players, nick: (s) => players.find((p) => p.slot === s)?.nick ?? '?', color, now };
}

/** A view for every phase, from a 4-player match (with a pending line and a seat that is done). */
function framesOfEveryPhase(arena: { cols: number; rows: number }) {
  const n = 4;
  const { logic, players } = start(n, { pack: 'desi' }, 21, arena);
  const out: { label: string; slot: number | null; v: ChainView }[] = [];
  const grab = (label: string) => {
    for (const slot of [0, 1, null]) out.push({ label, slot, v: view(logic, slot) });
  };
  grab('write');
  logic.input(1, { a: 'txt', t: 'grandma on a skateboard' });
  grab('write, one sent');
  for (let s = 0; s < n; s++) logic.input(s, { a: 'txt', t: PROMPT(s) });
  for (let s = 0; s < n; s++) scribble(logic, s, 4);
  logic.input(0, { a: 'shape', k: 'oval' });
  logic.input(0, { a: 'mv', d: 7, n: 4 });
  logic.input(1, { a: 'done' });
  grab('draw');
  for (let s = 0; s < n; s++) if (s !== 1) logic.input(s, { a: 'done' });
  grab('describe');
  logic.input(0, { a: 'txt', t: 'a squid at a disco' });
  grab('describe, one sent');
  playThrough(logic, n);
  const kinds = new Set<string>();
  for (let i = 0; i < 2000 && !logic.done; i++) {
    const k = view(logic, 0).sh!.k;
    if (!kinds.has(k)) {
      kinds.add(k);
      logic.input(2, { a: 'like' });
      grab(`showcase ${k}`);
    }
    logic.tick();
  }
  grab('over');
  return { out, players, kinds };
}

/** A canvas that notes every glyph handed to it that the terminal could not show (it would become '?'). */
class StrictCanvas extends Canvas {
  readonly bad: string[] = [];
  override text(x: number, y: number, s: string, fg = -1, bg = -1, at = 0, maxW = Infinity): number {
    for (const ch of s) if (ch !== '\t' && safeChar(ch) !== ch) this.bad.push(ch);
    return super.text(x, y, s, fg, bg, at, maxW);
  }
  override put(x: number, y: number, ch: string, fg: number, bg: number, at: number): void {
    if (safeChar(ch) !== ch) this.bad.push(ch);
    super.put(x, y, ch, fg, bg, at);
  }
}

test('chain: every screen draws at 80x24 and 120x36, fits, and uses only safe glyphs', () => {
  for (const arena of [{ cols: 80, rows: 24 }, { cols: 120, rows: 36 }]) {
    const { out, players, kinds } = framesOfEveryPhase(arena);
    assert.deepEqual([...kinds].sort(), ['cap', 'pic', 'recap', 'card'].sort());
    for (const { label, slot, v } of out) {
      for (const [w, h] of [[80, 24], [120, 36]] as const) {
        for (const color of [true, false]) {
          for (const now of [0, 10_000]) {
            const client = chainGame.client();
            const ctx = ctxFor(players, slot, now, color);
            const c = new StrictCanvas(w, h);
            client.draw(c, v, ctx);
            const text = c.lines().join('\n');
            assert.deepEqual(c.bad, [], `${label} at ${w}x${h}: drew glyphs a terminal cannot show\n${text}`);
            for (const ch of c.ch) assert.equal(safeChar(ch), ch);
            assert.ok(text.trim().length > 0);
            client.help(v, ctx);
            client.status!(v, ctx);
            client.scoreboard!(v, ctx);
            client.prompt!(v, ctx);
          }
        }
      }
      // The board fits the space the arcade gives it: the whole screen minus a header and a footer row
      // (and minus the 31-column side panel on a wide screen).
      const client = chainGame.client();
      const availW = arena.cols >= 110 ? arena.cols - 31 : arena.cols;
      const m = client.measure(v, availW, arena.rows - 2);
      assert.ok(m, `${label} fits ${arena.cols}x${arena.rows}`);
      assert.ok(m!.w <= availW && m!.h <= arena.rows - 2);
      const need = client.need(v);
      assert.ok(need.w <= m!.w && need.h <= m!.h, 'need() is no more than measure() gives');
      assert.equal(client.measure(v, need.w - 1, need.h), null, 'and measure() is honest about the minimum');
    }
  }
});

test('chain: the client asks for text only when typing is the task, and keys map sensibly', () => {
  const { out, players } = framesOfEveryPhase({ cols: 80, rows: 24 });
  const pick = (label: string, slot: number | null) => out.find((x) => x.label === label && x.slot === slot)!.v;
  const c = chainGame.client();
  const me = (slot: number | null, now = 50_000) => ctxFor(players, slot, now);
  assert.equal(c.prompt!(pick('write', 0), me(0)), 'your prompt');
  assert.equal(c.prompt!(pick('write, one sent', 1), me(1)), 'change your prompt');
  assert.equal(c.prompt!(pick('write', null), me(null)), null, 'spectators do not type');
  assert.equal(c.prompt!(pick('draw', 0), me(0)), null, 'drawing keys go to the canvas');
  assert.match(String(c.prompt!(pick('describe', 0), me(0))), /what is it|another way/);
  assert.deepEqual(c.submit!('x'.repeat(80), pick('write', 0), me(0)), { a: 'txt', t: 'x'.repeat(MAX_TEXT) });
  // Drawing: paint keys, Enter = done; Esc cancels the pending ring instead of leaving.
  const draw = pick('draw', 0);
  c.draw(new Canvas(80, 24), draw, me(0, 1000));
  assert.equal(c.key(key('right'), draw, me(0, 1100)), null, 'keys right after the round opens are swallowed');
  assert.deepEqual(c.key(key('right'), draw, me(0, 5000)), { a: 'mv', d: 1 });
  assert.deepEqual(c.key(key('enter'), draw, me(0, 5000)), { a: 'done' });
  assert.deepEqual(c.key({ ...key('enter'), meta: true }, draw, me(0, 5000)), { a: 'done' }, 'an Enter typed right after Esc arrives as meta+Enter');
  assert.equal(c.key({ ...key('f'), meta: true }, draw, me(0, 5000)), undefined, 'other Alt keys are not drawing keys');
  assert.deepEqual(c.key(ESC, draw, me(0, 5000)), { a: 'cancel' }, 'Esc with a shape pending is the game\'s');
  assert.match(c.help(draw, me(0)), /Esc cancels/);
  const plain = pick('draw', 1);
  assert.equal(c.key(ESC, plain, me(1, 5000)), undefined, 'otherwise Esc opens the leave dialog');
  assert.equal(c.key(key('t'), plain, me(1, 5000)), undefined, 'T still opens chat');
  assert.equal(c.key(key('right'), pick('draw', null), me(null, 5000)), undefined);
  // Showcase: Space likes, only the host's Enter skips.
  const show = out.filter((x) => x.label.startsWith('showcase') && x.v.sh?.k === 'cap');
  const host = show.find((x) => x.slot === 0)!.v;
  const guest = show.find((x) => x.slot === 1)!.v;
  assert.equal(host.hs, 1);
  assert.equal(guest.hs, undefined);
  assert.deepEqual(c.key(key('enter'), host, me(0)), { a: 'next' });
  assert.equal(c.key(key('enter'), guest, me(1)), undefined);
  const likeable = guest.sh!.f![2] === 0;
  assert.deepEqual(c.key(key('space'), guest, me(1)), likeable ? { a: 'like' } : null);
  assert.match(c.help(host, me(0)), /Enter next/);
});

test('chain: hostile frames never crash the client', () => {
  const c = chainGame.client();
  const players: Player[] = [{ slot: 0, nick: 'a', bot: false }];
  const ctx = ctxFor(players, 0, 0);
  const frames: unknown[] = [
    null, 42, 'frame', [], {}, { ph: 'draw' }, { ph: 'bogus', sc: [], cw: 76, ch: 32 },
    { ph: 'draw', sc: [], cw: 1e9, ch: 32 }, { ph: 'draw', sc: [], cw: 76, ch: 33 },
    { ph: 'draw', sc: [[0, 'x', null, 1e99]], cw: 76, ch: 32, st: -5, S: 1e9, t: NaN, T: -1, tx: { evil: 1 }, px: 'zz,99999999,f', cur: [1e9, -1e9, 'x', 9e9, NaN, 3, 4, 99] },
    { ph: 'desc', sc: [], cw: 76, ch: 32, px: 'f'.repeat(200_000), rw: 1, tx: '\x1b[2J' },
    { ph: 'show', sc: 'nope', cw: 76, ch: 32 },
    { ph: 'draw', sc: [], cw: 76, ch: 32, t: 999, T: 1, tx: 'x', px: '', cur: [] }, // more time left than the round lasts
    { ph: 'show', sc: [], cw: 76, ch: 32, t: 3600, T: 1, sh: { k: 'pic', i: 99, I: 1, p: [0, ''] } },
    { ph: 'show', sc: [], cw: 76, ch: 32, sh: { k: 'cap', q: [null, 5], p: [0, 7], d: ['x'], f: 'no', r: 'no' } },
    { ph: 'show', sc: [], cw: 76, ch: 32, sh: { k: 'recap', r: [[0, 1], 'junk', [1e9, 7, { a: 1 }]], n: -5, c: 1e9, C: -1 } },
    { ph: 'show', sc: [], cw: 76, ch: 32, sh: { k: 'card', d: [3, 'x'.repeat(10_000), 1], q: [2, '日本語😀'] } },
    { ph: 'write', sc: [[0, 1, 0]], cw: 40, ch: 20, my: 'é'.repeat(300), pk: '__proto__' },
  ];
  for (const f of frames) {
    for (const [w, h] of [[80, 24], [120, 36], [10, 4]] as const) c.draw(new Canvas(w, h), f, ctx);
    c.measure(f, 80, 22);
    c.need(f);
    c.help(f, ctx);
    c.status!(f, ctx);
    c.scoreboard!(f, ctx);
    c.prompt!(f, ctx);
    c.key(key('space'), f, ctx);
    c.key(ESC, f, ctx);
    c.key(key('enter'), f, ctx);
  }
});
