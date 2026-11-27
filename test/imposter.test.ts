import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Canvas, safeChar } from '../src/games/term/canvas.js';
import { makeRng } from '../src/games/rng.js';
import { imposterGame, type ImposterView } from '../src/games/imposter.js';
import { PACKS, guessed, names } from '../src/games/imposter-words.js';
import type { GameLogic, Player, Settings, ViewCtx } from '../src/games/types.js';
import type { Key } from '../src/games/term/keys.js';

// Imposter: the round flow, what each seat may see, clue rules, ties, the
// No word steal, hostile input, people leaving and arriving, drawing every
// phase, and the word packs.

const SEC = 1000 / 100; // ticks per second

interface Seat {
  slot: number;
  score: number;
  vote: number;
  out: boolean;
  playing: boolean;
  clues: string[];
  imp: number;
}
interface G {
  imposter: number;
  civ: string[];
  impw: string[];
  cat: string;
  phase: string;
  step: number;
  order: number[];
  seats: Seat[];
  round: number;
}

function start(n: number, settings: Settings = {}, seed = 1) {
  const st: Settings = {};
  for (const s of imposterGame.settings) st[s.key] = s.choices[s.def ?? 0]!.v;
  Object.assign(st, settings);
  const players: Player[] = Array.from({ length: n }, (_, i) => ({ slot: i, nick: `p${i}`, bot: false }));
  const feed: string[] = [];
  const logic = imposterGame.create({ players, settings: st, arena: { cols: 120, rows: 36 }, rng: makeRng(seed), feed: (t) => feed.push(t) });
  return { logic, players, feed, g: logic as unknown as G };
}

const view = (logic: GameLogic, slot: number | null) => logic.view(slot) as ImposterView;
const score = (g: G, slot: number) => g.seats.find((s) => s.slot === slot)!.score;

/** Tick until `pred` holds (or the match ends). */
function until(logic: GameLogic, pred: () => boolean, maxSecs = 3600): void {
  for (let i = 0; i < maxSecs * SEC && !pred() && !logic.done; i++) logic.tick();
}

/** Everyone gives a harmless clue when it is their turn. */
function playClues(logic: GameLogic, g: G): void {
  until(logic, () => g.phase === 'clue');
  for (let k = 0; g.phase === 'clue' && k < 100; k++) logic.input(view(logic, null).cur, { a: 'clue', t: `zq ${k}` });
  assert.equal(g.phase, 'vote');
}

/** Run the reveal on to the round's result (step 2), answering no guess. */
function toResult(logic: GameLogic, g: G): void {
  until(logic, () => (g.phase === 'reveal' && g.step === 2) || g.phase === 'guess');
}

function ctxFor(players: Player[], me: number | null, now = 0): ViewCtx {
  return { me, players, nick: (s) => players.find((p) => p.slot === s)?.nick ?? `P${s + 1}`, color: true, now };
}

const key = (name: string): Key => ({ name, ch: '', ctrl: false, meta: false, shift: false });

test('imposter: a scripted match runs every phase to the end and ranks everyone', () => {
  const { logic, g, feed } = start(4, { rounds: 3, clues: 1 }, 5);
  const imposters: number[] = [];
  for (let r = 1; r <= 3; r++) {
    assert.equal(g.phase, 'deal');
    assert.equal(view(logic, 0).r, r);
    const imp = g.imposter;
    imposters.push(imp);
    const before = g.seats.map((s) => s.score);
    playClues(logic, g);
    const civs = [0, 1, 2, 3].filter((s) => s !== imp);
    for (const s of civs) logic.input(s, { a: 'vote', s: imp });
    logic.input(imp, { a: 'vote', s: civs[0] });
    // everyone voted: the clock jumps to a short last call
    assert.ok(view(logic, 0).t <= 10);
    until(logic, () => g.phase === 'reveal');
    assert.equal(view(logic, 0).rv?.out, imp, 'the imposter is voted out');
    assert.equal(view(logic, 0).rv?.imp, -1, 'step 0 shows the vote, not yet who the imposter was');
    toResult(logic, g);
    assert.equal(view(logic, 0).rv?.imp, imp);
    for (const s of civs) assert.equal(score(g, s) - before[s]!, 100, 'a right vote scores 100');
    assert.equal(score(g, imp), before[imp], 'a caught imposter scores nothing');
    until(logic, () => g.phase !== 'reveal');
  }
  assert.ok(logic.done, 'three rounds and the match is over');
  assert.equal(new Set(imposters).size, 3, 'the imposter rotates');
  const st = logic.standings();
  assert.equal(st.length, 4);
  for (let i = 1; i < st.length; i++) assert.ok(st[i - 1]!.score >= st[i]!.score, 'ranked by score');
  const sum = logic.summary!();
  assert.match(sum[0]!, /3 rounds · imposters caught 3/);
  assert.ok(sum.some((l) => l.startsWith('sharpest detective')));
  assert.ok(feed.filter((l) => l.includes('was the imposter')).length === 3, 'each result goes to the table feed');
  assert.equal(JSON.stringify(logic.standings()), JSON.stringify(st), 'standings are stable after the end');
});

