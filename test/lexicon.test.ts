import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Canvas, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { AUTO, PTS, answers, blanked, canon, judge, ladder, lexiconGame, marked, pattern, streakBonus, worth, type Clue, type LexView, type Mode } from '../src/games/lexicon.js';
import { LEVELS, byLevel, lexicon, lookup, type Entry } from '../src/games/lexicon-words.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';
import type { Key } from '../src/games/term/keys.js';
import { ChatNode } from '../src/core/node.js';
import { createIdentity } from '../src/crypto/identity.js';
import { TrustStore } from '../src/core/trust.js';
import { History } from '../src/core/history.js';
import { Tui } from '../src/ui/tui.js';
import { fakeTty, KEY, until as untilScreen } from './vt.js';

// Lexicon: the answer rules (spellings, word forms, near misses, words that
// mean the same), the hint ladder and scoring, the word list, a scripted match
// in every mode, what each seat may see, bots, people arriving and leaving,
// hostile input and frames, the keys, drawing every phase, and a full match
// through the real chat UI.

const SEC = 1000 / 100; // ticks per second

interface Seat {
  slot: number;
  score: number;
  gain: number;
  solved: boolean;
  missed: boolean;
  passed: boolean;
  playing: boolean;
  out: boolean;
  pick: number;
  bought: number;
  streak: number;
  played: number;
  finds: number;
  tries: { w: string; r: number }[];
}
interface G {
  entry: Entry;
  phase: string;
  round: number;
  mode: Mode;
  clue: Clue;
  seats: Seat[];
  steps: string[];
  start: string[];
  opts: Entry[];
  ans: number;
  auto: number;
  makeOptions(e: Entry): void;
}

function start(n: number, settings: Settings = {}, seed = 1, bots = 0) {
  const st: Settings = {};
  for (const s of lexiconGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const players: Player[] = Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: i >= n - bots }));
  const feed: string[] = [];
  const logic = lexiconGame.create({ players, settings: st, arena: { cols: 80, rows: 24 }, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, players, feed, g: logic as unknown as G };
}

const view = (logic: GameLogic, slot: number | null) => logic.view(slot) as LexView;
const seat = (g: G, slot: number) => g.seats.find((s) => s.slot === slot)!;
const guess = (logic: GameLogic, slot: number, w: string) => logic.input(slot, { a: 'g', w });

/** Tick until `pred` holds (or the match ends). */
function until(logic: GameLogic, pred: () => boolean, maxSecs = 3600): void {
  for (let i = 0; i < maxSecs * SEC && !pred() && !logic.done; i++) logic.tick();
}

/** Start the next word's play with a word of our choosing. */
function playWith(logic: GameLogic, g: G, word: string): Entry {
  until(logic, () => g.phase === 'count');
  const e = lookup(word);
  assert.ok(e, `${word} is in the word list`);
  g.entry = e;
  const lad = ladder(g.mode, g.clue, e);
  g.start = lad.start;
  g.steps = lad.steps;
  g.makeOptions(e);
  until(logic, () => g.phase === 'play');
  return e;
}

function ctxFor(players: Player[], me: number | null, now = 0, color = true): ViewCtx {
  return { me, players, nick: (s) => players.find((p) => p.slot === s)?.nick ?? `P${s + 1}`, color, now };
}

const key = (name: string, mods: Partial<Key> = {}): Key => ({ name, ch: name.length === 1 ? name : '', ctrl: false, meta: false, shift: false, ...mods });

function assertSane(c: Canvas, label: string): void {
  for (let i = 0; i < c.ch.length; i++) {
    assert.ok(c.fg[i]! >= -1 && c.fg[i]! <= 15 && c.bg[i]! >= -1 && c.bg[i]! <= 15, `${label}: color out of range at ${i}`);
    assert.equal(safeChar(c.ch[i]!), c.ch[i], `${label}: unsafe glyph ${JSON.stringify(c.ch[i])}`);
  }
  // '?' is the hint key, so it appears in the instructions; anywhere else it
  // would be a glyph the canvas had to replace.
  for (const row of c.lines()) assert.ok(!row.replace(/\? (?=\+ Enter|drops|gives|for a hint|takes)/g, '').includes('?'), `${label}: only glyphs the canvas allows: ${row}`);
}

// ---- the rules ----

test('lexicon: British and American spellings, word forms and the sentence form all count', () => {
  assert.equal(canon('Colour'), canon('color'));
  assert.equal(canon('realise'), canon('realize'));
  assert.equal(canon('realisation'), canon('realization'));
  assert.equal(canon('analyse'), canon('analyze'));
  assert.equal(canon('centre'), canon('center'));
  assert.equal(canon('defence'), canon('defense'));
  assert.equal(canon('dialogue'), canon('dialog'));
  assert.equal(canon('travelled'), canon('traveled'));
  assert.equal(canon('behaviour'), canon('behavior'));
  assert.notEqual(canon('filled'), canon('filed'), 'only the -elled spelling is folded');
  const abate = lookup('abate')!;
  for (const g of ['abate', 'ABATE', ' abated ', 'abates', 'abating']) assert.equal(judge(abate, g), 'right', g);
  const candour = lookup('candour')!;
  assert.equal(judge(candour, 'candor'), 'right', 'American spelling of a British headword');
  const procrastinate = lookup('procrastinate')!;
  assert.equal(judge(procrastinate, 'procrastinated'), 'right');
  assert.equal(judge(lookup('admit')!, 'admitted'), 'right', 'doubled consonant');
  assert.equal(judge(lookup('bury')!, 'buried'), 'right');
  assert.equal(judge(lookup('dilemma')!, 'dilemmas'), 'right', 'a plural noun');
  // the sentence's own form, even an odd one, is accepted
  for (const e of lexicon()) assert.ok(answers(e).has(canon(marked(e.ex))), `${e.word}: the sentence's "${marked(e.ex)}" counts`);
});