test('imposter: with nobody typing anything a match still finishes', () => {
  const { logic } = start(4, {}, 2);
  until(logic, () => false, 30 * 60);
  assert.ok(logic.done, 'every phase has a clock');
  const big = start(10, { rounds: 7, clues: 3 }, 3);
  until(big.logic, () => false, 3 * 3600);
  assert.ok(big.logic.done);
});

test('imposter: a seat only ever sees its own word, and never who the imposter is', () => {
  for (const mode of ['similar', 'blank']) {
    const { logic, g } = start(5, { mode }, 9);
    // Fix the words so a leak is easy to spot.
    g.civ = ['coffee'];
    g.impw = mode === 'blank' ? [] : ['chai'];
    g.cat = 'Hot drinks';
    const imp = g.imposter;
    const civs = [0, 1, 2, 3, 4].filter((s) => s !== imp);
    const check = (when: string) => {
      const blobs = new Map<number | null, string>();
      for (const s of [null, 0, 1, 2, 3, 4]) {
        const v = view(logic, s);
        const blob = JSON.stringify(v);
        blobs.set(s, blob);
        assert.equal(v.rv, undefined, `${when}: no reveal yet`);
        assert.ok(v.ps.every((r) => !(r.f & 16) && r.v === undefined), `${when}: no imposter flag, no ballots`);
        if (s === imp) {
          assert.ok(!blob.includes('coffee'), `${when}: the imposter never gets the civilians' word`);
          if (mode === 'blank') assert.ok(v.w === '' && v.ro === 1 && v.cat === 'Hot drinks', `${when}: a No word imposter knows, and sees the category`);
          else assert.ok(v.w === 'chai' && v.ro === 0 && v.cat === undefined, `${when}: a similar-word imposter is not told`);
        } else if (s !== null) {
          assert.ok(!blob.includes('chai'), `${when}: civilians never get the imposter's word`);
          assert.ok(v.w === 'coffee' && v.ro === 0 && v.cat === undefined, when);
        } else assert.ok(v.w === '' && !blob.includes('coffee') && !blob.includes('chai'), `${when}: a spectator sees no word`);
      }
      // Civilians' views are identical, so nothing marks anyone out ...
      const strip = (s: number) => {
        const v = view(logic, s);
        delete v.mv;
        return JSON.stringify({ ...v, w: '*' });
      };
      for (const s of civs) assert.equal(strip(s), strip(civs[0]!), `${when}: civilians see the same table`);
      // ... and in similar mode the imposter's view differs from theirs only by the word.
      if (mode === 'similar') assert.equal(strip(imp), strip(civs[0]!), `${when}: nothing tells the imposter apart`);
    };
    check('deal');
    until(logic, () => g.phase === 'clue');
    logic.input(view(logic, null).cur, { a: 'clue', t: 'warm' });
    logic.input(view(logic, null).cur, { a: 'clue', t: 'morning' });
    check('clues');
    playClues(logic, g);
    for (const s of civs) logic.input(s, { a: 'vote', s: imp });
    check('voting');
    const v0 = view(logic, civs[0]!);
    assert.ok(v0.ps.filter((r) => r.f & 2).length === 4 && v0.mv === imp, 'you see who has voted, and your own vote');
    assert.equal(view(logic, civs[1]!).mv, imp);
    assert.equal(view(logic, imp).mv, undefined);
  }
});

test('imposter: a clue that gives your word away is refused privately and you retype', () => {
  const { logic, g } = start(4, {}, 4);
  g.civ = ['ice cream'];
  g.impw = ['kulfi'];
  until(logic, () => g.phase === 'clue');
  const cur = view(logic, null).cur;
  const word = view(logic, cur).w;
  const other = [0, 1, 2, 3].find((s) => s !== cur)!;
  for (const bad of [`my ${word.toUpperCase()}!`, `${word}s please`, word.replace(' ', ''), word.replace(' ', '-')]) {
    logic.input(cur, { a: 'clue', t: bad });
    const v = view(logic, cur);
    assert.match(v.nt ?? '', /gives your word away/, `"${bad}" is refused`);
    assert.equal(v.cur, cur, 'still their turn');
    assert.equal(view(logic, other).nt, undefined, 'nobody else hears about it');
    assert.ok(!JSON.stringify(view(logic, other)).includes(bad), 'the refused clue is not shown');
  }
  logic.input(cur, { a: 'clue', t: 'x'.repeat(25) });
  assert.match(view(logic, cur).nt ?? '', /too long/);
  logic.input(cur, { a: 'clue', t: 'one two three four' });
  assert.match(view(logic, cur).nt ?? '', /one to three words/);
  logic.input(cur, { a: 'clue', t: '???' });
  assert.match(view(logic, cur).nt ?? '', /letters/);
  logic.input(other, { a: 'clue', t: 'out of turn' });
  assert.match(view(logic, other).nt ?? '', /too late/, 'out of turn: a private note, nothing recorded');
  logic.input(cur, { a: 'clue', t: '  very   cold  ' });
  const v = view(logic, null);
  assert.notEqual(v.cur, cur, 'a good clue passes the turn on');
  assert.deepEqual(v.ps.find((r) => r.s === cur)!.c, ['very cold', ''], 'recorded, tidied');
  assert.ok(!v.ps.some((r) => r.c.includes('out of turn')));
  assert.equal(view(logic, cur).nt, undefined, 'the note clears once the clue is in');
  // Saying your own word in the chat is held back too, until the words are revealed.
  logic.input(cur, { a: 'say', t: `it is ${word}` });
  assert.match(view(logic, cur).nt ?? '', /keep your word secret/);
  assert.ok(!view(logic, other).log.some((e) => e[1].includes(word)));
  // A turn that times out is a pass.
  const next = view(logic, null).cur;
  until(logic, () => view(logic, null).cur !== next);
  assert.deepEqual(view(logic, null).ps.find((r) => r.s === next)!.c[0], '…');
});

test('imposter: a tied vote puts nobody out and the imposter gets away', () => {
  const { logic, g } = start(4, {}, 6);
  const imp = g.imposter;
  const [a, b, c] = [0, 1, 2, 3].filter((s) => s !== imp) as [number, number, number];
  playClues(logic, g);
  logic.input(a, { a: 'vote', s: imp });
  logic.input(b, { a: 'vote', s: c });
  logic.input(b, { a: 'vote', s: imp }); // changed their mind
  logic.input(c, { a: 'vote', s: a });
  logic.input(imp, { a: 'vote', s: a });
  until(logic, () => g.phase === 'reveal');
  const v = view(logic, a);
  assert.equal(v.rv?.out, -1, '2-2: nobody is out');
  assert.equal(v.ps.find((r) => r.s === imp)!.n, 2);
  assert.equal(v.ps.find((r) => r.s === a)!.n, 2);
  assert.equal(v.ps.find((r) => r.s === b)!.v, imp, 'ballots are shown at the reveal');
  toResult(logic, g);
  assert.equal(score(g, imp), 250, 'an imposter who is not caught scores 250');
  assert.equal(score(g, a), 100, 'right votes still score');
  assert.equal(score(g, b), 100);
  assert.equal(score(g, c), 0);
  // Next round nobody votes at all: also nobody out.
  until(logic, () => g.phase === 'deal');
  const imp2 = g.imposter;
  assert.notEqual(imp2, imp, 'never the imposter twice running');
  playClues(logic, g);
  until(logic, () => g.phase === 'reveal');
  assert.equal(view(logic, 0).rv?.out, -1);
  toResult(logic, g);
  assert.equal(view(logic, 0).ps.find((r) => r.s === imp2)!.g, 250);
});