test('lexicon: near misses, words that mean the same, and plain wrong guesses', () => {
  const e = lookup('ubiquitous')!;
  assert.equal(judge(e, 'ubiquitus'), 'close');
  assert.equal(judge(e, 'ubikwitous'), 'close', 'two letters off a long word');
  assert.equal(judge(e, 'omnipresent'), 'same', 'one of its listed similar words');
  assert.equal(judge(e, 'rare'), 'no');
  assert.equal(judge(e, ''), 'no');
  const ab = lookup('abundant')!;
  assert.equal(judge(ab, 'plentiful'), 'same');
  assert.equal(judge(ab, 'ample'), 'same');
  // A word whose own entry lists the answer as similar counts as "same" too,
  // even when the answer's entry doesn't list it back.
  const bounty = lookup('bountiful')!;
  assert.ok(bounty.syn.includes('abundant') && !ab.syn.includes('bountiful'));
  assert.equal(judge(ab, 'bountiful'), 'same');
  assert.equal(judge(lookup('brave')!, 'brav'), 'close');
  assert.equal(judge(lookup('brave')!, 'grave'), 'close', 'a letter off reads as a spelling slip');
  assert.equal(judge(lookup('brave')!, 'bravely'), 'no', 'another word, even one built on it');
  const { logic, g } = start(1, {}, 30);
  playWith(logic, g, 'naive');
  guess(logic, 0, 'Naïve!');
  assert.ok(seat(g, 0).solved, 'accents and punctuation fold away');
});

test('lexicon: the gap, the pattern of hinted letters, worth and streaks', () => {
  assert.equal(marked('The storm finally {abated} after midnight.'), 'abated');
  assert.equal(blanked('The storm finally {abated} after midnight.'), 'The storm finally {______} after midnight.');
  assert.equal(blanked('It {is} so.'), 'It {____} so.', 'never shorter than four');
  assert.equal(pattern('ubiquitous', []), '__________');
  assert.equal(pattern('ubiquitous', ['first']), 'u_________');
  assert.equal(pattern('ubiquitous', ['first', 'last', 'mid']), 'u____i___s');
  assert.equal(worth('type', 0, 45, 0), PTS.find + PTS.speed);
  assert.equal(worth('type', 45, 45, 0), PTS.find);
  assert.equal(worth('pick', 0, 45, 0), PTS.pick + PTS.speed / 2);
  assert.equal(worth('type', 0, 45, 2), PTS.find + PTS.speed - 2 * PTS.hint);
  assert.equal(worth('pick', 45, 45, 9), 10, 'never below ten');
  for (let s = 0; s < 45; s++) assert.ok(worth('type', s, 45, 0) >= worth('type', s + 1, 45, 0), 'the sooner, the more');
  assert.deepEqual([1, 2, 3, 6, 9].map(streakBonus), [0, 10, 20, 50, 50]);
});

test('lexicon: the hint ladder for every way of playing', () => {
  const e = lookup('ubiquitous')!;
  assert.deepEqual(ladder('type', 'both', e), { start: ['def', 'ex'], steps: ['first', 'syn', 'last', 'mid'] });
  assert.deepEqual(ladder('type', 'meaning', e), { start: ['def'], steps: ['ex', 'first', 'syn', 'last'] });
  assert.deepEqual(ladder('type', 'sentence', e), { start: ['ex'], steps: ['def', 'first', 'syn', 'last'] });
  assert.deepEqual(ladder('pick', 'both', e), { start: ['def', 'ex'], steps: ['cut', 'cut'] });
  assert.deepEqual(ladder('pick', 'sentence', e), { start: ['ex'], steps: ['def', 'cut', 'cut'] });
  assert.deepEqual(ladder('meaning', 'both', e), { start: ['ex'], steps: ['syn', 'cut', 'cut'] });
  assert.deepEqual(ladder('meaning', 'meaning', e), { start: [], steps: ['ex', 'syn', 'cut', 'cut'] });
  const shrug = lookup('shrug')!;
  assert.deepEqual(ladder('type', 'both', shrug).steps, ['first', 'last'], 'no similar word, too short for a middle letter');
  for (const mode of ['type', 'pick', 'meaning'] as const)
    for (const clue of ['both', 'meaning', 'sentence'] as const) for (const x of lexicon().slice(0, 300)) assert.ok(ladder(mode, clue, x).steps.length <= AUTO.length);
});

// ---- the word list ----