test('imposter: in No word mode a caught imposter can steal the round by naming the word', () => {
  const play = (guess: string | null) => {
    const { logic, g, players } = start(4, { mode: 'blank' }, 8);
    g.civ = ['tea'];
    const imp = g.imposter;
    const civs = [0, 1, 2, 3].filter((s) => s !== imp);
    playClues(logic, g);
    for (const s of civs) logic.input(s, { a: 'vote', s: imp });
    toResult(logic, g);
    assert.equal(g.phase, 'guess');
    const client = imposterGame.client();
    const iv = view(logic, imp);
    assert.equal(client.prompt!(iv, ctxFor(players, imp)), 'guess the word');
    assert.equal(client.prompt!(view(logic, civs[0]!), ctxFor(players, civs[0]!)), 'say');
    assert.ok(iv.w === '' && iv.rv?.cw === '' && !JSON.stringify(iv).includes('"tea"'), 'the guesser still has no word');
    // Civilians cannot blurt it out while the guess is open.
    logic.input(civs[0]!, { a: 'say', t: 'TEA!' });
    assert.ok(!view(logic, imp).log.some((e) => e[1] === 'TEA!'));
    assert.match(view(logic, civs[0]!).nt ?? '', /keep your word secret/);
    if (guess === null) until(logic, () => g.phase !== 'guess');
    else logic.input(imp, client.submit!(guess, iv, ctxFor(players, imp)));
    const v = view(logic, civs[1]!);
    assert.equal(v.rv?.st, 2);
    assert.equal(v.rv?.cw, 'tea', 'now everyone sees the word');
    return { g, imp, civs, v };
  };
  const stolen = play("it's TEAS");
  assert.equal(stolen.v.rv?.ok, 1);
  assert.equal(score(stolen.g, stolen.imp), 200, 'a steal scores 200');
  for (const s of stolen.civs) assert.equal(score(stolen.g, s), 0, 'and the civilians lose the round');
  const shotgun = play('coffee tea chai');
  assert.equal(shotgun.v.rv?.ok, 0, 'one guess, not a list');
  for (const s of shotgun.civs) assert.equal(score(shotgun.g, s), 100);
  const silent = play(null);
  assert.equal(silent.v.rv?.ok, 0);
  assert.equal(score(silent.g, silent.imp), 0);
});

test('imposter: hostile or malformed input is ignored', () => {
  const { logic, g } = start(4, {}, 10);
  until(logic, () => g.phase === 'clue');
  const cur = view(logic, null).cur;
  const snap = () => JSON.stringify([0, 1, 2, 3, null].map((s) => logic.view(s)));
  const before = snap();
  const junk: unknown[] = [
    null, undefined, 42, 'clue', [], [{ a: 'clue', t: 'x' }], {}, { a: 1 }, { a: '__proto__' }, { a: 'constructor' }, { a: 'toString' },
    { a: 'clue', t: 5 }, { a: 'clue', t: { toString: () => 'x' } }, { a: 'clue' }, { a: 'say', t: null }, { a: 'say', t: ['hi'] },
    { a: 'vote', s: 1 }, { a: 'guess', t: 'tea' }, { a: 'say', t: '   ' }, { a: 'clue', t: '\u0007\u001b' },
  ];
  for (const d of junk) for (const s of [0, 1, 2, 3, 7, -1, 1.5, NaN]) assert.doesNotThrow(() => logic.input(s as number, d));
  assert.equal(snap(), before, 'nothing changed');
  // Votes outside the rules, once voting is open.
  playClues(logic, g);
  const vb = snap();
  for (const s of [-1, 4, 99, 1.5, NaN, Infinity, '1', null, true, { s: 1 }]) logic.input(0, { a: 'vote', s });
  logic.input(0, { a: 'vote', s: 0 }); // yourself
  assert.equal(snap(), vb);
  // Long or nasty chat is tidied, never stored raw.
  logic.input(cur, { a: 'say', t: `\u001b[2J${'x'.repeat(100000)}` });
  const line = view(logic, 0).log.at(-1)!;
  assert.ok(line[1].length <= 80 && !line[1].includes('\u001b'));
  // A player who left can't act.
  logic.drop(3);
  const vd = snap();
  logic.input(3, { a: 'say', t: 'ghost' });
  logic.input(3, { a: 'vote', s: 0 });
  assert.equal(snap(), vd);
});

test('imposter: a frame from a hostile host never crashes or hangs the client', () => {
  const client = imposterGame.client();
  const players: Player[] = [{ slot: 0, nick: 'a', bot: false }, { slot: 1, nick: 'b\u001b]0;x', bot: false }];
  const ctx = ctxFor(players, 0);
  const frames: unknown[] = [
    null, 7, 'x', [], { ph: 'nope', ps: [] }, { ph: 'clue' }, { ph: 'vote', ps: 'x' },
    { ph: 'vote', ps: Array.from({ length: 5000 }, (_, i) => ({ s: i, sc: 1e15, f: -1, c: ['x'.repeat(1e5), 7, null], n: 1e9, v: 'z' })), log: [[1, 'x'.repeat(1e5)], 'bad', [null, null]], t: 1e12, T: 0, r: -5, R: 1e9, CR: 1e6, cr: -3, cur: 1e9 },
    { ph: 'reveal', ps: [{ s: 0, sc: 0, f: 31, c: [] }], log: [], t: 3, T: 4, r: 1, R: 5, CR: 2, cr: 0, cur: -1, w: '\u001b[2J', ro: 9, m: 1, pk: 'x', rv: { st: 9, out: 99, imp: 0, cw: 'x'.repeat(500), iw: {}, gs: [], ok: 'yes', vd: 5 } },
  ];
  for (const f of frames) {
    const t0 = Date.now();
    for (const c of [new Canvas(80, 24), new Canvas(120, 36), new Canvas(60, 16)]) {
      assert.doesNotThrow(() => {
        client.measure(f, c.w, c.h);
        client.need(f);
        client.draw(c, f, ctx);
        client.help(f, ctx);
        client.status!(f, ctx);
        client.scoreboard!(f, ctx);
        client.prompt!(f, ctx);
        client.key(key('down'), f, ctx);
        client.key(key('enter'), f, ctx);
      });
      for (const ch of c.ch) assert.equal(safeChar(ch), ch);
    }
    assert.ok(Date.now() - t0 < 500, 'no runaway work');
  }
});

test('imposter: leaving mid-round, and too few players to go on', () => {
  // The imposter walks out: the round is called off, nobody scores, play goes on.
  const a = start(4, {}, 12);
  until(a.logic, () => a.g.phase === 'clue');
  a.logic.input(view(a.logic, null).cur, { a: 'clue', t: 'zq' });
  const imp = a.g.imposter;
  a.logic.drop(imp);
  let v = view(a.logic, (imp + 1) % 4);
  assert.equal(v.ph, 'reveal');
  assert.match(v.rv?.vd ?? '', /imposter .* left/);
  assert.equal(v.rv?.imp, imp, 'who it was can be shown now');
  assert.ok(v.ps.every((r) => r.sc === 0 && r.v === undefined), 'no score change, no ballot');
  until(a.logic, () => a.g.phase === 'deal');
  assert.equal(a.g.round, 2);
  assert.ok(!a.g.order.includes(imp), 'they are not dealt in again');
  // The player whose turn it is leaves: the next one is up straight away.
  const b = start(5, {}, 13);
  until(b.logic, () => b.g.phase === 'clue');
  b.logic.input(view(b.logic, null).cur, { a: 'clue', t: 'zq' });
  until(b.logic, () => view(b.logic, null).cur !== b.g.imposter && view(b.logic, null).t < 20);
  const cur = view(b.logic, null).cur;
  b.logic.drop(cur);
  v = view(b.logic, null);
  assert.ok(v.ph === 'clue' && v.cur !== cur && v.t === 25, 'next player, fresh clock');
  assert.ok(v.ps.find((r) => r.s === cur)!.f & 1, 'their row stays, marked as left');
  // A vote for someone who then leaves is cleared, with a private note.
  playClues(b.logic, b.g);
  const victim = [0, 1, 2, 3, 4].find((s) => s !== b.g.imposter && s !== cur)!;
  const voter = [0, 1, 2, 3, 4].find((s) => s !== victim && s !== cur)!;
  b.logic.input(voter, { a: 'vote', s: victim });
  b.logic.drop(victim);
  assert.equal(view(b.logic, voter).mv, undefined);
  assert.match(view(b.logic, voter).nt ?? '', /left — vote for someone else/);
  // Fewer than three left ends the match with everyone in the standings.
  const c = start(4, {}, 14);
  playClues(c.logic, c.g);
  const civs = [0, 1, 2, 3].filter((s) => s !== c.g.imposter);
  const stay = civs.slice(0, 2);
  c.logic.drop(civs[2]!); // three left: the round goes on
  assert.ok(!c.logic.done && c.g.phase === 'vote');
  c.logic.drop(c.g.imposter);
  assert.ok(c.logic.done);
  const st = c.logic.standings();
  assert.equal(st.length, 4);
  assert.deepEqual(st.slice(0, 2).map((s) => s.slot).sort(), [...stay].sort(), 'those who stayed rank first');
  assert.ok(st.slice(2).every((s) => /left/.test(s.detail ?? '')));
  assert.match(view(c.logic, stay[0]!).rv?.vd ?? '', /not enough players/, 'no made-up result');
  assert.doesNotThrow(() => c.logic.tick());
});