test('lexicon: a big, well-formed word list in four levels', () => {
  const all = lexicon();
  assert.ok(all.length >= 2800, `${all.length} words`);
  for (let lv = 0; lv < 4; lv++) assert.ok(byLevel(lv).length >= 400, `${LEVELS[lv]}: ${byLevel(lv).length} words`);
  assert.equal(new Set(all.map((e) => e.word)).size, all.length, 'no word twice');
  const pos = new Set(all.map((e) => e.pos));
  assert.deepEqual([...pos].sort(), ['a', 'n', 'r', 'v'], 'nouns, verbs, adjectives and adverbs');
  for (const e of all) {
    assert.match(e.word, /^[a-z]{3,16}$/, e.word);
    assert.ok(e.def.length >= 8 && e.def.length <= 120, `${e.word}: meaning length`);
    const stem = e.word.length < 5 ? e.word : e.word.slice(0, Math.max(4, e.word.length - 2));
    assert.ok(!new RegExp(`\\b${stem}`, 'i').test(e.def), `${e.word}: the meaning gives it away`);
    assert.equal((e.ex.match(/\{[^{}]*\}/g) ?? []).length, 1, `${e.word}: the example marks the word once`);
    assert.ok(!new RegExp(`\\b${stem}`, 'i').test(e.ex.replace(/\{[^{}]*\}/, ' ')), `${e.word}: the example uses it only in braces`);
    assert.ok(e.ex.length <= 150 && /[.!?]["”]?$/.test(e.ex), `${e.word}: a full sentence`);
    assert.ok(!e.syn.includes(e.word) && !e.ant.includes(e.word), `${e.word}: not its own synonym`);
    for (const w of [...e.syn, ...e.ant]) assert.match(w, /^[a-z][a-z -]*[a-z]$/, `${e.word}: "${w}"`);
    assert.ok(!/[`$\\]/.test(e.def + e.ex), `${e.word}: nothing that breaks the template`);
    assert.equal(lookup(e.word), e);
  }
  assert.equal(lookup('qwertyuiop'), undefined);
});

// ---- a match ----

test('lexicon: a scripted type-mode match — notes, finds, first bonus, streaks, word card, standings', () => {
  const { logic, g, feed } = start(3, { rounds: 10, time: 45, level: 'intermediate' }, 6);
  assert.equal(view(logic, 0).ph, 'count');
  const e = playWith(logic, g, 'abundant');
  guess(logic, 0, 'plentiful');
  assert.match(view(logic, 0).me!.nt![1], /PLENTIFUL means much the same/);
  guess(logic, 0, 'abundent');
  assert.match(view(logic, 0).me!.nt![1], /ABUNDENT is close/);
  guess(logic, 0, 'candid');
  assert.match(view(logic, 0).me!.nt![1], /CANDID means "honest and direct/, 'a wrong word from the list teaches its meaning');
  guess(logic, 0, 'zzzz');
  assert.match(view(logic, 0).me!.nt![1], /not it — the word has 8 letters/);
  guess(logic, 0, 'candid');
  assert.match(view(logic, 0).me!.nt![1], /already tried CANDID/);
  assert.deepEqual(view(logic, 0).me!.tr, [['plentiful', 2], ['abundent', 1], ['candid', 0], ['zzzz', 0]]);
  assert.equal(view(logic, 1).ps.find((r) => r.s === 0)!.n, 4, 'others see only how many tries');
  until(logic, () => false, 9);
  guess(logic, 1, 'Abundant');
  const p1 = worth('type', 9, 45, 0) + PTS.first;
  assert.equal(seat(g, 1).score, p1, 'found at 0:09, first');
  assert.ok(feed.includes('p1 found it in 0:09 — first!'));
  assert.equal(view(logic, 1).wd, e.word, 'a finder may see the word');
  assert.equal(view(logic, 1).pt, e.word);
  assert.equal(view(logic, 0).wd, undefined, 'the others may not');
  guess(logic, 2, 'abundant');
  assert.equal(seat(g, 2).score, worth('type', 9, 45, 0), 'second finder: no first bonus');
  logic.input(0, { a: 'x' }); // p0 passes: everyone is done
  assert.ok(view(logic, 0).t <= 2, 'the round wraps up at once');
  until(logic, () => g.phase === 'reveal');
  const card = view(logic, 0);
  assert.equal(card.wd, 'abundant');
  assert.equal(card.df, e.def);
  assert.equal(card.ex, e.ex, 'the full sentence, word in braces');
  assert.equal(card.sy, e.syn.join(', '));
  assert.equal(card.an, e.ant.join(', '));
  assert.ok(card.ps.find((r) => r.s === 0)!.f & 2 && card.ps.find((r) => r.s === 0)!.f & 128, 'p0 passed and missed');
  assert.ok(feed.some((l) => /^word 1: ABUNDANT — 2 of 3 got it$/.test(l)));
  // Next word: a streak bonus for the repeat finders.
  playWith(logic, g, 'candid');
  guess(logic, 1, 'candid');
  assert.equal(seat(g, 1).streak, 2);
  assert.equal(seat(g, 1).score, p1 + worth('type', 0, 45, 0) + PTS.first + PTS.streak);
  assert.equal(seat(g, 0).streak, 0, 'a miss breaks the run');
  // Play out the rest; the standings and the summary make sense.
  until(logic, () => logic.done, 60 * 60);
  assert.ok(logic.done);
  const st = logic.standings();
  assert.equal(st[0]!.slot, 1);
  assert.match(st[0]!.detail ?? '', /^2\/10 words · best streak 2$/);
  const sum = logic.summary!();
  assert.match(sum[0]!, /^10 words · \d+ of 30 answers right/);
  assert.ok(sum.some((l) => /^word wizard: p1 got 2 of 10$/.test(l)));
  assert.ok(sum.some((l) => l.startsWith('words to remember: abundant, candid')));
});

test("lexicon: nobody sees the word, the right answer or anyone else's guesses before the reveal", () => {
  for (const mode of ['type', 'pick', 'meaning'] as const) {
    const { logic, g } = start(4, { mode, level: 'advanced' }, 7);
    until(logic, () => g.phase === 'play');
    const e = g.entry;
    const secret = (s: number | null) => {
      const v = view(logic, s);
      const blob = JSON.stringify(v);
      return { v, blob };
    };
    for (const s of [null, 0, 1, 2, 3]) {
      const { v, blob } = secret(s);
      assert.equal(v.ans, undefined, `${mode}: the right answer stays on the host`);
      if (mode !== 'meaning') {
        assert.ok(!new RegExp(`\\b${e.word}\\b`, 'i').test(blob.replace(/"op":\[[^\]]*\]/, '')), `${mode}: seat ${s} must not see the word`);
        assert.ok(!new RegExp(`\\b${marked(e.ex)}\\b`, 'i').test(blob.replace(/"op":\[[^\]]*\]/, '')), `${mode}: nor its form in the sentence`);
      } else {
        assert.equal(v.wd, e.word, 'picking the meaning starts from the word');
        assert.equal(v.df, undefined, 'but not its meaning, outside the options');
      }
    }
    if (mode === 'type') {
      guess(logic, 0, 'secretguess');
      guess(logic, 1, e.word);
      for (const s of [null, 2, 3]) {
        const { v, blob } = secret(s);
        assert.ok(!blob.includes('secretguess'), 'tries stay private');
        assert.equal(v.wd, undefined);
        assert.equal(v.me?.tr.length ?? 0, 0);
      }
      assert.equal(secret(1).v.wd, e.word);
    } else {
      const right = g.ans;
      logic.input(0, { a: 'p', i: right });
      logic.input(1, { a: 'p', i: (right + 1) % 4 });
      for (const s of [null, 2, 3]) {
        const { v } = secret(s);
        const r0 = v.ps.find((r) => r.s === 0)!;
        const r1 = v.ps.find((r) => r.s === 1)!;
        assert.equal(r0.f & 64, 64, 'others see that p0 answered');
        assert.equal(r0.f & 1, 0, 'not whether p0 was right');
        assert.equal(r1.f & 2, 0, 'nor whether p1 was wrong');
        assert.equal(r0.pk, undefined, 'nor what they picked');
        assert.equal(r0.g, undefined, 'and no points land yet');
      }
      assert.equal(secret(0).v.me!.pk, right, 'you see your own pick');
      assert.equal(secret(0).v.ans, undefined, 'but not yet whether it was right');
    }
    until(logic, () => g.phase === 'reveal');
    for (const s of [null, 0, 2]) {
      const { v } = secret(s);
      assert.equal(v.wd, e.word, `${mode}: the word card shows the word`);
      if (mode !== 'type') assert.equal(v.ans, g.ans);
    }
  }
});

test('lexicon: hints arrive on the clock; an early one costs points and helps only you', () => {
  const { logic, g } = start(2, { time: 60, clue: 'meaning' }, 8);
  playWith(logic, g, 'ubiquitous');
  assert.deepEqual(g.steps, ['ex', 'first', 'syn', 'last']);
  let v = view(logic, 0);
  assert.equal(v.ex, undefined, 'meaning first: no sentence yet');
  assert.equal(v.hl, 0);
  assert.equal(v.nx, Math.round(AUTO[0] * 60));
  logic.input(0, { a: 'h' });
  v = view(logic, 0);
  assert.equal(v.hl, 1);
  assert.equal(v.ex, blanked(g.entry.ex), 'the sentence, with a gap');
  assert.equal(v.me!.wv, worth('type', 0, 60, 1), 'worth twenty less');
  assert.equal(view(logic, 1).ex, undefined, 'the other player still waits');
  assert.match(v.me!.nt![1], /hint: a sentence \(−20\)/);
  until(logic, () => g.auto === 1);
  assert.equal(view(logic, 1).hl, 1, 'the first automatic hint');
  assert.equal(view(logic, 0).hl, 2, 'you stay one ahead');
  assert.equal(view(logic, 0).pt, 'u_________');
  for (let i = 0; i < 5; i++) logic.input(0, { a: 'h' });
  assert.equal(view(logic, 0).hl, 4, 'no further than the ladder');
  assert.equal(seat(g, 0).bought, 3);
  assert.match(view(logic, 0).me!.nt![1], /no more hints/);
  assert.equal(view(logic, 0).sy, 'omnipresent');
  assert.equal(view(logic, 0).pt, 'u________s');
  guess(logic, 0, 'ubiquitous');
  assert.equal(seat(g, 0).score, worth('type', 15, 60, 3) + PTS.first, 'found at 0:15 with three hints paid for');
  // At the end of the clock every hint has come out for everyone.
  until(logic, () => g.phase === 'reveal');
  assert.equal(g.auto, 4);
});

test('lexicon: pick modes — one answer each, drops hit only wrong answers, points land at the reveal', () => {
  const { logic, g, players } = start(3, { mode: 'pick', time: 30 }, 9);
  until(logic, () => g.phase === 'play');
  assert.equal(g.opts.length, 4);
  assert.ok(g.opts[g.ans] === g.entry);
  assert.equal(new Set(g.opts.map((o) => o.word)).size, 4);
  for (const o of g.opts) if (o !== g.entry) assert.equal(o.pos, g.entry.pos, 'wrong answers are the same part of speech');
  for (const o of g.opts) if (o !== g.entry) assert.ok(!g.entry.syn.includes(o.word) && !o.syn.includes(g.entry.word), 'and never a synonym');
  logic.input(0, { a: 'h' });
  logic.input(0, { a: 'h' });
  const cut = view(logic, 0).cut!;
  assert.equal(cut.length, 2);
  assert.ok(!cut.includes(g.ans), 'the right answer is never dropped');
  assert.equal(view(logic, 1).cut, undefined, 'only for the one who asked');
  logic.input(0, { a: 'p', i: cut[0] });
  assert.equal(seat(g, 0).pick, -1, 'a dropped answer cannot be picked');
  until(logic, () => false, 5);
  logic.input(1, { a: 'p', i: g.ans });
  logic.input(1, { a: 'p', i: (g.ans + 1) % 4 });
  assert.equal(seat(g, 1).pick, g.ans, 'one answer only');
  assert.equal(seat(g, 1).score, 0, 'no points until the reveal');
  logic.input(0, { a: 'p', i: g.ans });
  logic.input(2, { a: 'p', i: [0, 1, 2, 3].find((i) => i !== g.ans)! });
  assert.ok(view(logic, 0).t <= 2, 'everyone answered: on to the reveal');
  until(logic, () => g.phase === 'reveal');
  assert.equal(seat(g, 1).score, worth('pick', 5, 30, 0) + PTS.first, 'first right answer');
  assert.equal(seat(g, 0).score, worth('pick', 5, 30, 2), 'two hints paid for');
  assert.equal(seat(g, 2).score, 0);
  const v = view(logic, 2);
  assert.equal(v.ans, g.ans);
  assert.equal(v.ps.find((r) => r.s === 2)!.pk, (g.ans === 0 ? 1 : 0));
  assert.ok(v.ps.find((r) => r.s === 1)!.f & 16, 'the first to get it is marked');
  // The reveal draws who picked what.
  const c = new Canvas(76, 22);
  lexiconGame.client().draw(c, v, ctxFor(players, 2));
  assert.match(c.lines().join('\n'), /p1 √/);
  assert.match(c.lines().join('\n'), new RegExp(`you × ${g.opts[v.ps.find((r) => r.s === 2)!.pk!]!.word}`));
});

test('lexicon: the word card waits for everyone to press Enter, bots never hold it up', () => {
  const { logic, g } = start(3, { time: 30 }, 10, 1);
  until(logic, () => g.phase === 'reveal');
  const t0 = view(logic, 0).t;
  logic.input(0, { a: 'n' });
  for (let i = 0; i < 3 * SEC; i++) logic.tick();
  assert.equal(g.phase, 'reveal', 'one human still reading');
  assert.ok(view(logic, 1).ps.find((r) => r.s === 0)!.f & 32, 'everyone sees who is ready');
  logic.input(1, { a: 'n' });
  logic.tick();
  logic.tick();
  assert.equal(g.phase, 'count', 'all humans ready: next word');
  assert.ok(t0 > 10);
  // Enter straight away doesn't skip the card before it can be read.
  until(logic, () => g.phase === 'reveal');
  logic.input(0, { a: 'n' });
  logic.input(1, { a: 'n' });
  logic.tick();
  assert.equal(g.phase, 'reveal', 'at least a moment on the card');
  until(logic, () => g.phase !== 'reveal', 3);
  assert.equal(g.phase, 'count');
});

test('lexicon: levels, rising difficulty, mixed modes and fresh words every round', () => {
  for (const [level, lv] of [['everyday', 0], ['intermediate', 1], ['advanced', 2], ['expert', 3]] as const) {
    const { logic, g } = start(1, { level, rounds: 20, time: 30 }, 11);
    const seen = new Set<string>();
    for (let r = 1; r <= 20 && !logic.done; r++) {
      until(logic, () => g.phase === 'play' && g.round === r);
      assert.equal(g.entry.level, lv, `${level}: only ${LEVELS[lv]} words`);
      seen.add(g.entry.word);
      logic.input(0, { a: 'x' });
      until(logic, () => g.phase === 'reveal');
      logic.input(0, { a: 'n' });
    }
    assert.equal(seen.size, 20, `${level}: a fresh word every round`);
  }
  const { logic, g } = start(1, { level: 'rising', mode: 'mix', rounds: 10, time: 30 }, 12);
  const levels: number[] = [];
  const modes: string[] = [];
  for (let r = 1; r <= 10; r++) {
    until(logic, () => g.phase === 'play' && g.round === r);
    levels.push(g.entry.level);
    modes.push(g.mode);
    assert.equal(view(logic, 0).rl, 1);
    if (g.mode === 'type') logic.input(0, { a: 'x' });
    else logic.input(0, { a: 'p', i: 0 });
    until(logic, () => g.phase === 'reveal');
    logic.input(0, { a: 'n' });
  }
  assert.deepEqual(levels, [0, 0, 0, 1, 1, 2, 2, 2, 3, 3], 'everyday to expert');
  assert.deepEqual(modes, ['type', 'pick', 'meaning', 'type', 'pick', 'meaning', 'type', 'pick', 'meaning', 'type']);
});

test('lexicon: bots get easy words more often than hard ones, finish every mode, and replay from a seed', () => {
  const rate = (bots: string, level: string, mode = 'type') => {
    let played = 0;
    let got = 0;
    for (const seed of [1, 2, 3]) {
      const { logic, g } = start(4, { bots, level, mode, rounds: 10 }, seed, 4);
      until(logic, () => false, 60 * 60);
      assert.ok(logic.done, `${bots} ${level} ${mode}: the match finishes`);
      assert.equal(logic.standings().length, 4);
      for (const p of g.seats) {
        played += p.played;
        got += p.finds;
      }
    }
    return got / played;
  };
  const hardEasy = rate('hard', 'everyday');
  const easyExpert = rate('easy', 'expert');
  assert.ok(hardEasy > 0.9, `hard bots, everyday words: ${hardEasy.toFixed(2)}`);
  assert.ok(easyExpert < 0.6, `easy bots, expert words: ${easyExpert.toFixed(2)}`);
  assert.ok(rate('normal', 'advanced') < rate('normal', 'everyday'));
  for (const mode of ['pick', 'meaning', 'mix']) rate('normal', 'rising', mode);
  const run = () => {
    const { logic } = start(4, { mode: 'mix', bots: 'normal' }, 42, 3);
    until(logic, () => false, 60 * 60);
    return JSON.stringify([logic.view(0), logic.view(null), logic.standings(), logic.summary!()]);
  };
  assert.equal(run(), run());
});

test('lexicon: latecomers play from the next word, solo play works, and leaving everyone ends the match', () => {
  const { logic, g } = start(2, {}, 13);
  assert.equal(logic.addPlayer!({ slot: 2, nick: 'early', bot: false }), true);
  assert.equal(seat(g, 2).playing, true, 'arrived in the countdown: dealt in');
  until(logic, () => g.phase === 'play');
  assert.equal(logic.addPlayer!({ slot: 1, nick: 'dupe', bot: false }), false, 'a seat in use');
  assert.equal(logic.addPlayer!({ slot: 3, nick: 'late', bot: false }), true);
  const lv = view(logic, 3);
  assert.ok(lv.ps.find((r) => r.s === 3)!.f & 8, 'marked as waiting');
  guess(logic, 3, g.entry.word);
  assert.equal(seat(g, 3).solved, false, 'no playing until the next word');
  assert.equal(lexiconGame.client().prompt!(lv, ctxFor([], 3)), null, 'so no guess box either');
  for (const s of [0, 1, 2]) guess(logic, s, g.entry.word);
  until(logic, () => g.phase === 'reveal');
  for (const s of [0, 1, 2, 3]) logic.input(s, { a: 'n' });
  until(logic, () => g.phase === 'play');
  assert.equal(seat(g, 3).playing, true, 'dealt in next word');
  // Leaving mid-word: once everyone left is done, the word wraps up.
  logic.drop(0);
  for (const s of [1, 2]) guess(logic, s, g.entry.word);
  assert.notEqual(g.phase, 'reveal');
  logic.drop(3);
  assert.ok(view(logic, 1).t <= 2, 'the last one still looking left');
  guess(logic, 0, 'anything');
  assert.equal(seat(g, 0).tries.length, 0, 'gone: ignored');
  // Down to one: a solo match carries on.
  logic.drop(1);
  assert.ok(!logic.done, 'one player can keep practising');
  logic.drop(2);
  assert.ok(logic.done, 'nobody left');
  assert.equal(view(logic, 2).x, 1);
  assert.equal(logic.standings().length, 4);
  assert.doesNotThrow(() => logic.tick());
  // Gone before the first word was over: no made-up results.
  const short = start(1, {}, 14);
  short.logic.drop(0);
  assert.ok(short.logic.done);
  assert.deepEqual(short.logic.summary!(), ['the match ended before the first word was over']);
  // Never more than twelve.
  const full = start(12, {}, 15);
  assert.equal(full.logic.addPlayer!({ slot: 12, nick: 'thirteenth', bot: false }), false);
  // A solo match plays every word to the end.
  const solo = start(1, { rounds: 10, time: 30 }, 16);
  until(solo.logic, () => false, 60 * 60);
  assert.ok(solo.logic.done);
  assert.equal(solo.g.round, 10);
});

test('lexicon: nothing stalls — an idle table plays every word to the end', () => {
  for (const [n, settings] of [[2, {}], [12, { rounds: 20, time: 90, mode: 'mix' }], [3, { mode: 'meaning', clue: 'meaning' }]] as const) {
    const { logic, g } = start(n, settings, 17);
    until(logic, () => false, 2 * 60 * 60);
    assert.ok(logic.done, 'every phase has a clock');
    assert.equal(g.round, (settings as Settings).rounds ?? 10);
  }
});

test('lexicon: hostile or malformed input is ignored', () => {
  const { logic, g } = start(3, { mode: 'pick' }, 18);
  until(logic, () => g.phase === 'play');
  const snap = () => JSON.stringify([0, 1, 2, null].map((s) => logic.view(s)));
  const before = snap();
  const junk: unknown[] = [
    null, undefined, 42, 'g', [], [{ a: 'p', i: 0 }], {}, { a: 1 }, { a: '__proto__' }, { a: 'constructor' }, { a: 'toString' },
    { a: 'p' }, { a: 'p', i: '1' }, { a: 'p', i: 9 }, { a: 'p', i: -1 }, { a: 'p', i: 1.5 }, { a: 'p', i: NaN }, { a: 'p', i: Infinity }, { a: 'p', i: null },
    { a: 'g', w: 'word' }, { a: 'x' }, { a: 'n' }, { a: 'zz', w: 'x' },
  ];
  for (const d of junk) for (const s of [7, -1, 1.5, NaN]) assert.doesNotThrow(() => logic.input(s as number, d));
  for (const d of junk.slice(0, 19)) for (const s of [0, 1, 2]) assert.doesNotThrow(() => logic.input(s, d));
  assert.equal(snap(), before, 'nothing changed');
  // Type mode: junk guesses don't count as tries, and never crash.
  const t = start(2, {}, 19);
  until(t.logic, () => t.g.phase === 'play');
  for (const w of [5, null, ['x'], { toString: () => 'x' }, 'c'.repeat(100000), 'x'.repeat(61), '\u001b[2J', '     ', '', '123', '!!!']) assert.doesNotThrow(() => t.logic.input(0, { a: 'g', w }));
  assert.equal(seat(t.g, 0).tries.length, 0);
  // Outside play, even a good guess does nothing.
  until(t.logic, () => t.g.phase === 'reveal');
  const vb = JSON.stringify(t.logic.view(0));
  guess(t.logic, 0, t.g.entry.word);
  t.logic.input(0, { a: 'h' });
  t.logic.input(0, { a: 'x' });
  assert.equal(JSON.stringify(t.logic.view(0)), vb);
});

test('lexicon: a frame from a hostile host never crashes or hangs the client', () => {
  const client = lexiconGame.client();
  const players: Player[] = [{ slot: 0, nick: 'a', bot: false }, { slot: 1, nick: 'b\u001b]0;x', bot: false }];
  const ctx = ctxFor(players, 0);
  const big = 'x'.repeat(100000);
  const frames: unknown[] = [
    null, 7, 'x', [], { ph: 'nope', ps: [] }, { ph: 'play' }, { ph: 'play', ps: 'x' },
    { ph: 'play', ps: Array.from({ length: 5000 }, (_, i) => ({ s: i, sc: 1e15, f: -1, n: 1e9, g: 1e9, tm: -5, pk: 99, nk: big })), t: 1e12, T: 0, r: -5, R: 1e9, md: 'zz', lv: 99, df: big, ex: `{${big}`, wd: big, pt: '___', op: Array(100).fill(big), cut: [1e9, -4, 'x'], hk: Array(1000).fill('first'), hl: 1e9, nx: -1, me: { tr: Array(1e4).fill([big, 9]), nt: [1e20, big, 99], wv: 1e9, pk: 77 } },
    { ph: 'play', md: 'type', ps: [{ s: 0, sc: 0, f: 0 }], pt: '____', ln: 4, hk: ['first', 'syn'], hl: 1, nx: 3, df: 'a {meaning}', ex: '{{}}}{{', me: { tr: [['a', 0], [5, 1], null], wv: 100, hb: 0, st: 0 } },
    { ph: 'play', md: 'pick', ps: [{ s: 0, sc: 0, f: 0 }], op: ['a', 'b'], cut: [0, 1, 2, 3], hk: ['cut', 'cut'], hl: 2 },
    { ph: 'play', md: 'meaning', ps: [{ s: 0, sc: 0, f: 0 }], wd: 'ZZZ', op: [] },
    { ph: 'reveal', md: 'pick', ps: [{ s: 0, sc: 0, f: 255, pk: 3 }, { s: 0, f: 2 }, null, 5], wd: 'word', op: [], ans: 3, t: 3, T: 4, r: 1, R: 5, x: 'y' },
    { ph: 'over', ps: [{ s: 1, sc: 5, f: 4, nk: '\u0007evil' }], wd: 'ghost' },
    { ph: 'count', ps: [{ s: 0, sc: 0, f: 0 }], t: 999, T: 1, r: 1, R: 1, md: 'meaning' },
  ];
  for (const f of frames) {
    const t0 = Date.now();
    for (const c of [new Canvas(80, 24), new Canvas(120, 36), new Canvas(60, 16), new Canvas(20, 5), new Canvas(1, 1)]) {
      assert.doesNotThrow(() => {
        client.measure(f, c.w, c.h);
        client.need(f);
        client.draw(c, f, ctx);
        client.help(f, ctx);
        client.status!(f, ctx);
        client.scoreboard!(f, ctx);
        client.prompt!(f, ctx);
        client.submit!('?', f, ctx);
        client.submit!('/pass', f, ctx);
        for (const k of ['a', '1', '4', 'enter', 'up', 'down', 'left', 'right', 'space', '?', 'h', 't', 'tab', 'escape']) client.key(key(k), f, ctx);
      });
      for (const ch of c.ch) assert.equal(safeChar(ch), ch);
    }
    assert.ok(Date.now() - t0 < 1500, 'no runaway work');
  }
});

test('lexicon: the keys — a guess box for typing, number keys and arrows for picking, Enter on the word card', () => {
  const t = start(2, {}, 20);
  const client = lexiconGame.client();
  const ctx = ctxFor(t.players, 0);
  until(t.logic, () => t.g.phase === 'count');
  assert.equal(client.prompt!(view(t.logic, 0), ctx), null, 'nothing to type in the countdown');
  until(t.logic, () => t.g.phase === 'play');
  const f = () => view(t.logic, 0);
  assert.equal(client.prompt!(f(), ctx), 'find the word');
  for (const k of ['t', 'tab', 'escape', 'enter', 'up']) assert.equal(client.key(key(k), f(), ctx), undefined, `${k}: left to the screen (T and Tab chat, Esc leaves)`);
  assert.deepEqual(client.submit!('?', f(), ctx), { a: 'h' });
  assert.deepEqual(client.submit!('/hint', f(), ctx), { a: 'h' });
  assert.deepEqual(client.submit!('/pass', f(), ctx), { a: 'x' });
  assert.deepEqual(client.submit!('Abundant ', f(), ctx), { a: 'g', w: 'Abundant ' });
  t.logic.input(0, client.submit!(t.g.entry.word.toUpperCase(), f(), ctx));
  assert.ok(seat(t.g, 0).solved);
  assert.equal(client.prompt!(f(), ctx), null, 'found it: the box goes, T chats again');
  assert.match(client.help(f(), ctx), /you found it/);
  t.logic.input(1, { a: 'x' });
  until(t.logic, () => t.g.phase === 'reveal');
  assert.deepEqual(client.key(key('enter'), f(), ctx), { a: 'n' });
  t.logic.input(0, { a: 'n' });
  assert.equal(client.key(key('enter'), f(), ctx), undefined, 'already ready');
  assert.equal(client.key(key('a'), view(t.logic, null), ctxFor(t.players, null)), undefined, 'watchers press nothing');
  // Picking.
  const p = start(2, { mode: 'pick' }, 21);
  const pc = lexiconGame.client();
  const pctx = ctxFor(p.players, 0);
  until(p.logic, () => p.g.phase === 'play');
  const pf = () => view(p.logic, 0);
  assert.equal(pc.prompt!(pf(), pctx), null, 'no typing box when picking');
  assert.equal(pc.key(key('t'), pf(), pctx), undefined, 'T still opens the chat');
  assert.equal(pc.key(key('right'), pf(), pctx), null);
  assert.equal(pc.key(key('down'), pf(), pctx), null);
  assert.deepEqual(pc.key(key('enter'), pf(), pctx), { a: 'p', i: 3 }, '2x2 grid: right then down');
  assert.deepEqual(pc.key(key('?'), pf(), pctx), { a: 'h' });
  p.logic.input(0, { a: 'h' });
  p.logic.input(0, { a: 'h' });
  const cut = pf().cut!;
  assert.equal(pc.key(key(String(cut[0]! + 1)), pf(), pctx), null, 'a dropped answer does nothing');
  const ok = [0, 1, 2, 3].find((i) => !cut.includes(i))!;
  const out = pc.key(key(String(ok + 1)), pf(), pctx);
  assert.deepEqual(out, { a: 'p', i: ok });
  p.logic.input(0, out);
  assert.equal(pc.key(key('1'), pf(), pctx), undefined, 'answered: keys go back to the screen');
  assert.match(pc.help(pf(), pctx), /locked in/);
});

test('lexicon: every phase draws at 80x24 and 120x36, in safe glyphs and colours only', () => {
  const frames: [string, unknown, number | null, Player[]][] = [];
  const grab = (label: string, logic: GameLogic, players: Player[], seats: (number | null)[]) => {
    for (const s of seats) frames.push([`${label} seat ${s}`, JSON.parse(JSON.stringify(logic.view(s))), s, players]);
  };
  for (const [n, mode, clue] of [[2, 'type', 'both'], [4, 'pick', 'meaning'], [12, 'meaning', 'sentence'], [3, 'type', 'sentence'], [5, 'mix', 'meaning']] as const) {
    const { logic, g, players } = start(n, { mode, clue, level: n === 12 ? 'expert' : 'rising' }, 22, n - 1);
    if (n === 12) players.forEach((p, i) => (p.nick = `player-number-${i}-with-a-long-name`));
    grab(`${n} ${mode} count`, logic, players, [0, null]);
    until(logic, () => g.phase === 'play');
    if (g.mode === 'type') {
      // the longest word in the list, to test the widest letter tiles
      g.entry = [...lexicon()].sort((a, b) => b.word.length - a.word.length || b.def.length - a.def.length)[0]!;
      for (const w of ['omnipresent', 'everywhere', 'x', 'abundant']) guess(logic, 0, w);
    }
    logic.input(0, { a: 'h' });
    until(logic, () => false, 15);
    grab(`${n} ${mode} play`, logic, players, [0, 1, null]);
    if (logic.addPlayer!({ slot: n, nick: 'late', bot: false })) grab(`${n} ${mode} latecomer`, logic, [...players, { slot: n, nick: 'late', bot: false }], [n]);
    if (g.mode === 'type') guess(logic, 0, g.entry.word);
    else logic.input(0, { a: 'p', i: g.ans });
    grab(`${n} ${mode} done`, logic, players, [0]);
    until(logic, () => g.phase === 'reveal');
    grab(`${n} ${mode} reveal`, logic, players, [0, 1, null]);
    logic.input(0, { a: 'n' });
    grab(`${n} ${mode} ready`, logic, players, [0]);
    for (let s = 1; s < n + 1 && !logic.done; s++) logic.drop(s);
    logic.drop(0);
    grab(`${n} ${mode} over`, logic, players, [0, null]);
  }
  const phases = new Set(frames.map(([, f]) => (f as LexView).ph));
  for (const ph of ['count', 'play', 'reveal', 'over']) assert.ok(phases.has(ph as LexView['ph']), `drew ${ph}`);
  for (const [label, f, me, players] of frames) {
    for (const [cols, rows] of [[80, 24], [120, 36], [60, 18]] as const) {
      // The chat screen gives the board two rows less, and a 31-column score panel on wide screens.
      const side = cols >= 110;
      for (const color of [true, false]) {
        const client = lexiconGame.client();
        const ctx = ctxFor(players, me, 123456, color);
        const m = client.measure(f, side ? cols - 31 : cols, rows - 2);
        assert.ok(m && m.w <= cols && m.h <= rows - 2, `${label} fits ${cols}x${rows}`);
        const board = new Canvas(m.w, m.h);
        assert.doesNotThrow(() => client.draw(board, f, ctx), label);
        assertSane(board, `${label} ${cols}x${rows}`);
        const text = board.lines().join('\n');
        const v = f as LexView;
        if (v.ph === 'reveal') {
          assert.ok(text.includes(v.wd!.toUpperCase().split('').join(' ')) || /█|▀|▄/.test(text), `${label}: the word card shows the word`);
          assert.match(text, /meaning/, `${label}: and what it means`);
        }
        if (v.ph === 'play' && v.md !== 'meaning' && v.df) assert.ok(text.includes(v.df.split(' ').slice(0, 3).join(' ')), `${label}: the meaning is on screen`);
        if (v.ph === 'play' && v.md !== 'type') assert.match(text, / 1 /, `${label}: the answers are numbered`);
        assert.ok(client.help(f, ctx).length > 0 && client.status!(f, ctx).length > 0);
        for (const line of client.scoreboard!(f, ctx)) assert.ok(line.text.length <= (line.slot === undefined ? 27 : 24), `side panel line: ${line.text}`);
      }
      const need = lexiconGame.client().need(f);
      assert.ok(need.w <= 80 && need.h <= 22, `${label}: 80x24 is enough`);
      assert.ok(lexiconGame.client().measure(f, need.w, need.h), `${label}: fits what need() asks for`);
    }
  }
});

test('lexicon: lobby settings fit the 80-column lobby', () => {
  for (const s of lexiconGame.settings) {
    assert.ok(s.label.length <= 6, `label "${s.label}" keeps the value column wide`);
    for (const c of s.choices) assert.ok(c.label.length <= 16, `"${c.label}" fits with its arrows`);
  }
  for (const line of lexiconGame.art) assert.ok([...line].every((ch) => safeChar(ch) === ch), 'arcade art uses safe glyphs');
});

// ---- the whole thing, through the real chat UI ----

function makeNode(nick: string): ChatNode {
  const dir = join(tmpdir(), `lcng-lex-${nick}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  return new ChatNode({ identity: createIdentity(), nick, port: 0, trust: new TrustStore(join(dir, 'trust.json')), history: new History(null), discovery: false, discoveryPort: 0, autoConnect: true });
}

function makeUi(node: ChatNode, tty: ReturnType<typeof fakeTty>): Tui {
  const ui = new Tui(node, { quiet: true, notifyBody: false, color: true }, new History(null), join(tmpdir(), 'unused'), { input: tty.input, output: tty.output });
  ui.banner(node.fingerprint, node.boundPort, { discovery: false, history: false });
  return ui;
}

test('lexicon end to end: host from chat, a friend joins, guesses go through the box, the word card, back to chat', async () => {
  const alice = makeNode('alice');
  const bob = makeNode('bob');
  await alice.start();
  await bob.start();
  const ta = fakeTty(120, 36);
  const tb = fakeTty(100, 30);
  const ua = makeUi(alice, ta);
  const ub = makeUi(bob, tb);
  const until2 = async (fn: () => unknown, what: string, ms = 5000) => {
    try {
      await untilScreen(fn, ms, what);
    } catch (err) {
      console.log(`---- alice ----\n${ta.vt.text()}\n---- bob ----\n${tb.vt.text()}`);
      throw err;
    }
  };
  try {
    await bob.connect('127.0.0.1', alice.boundPort);
    await until2(() => bob.listPeers()[0]?.nick === 'alice' && alice.listPeers()[0]?.nick === 'bob', 'hello');
    ta.type('/play lexicon\r');
    await until2(() => ta.vt.altActive && ta.vt.text().includes('LEXICON'), 'alice in her lobby');
    await until2(() => tb.vt.text().includes('opened a Lexicon table'), 'invite in bob chat');
    tb.type('/play\r');
    await until2(() => ta.vt.text().includes('PLAYERS 2/12'), 'bob seated');
    assert.match(ta.vt.text(), /Type the word/);
    assert.match(ta.vt.text(), /Rising/);
    ta.type(KEY.enter);
    await until2(() => tb.vt.text().includes('GET READY'), 'countdown on bob screen');
    await until2(() => tb.vt.text().includes('find the word ›'), 'the guess box', 8000);
    const host = ua.games.hosted as unknown as { logic: { entry: Entry } };
    const word = host.logic.entry.word;
    assert.ok(!tb.vt.text().toLowerCase().includes(` ${word} `), 'the word is nowhere on bob screen');
    // A wrong guess gets a private note; alice hears nothing about it.
    tb.type('zzzzzz\r');
    await until2(() => tb.vt.text().includes('ZZZZZZ is not it'), 'note for bob');
    await until2(() => ta.vt.text().includes('bob') && ta.vt.text().includes('1 try'), 'alice sees one try');
    assert.ok(!ta.vt.text().includes('ZZZZZZ') && !ta.vt.text().includes('zzzzzz'), 'never the guess itself');
    // Chat still works while guessing: Tab opens it.
    tb.type('\t');
    await until2(() => tb.vt.text().includes('say ›'), 'chat line');
    tb.type('this one is hard\r');
    await until2(() => ta.vt.text().includes('this one is hard'), 'chat reaches alice');
    // Bob finds it; alice passes; the word card shows both of them.
    tb.type(`${word}\r`);
    await until2(() => tb.vt.text().includes('you found it'), 'bob found it');
    await until2(() => ta.vt.text().includes('found it in'), 'alice hears about it');
    ta.type('/pass\r');
    await until2(() => ta.vt.text().includes('press Enter when you') && tb.vt.text().includes('press Enter when you'), 'word card on both screens');
    assert.match(tb.vt.text(), /meaning/);
    assert.match(tb.vt.text(), /example/);
    assert.match(ta.vt.text(), /passed/);
    ta.type(KEY.enter);
    tb.type(KEY.enter);
    await until2(() => tb.vt.text().includes('WORD 2 OF 10'), 'next word after both press Enter');
    // Bob leaves, alice closes the table, both chats still work.
    tb.type(KEY.esc);
    await until2(() => tb.vt.text().includes('Leave this table?'), 'leave dialog');
    tb.type('y');
    await until2(() => tb.vt.text().includes('START A NEW GAME'), 'bob in the arcade');
    await until2(() => ta.vt.text().includes('bob left'), 'alice told');
    ta.type(KEY.esc);
    await until2(() => ta.vt.text().includes('End the match?'), 'host dialog');
    ta.type('y');
    await until2(() => ta.vt.text().includes('START A NEW GAME'), 'alice in the arcade');
    ta.type(KEY.esc);
    await until2(() => !ta.vt.altActive, 'alice back to chat');
  } finally {
    ua.close();
    ub.close();
    alice.stop();
    bob.stop();
  }
});