test('imposter: latecomers watch this round and are dealt in the next, up to the max', () => {
  const { logic, g } = start(3, {}, 15);
  until(logic, () => g.phase === 'clue');
  assert.equal(logic.addPlayer!({ slot: 1, nick: 'dupe', bot: false }), false, 'a seat in use');
  assert.equal(logic.addPlayer!({ slot: 3, nick: 'late', bot: false }), true);
  const lv = view(logic, 3);
  assert.ok(lv.ro === 2 && lv.w === '' && lv.ps.find((r) => r.s === 3)!.f & 4, 'sitting this round out');
  assert.equal(imposterGame.client().prompt!(lv, ctxFor([], 3)), 'say', 'but can talk');
  playClues(logic, g);
  logic.input(3, { a: 'vote', s: 0 });
  logic.input(0, { a: 'vote', s: 3 });
  assert.ok(view(logic, 3).ps.every((r) => !(r.f & 2)), 'cannot vote or be voted for');
  // One of the three in this round leaves: the round can't go on, but the table can.
  logic.drop(g.imposter === 0 ? 1 : 0);
  until(logic, () => g.phase === 'deal');
  assert.ok(!logic.done);
  const v = view(logic, 3);
  assert.ok(v.ro === 0 || v.ro === 1, 'dealt in');
  assert.ok(g.order.includes(3));
  // Never more than ten at the table.
  const full = start(10, {}, 16);
  assert.equal(full.logic.addPlayer!({ slot: 10, nick: 'eleventh', bot: false }), false);
  full.logic.drop(9);
  assert.equal(full.logic.addPlayer!({ slot: 9, nick: 'their seat', bot: false }), false, 'a leaver keeps their row');
  assert.equal(full.logic.addPlayer!({ slot: 10, nick: 'new', bot: false }), true);
});

test('imposter: everyone takes a turn as the imposter, and a seed replays exactly', () => {
  const { logic, g } = start(5, { rounds: 5 }, 17);
  const seen: number[] = [];
  for (let r = 0; r < 5; r++) {
    until(logic, () => g.phase === 'deal' && g.round === r + 1);
    seen.push(g.imposter);
    until(logic, () => g.round > r + 1);
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]);
  const run = () => {
    const x = start(4, { mode: 'blank', words: 'desi' }, 99);
    playClues(x.logic, x.g);
    for (const s of [0, 1, 2, 3]) x.logic.input(s, { a: 'vote', s: (s + 1) % 4 });
    until(x.logic, () => x.g.round === 3);
    return JSON.stringify([x.logic.view(0), x.logic.view(null), x.logic.standings()]);
  };
  assert.equal(run(), run());
});

test('imposter: the controls — clue / say / guess box, and the vote cursor', () => {
  const { logic, g, players } = start(4, {}, 18);
  const client = imposterGame.client();
  until(logic, () => g.phase === 'clue');
  const cur = view(logic, null).cur;
  const other = (cur + 1) % 4;
  assert.equal(client.prompt!(view(logic, cur), ctxFor(players, cur)), 'clue');
  assert.equal(client.prompt!(view(logic, other), ctxFor(players, other)), 'say');
  assert.equal(client.prompt!(view(logic, null), ctxFor(players, null)), null, 'spectators type in the room chat');
  assert.deepEqual(client.submit!('warm', view(logic, cur), ctxFor(players, cur)), { a: 'clue', t: 'warm' });
  assert.deepEqual(client.submit!('hmm', view(logic, other), ctxFor(players, other)), { a: 'say', t: 'hmm' });
  assert.equal(client.key(key('down'), view(logic, cur), ctxFor(players, cur)), undefined, 'arrows do nothing outside the vote');
  playClues(logic, g);
  const me = 1;
  const ctx = ctxFor(players, me);
  let f: unknown = view(logic, me);
  const order = view(logic, me).ps.map((r) => r.s).filter((s) => s !== me);
  const picks: number[] = [];
  for (let i = 0; i < 4; i++) {
    const out = client.key(key('enter'), f, ctx) as { a: string; s: number };
    assert.equal(out.a, 'vote');
    picks.push(out.s);
    assert.equal(client.key(key('down'), f, ctx), null, 'moving the cursor sends nothing');
  }
  assert.deepEqual(picks, [...order, order[0]], '↓ walks the others in table order and wraps; you are skipped');
  assert.equal(client.key(key('up'), f, ctx), null);
  const back = client.key(key('right'), f, ctx) as { s: number };
  assert.equal(back.s, order[0], '→ locks a vote too (Enter stays with an open input box)');
  logic.input(me, back);
  f = view(logic, me);
  assert.equal((f as ImposterView).mv, order[0]);
  assert.match(client.help(f, ctx), /lock your vote/);
  assert.equal(client.key({ ...key('enter'), ctrl: true }, f, ctx), undefined);
});

test('imposter: every phase draws at 80x24 and 120x36, in safe glyphs only', () => {
  const frames: [string, unknown, number | null, Player[]][] = [];
  const grab = (label: string, logic: GameLogic, players: Player[], seats: (number | null)[]) => {
    for (const s of seats) frames.push([`${label} seat ${s}`, JSON.parse(JSON.stringify(logic.view(s))), s, players]);
  };
  for (const [mode, n] of [['similar', 4], ['blank', 10], ['similar', 3]] as const) {
    const { logic, g, players } = start(n, { mode, clues: n === 10 ? 3 : 2, words: n === 10 ? 'adult' : 'everyday' }, 21);
    if (n === 10) players.forEach((p, i) => (p.nick = `player-number-${i}-with-a-long-name`));
    const imp = g.imposter;
    const civ = (imp + 1) % n;
    grab(`${mode} deal`, logic, players, [imp, civ, null]);
    until(logic, () => g.phase === 'clue');
    logic.input(view(logic, null).cur, { a: 'clue', t: 'x'.repeat(24) });
    const cur = view(logic, null).cur;
    logic.input(cur, { a: 'say', t: 'a fairly long line of table talk that needs wrapping on a narrow board, surely' });
    grab(`${mode} clue`, logic, players, [cur, imp, civ, null]);
    playClues(logic, g);
    for (let s = 0; s < n; s++) logic.input(s, { a: 'vote', s: s === imp ? civ : imp });
    grab(`${mode} vote`, logic, players, [imp, civ, null]);
    until(logic, () => g.phase === 'reveal');
    grab(`${mode} reveal 0`, logic, players, [imp, civ]);
    until(logic, () => g.step === 1);
    grab(`${mode} reveal 1`, logic, players, [imp, civ]);
    toResult(logic, g);
    if (g.phase === 'guess') {
      grab(`${mode} guess`, logic, players, [imp, civ, null]);
      logic.input(imp, { a: 'guess', t: 'no idea' });
    }
    grab(`${mode} result`, logic, players, [imp, civ, null]);
    if (logic.addPlayer!({ slot: n, nick: 'late', bot: false })) grab(`${mode} latecomer`, logic, [...players, { slot: n, nick: 'late', bot: false }], [n]);
    logic.drop(imp === 0 ? 1 : 0);
    for (let s = 0; s < n && !logic.done; s++) logic.drop(s);
    grab(`${mode} over`, logic, players, [imp, null]);
  }
  const phases = new Set(frames.map(([, f]) => (f as ImposterView).ph));
  for (const ph of ['deal', 'clue', 'vote', 'reveal', 'guess', 'over']) assert.ok(phases.has(ph as ImposterView['ph']), `drew ${ph}`);
  for (const [label, f, me, players] of frames) {
    for (const [cols, rows] of [[80, 24], [120, 36]] as const) {
      const client = imposterGame.client();
      const ctx = ctxFor(players, me, 12345);
      const m = client.measure(f, cols, rows - 2);
      assert.ok(m && m.w <= cols && m.h <= rows - 2, `${label} fits ${cols}x${rows}`);
      const need = client.need(f);
      assert.ok(need.w <= 80 && need.h <= 22, `${label}: 80x24 is enough`);
      const board = new Canvas(m.w, m.h);
      assert.doesNotThrow(() => client.draw(board, f, ctx), label);
      const full = new Canvas(cols, rows);
      assert.doesNotThrow(() => client.draw(full, f, ctx), label);
      for (const ch of board.ch) assert.equal(safeChar(ch), ch, `${label}: only safe glyphs`);
      const text = board.lines().join('\n');
      const v = f as ImposterView;
      if (v.w && v.ph !== 'reveal' && v.ph !== 'over') assert.ok(text.includes(v.w.toUpperCase()) || /█/.test(text), `${label}: the word is on screen`);
      if (client.prompt!(f, ctx)) assert.ok(board.row(m.h - 1).trim().length > 0, `${label}: a help line`);
      assert.ok(client.help(f, ctx).length > 0 && client.status!(f, ctx).length > 0);
    }
  }
});

test('imposter: every word pack has 40+ well-formed pairs, and 18+ only when chosen', () => {
  for (const [key, pack] of Object.entries(PACKS)) {
    assert.ok(pack.pairs.length >= 40, `${key}: ${pack.pairs.length} pairs`);
    const seen = new Set<string>();
    for (const { a, b, cat } of pack.pairs) {
      const label = `${key}: ${a[0]} / ${b[0]}`;
      for (const w of [a[0]!, b[0]!]) {
        assert.match(w, /^[a-z]+( [a-z]+)*$/, label);
        assert.ok(w.length <= 21, `${label}: short enough to show`);
        assert.ok(!seen.has(w), `${label}: "${w}" is used once per pack`);
        seen.add(w);
      }
      for (const f of [...a, ...b]) assert.match(f, /^[a-z0-9]+( [a-z0-9]+)*$/, label);
      for (const f of a) assert.ok(!names(b, f), `${label}: the two words are clearly different`);
      for (const f of b) assert.ok(!names(a, f), `${label}: the two words are clearly different`);
      assert.ok(cat.length > 0 && cat.length <= 24 && /^[A-Z]/.test(cat), `${label}: a category`);
      assert.ok(!names(a, cat) && !names(b, cat), `${label}: the category does not give a word away`);
      for (const ch of cat) assert.equal(safeChar(ch), ch);
    }
  }
  // Matching: spacing, case, plurals (short words too), other spellings; one guess at a time.
  assert.ok(names(['pani puri', 'golgappa'], 'GOLGAPPAS for sure') && names(['tea'], 'two teas') && names(['ice cream'], 'icecream'));
  assert.ok(!names(['tea'], 'team') && !names(['cat'], 'catapult'));
  assert.ok(guessed(['sixty nine'], '69') && guessed(['tea'], 'i think its tea') && !guessed(['tea'], 'tea or coffee'));
  // A pack's words only come from that pack.
  const adult = new Set(PACKS.adult!.pairs.flatMap((p) => [...p.a, ...p.b]));
  for (const words of ['everyday', 'desi', 'adult']) {
    const { logic, g, feed } = start(3, { words, rounds: 7 }, 23);
    const pack = new Set(PACKS[words]!.pairs.flatMap((p) => [...p.a, ...p.b]));
    const dealt = new Set<string>();
    for (let r = 0; r < 7 && !logic.done; r++) {
      until(logic, () => g.phase === 'deal' && g.round === r + 1);
      for (const s of [0, 1, 2]) if (view(logic, s).w) dealt.add(view(logic, s).w);
      until(logic, () => g.round > r + 1);
    }
    assert.ok(dealt.size >= 7, `${words}: fresh pairs every round`);
    for (const w of dealt) assert.ok(pack.has(w), `${words}: "${w}" is from the pack`);
    if (words !== 'adult') assert.ok([...dealt].every((w) => !adult.has(w) || pack.has(w)) && !feed.some((l) => l.includes('18+')));
    else assert.ok(feed.some((l) => l.includes('18+')), '18+ is announced to the table');
  }
});
