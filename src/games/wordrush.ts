import { BOLD, C, DIM, REVERSE, UNDERLINE, cells, clean, fit, pad, seatColor, type Surface } from './term/canvas.js';
import { bigText, bigWidth } from './term/font.js';
import type { Key } from './term/keys.js';
import type { GameClient, GameDef, GameLogic, HostCtx, Player, SideLine, Standing, ViewCtx } from './types.js';
import type { Rng } from './rng.js';
import { int, str } from './proto.js';
import { norm } from './words.js';
import { PACKS, VALID, type Pack, type PackId } from './wordrush-words.js';

// WORD RUSH — everyone races to crack the same five-letter word at once, six
// guesses each. Every letter of a guess comes back marked: right spot, in the
// word somewhere else, or not in it. Rivals' progress shows only as colored
// squares; their letters, and the word itself, stay on the host until the
// round's reveal, when every grid is shown letter by letter. Points for the
// solve, for every guess you didn't need, for speed, and a bonus for whoever
// cracks it first.
//
// Typing is local: letters land in your grid the moment you press them and
// only a finished guess goes to the host, which checks it again (dictionary,
// hard mode, repeats) before marking it.

const TICK = 100;
const SEC = 1000 / TICK;
const LEN = 5;
const ROWS = 6;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 12;
const COUNT_T = 3;
const FIRST_COUNT_T = 4;
const DONE_T = 2; // everyone is done: a beat to watch the last row land
const REVEAL_T = 10;

/** The scoring table, shared with the help text and the tests. */
export const PTS = {
  solve: 100,
  spare: 25, // each guess you didn't need
  speed: 50, // all of it at the start, none at the buzzer
  first: 50, // the first to crack it
  green: 10, // no solve: each letter you pinned to its spot
} as const;

// Row flags in the view.
const F_SOLVED = 1;
const F_FAILED = 2; // used all six
const F_LEFT = 4;
const F_WAIT = 8; // arrived mid-round: plays from the next one
const F_FIRST = 16; // first to crack this round's word

type Ph = 'count' | 'play' | 'reveal' | 'over';
const PHASES: ReadonlySet<string> = new Set<Ph>(['count', 'play', 'reveal', 'over']);
type Level = 'easy' | 'normal' | 'hard';
const PACK_IDS: ReadonlySet<string> = new Set<PackId>(['english', 'hinglish', 'adult']);

// ---- the rules ----

/**
 * The marks for a guess, one digit per letter: 2 right spot, 1 in the word
 * but somewhere else, 0 not in it. A repeated letter lights up only as many
 * times as the answer has it, right spots first, then left to right.
 */
export function feedback(guess: string, answer: string): string {
  const left = new Array<number>(26).fill(0);
  const out = [0, 0, 0, 0, 0];
  for (let i = 0; i < LEN; i++) {
    const a = answer.charCodeAt(i) - 97;
    if (guess.charCodeAt(i) - 97 === a) out[i] = 2;
    else if (a >= 0 && a < 26) left[a]!++;
  }
  for (let i = 0; i < LEN; i++) {
    const g = guess.charCodeAt(i) - 97;
    if (out[i] === 2 || g < 0 || g >= 26 || left[g]! <= 0) continue;
    out[i] = 1;
    left[g]!--;
  }
  return out.join('');
}

const ORD = ['1st', '2nd', '3rd', '4th', '5th'];

/** Why a guess breaks hard mode ('' if it doesn't): right-spot letters stay put, letters found elsewhere get used. */
export function hardMiss(guess: string, rows: readonly { w: string; m: string }[]): string {
  for (const r of rows) for (let i = 0; i < LEN; i++) if (r.m[i] === '2' && guess[i] !== r.w[i]) return `${ORD[i]} letter must be ${r.w[i]!.toUpperCase()}`;
  for (const r of rows) {
    const need = new Map<string, number>();
    for (let i = 0; i < LEN; i++) if (r.m[i] !== '0') need.set(r.w[i]!, (need.get(r.w[i]!) ?? 0) + 1);
    for (const [ch, n] of need) {
      let have = 0;
      for (const c of guess) if (c === ch) have++;
      if (have < n) return n > 1 ? `use ${ch.toUpperCase()} ${n} times` : `your guess must use ${ch.toUpperCase()}`;
    }
  }
  return '';
}

/** Points for cracking it in `guesses` tries, `elapsed` ticks into a `total`-tick round. */
export function solvePoints(guesses: number, elapsed: number, total: number, first: boolean): number {
  const left = Math.max(0, Math.min(1, 1 - elapsed / Math.max(1, total)));
  return PTS.solve + PTS.spare * Math.max(0, ROWS - guesses) + Math.round(PTS.speed * left) + (first ? PTS.first : 0);
}

/** Positions that came up right-spot in any of these rows. */
function pinned(rows: readonly { m: string }[]): number {
  let n = 0;
  for (let i = 0; i < LEN; i++) if (rows.some((r) => r.m[i] === '2')) n++;
  return n;
}

const mmss = (secs: number) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;

// ---- bots ----

// Bots play like people: they think of words that fit what they have seen so
// far, from a whole vocabulary (the dictionary, plus the pack's words). A
// sharper bot has a better feel for which of those words are likely answers;
// a sloppier one now and then throws in a guess that ignores its clues.
interface BotLevel {
  first: [number, number]; // seconds before the opening guess
  think: [number, number]; // seconds between the rest
  weak: number; // chance a guess from the 2nd to the 5th ignores what they know
  feel: number; // chance a guess comes from the likely answers rather than any word that fits
  top: number; // picks among this many best-covering words (0: any that fits)
}

const LEVELS: Record<Level, BotLevel> = {
  easy: { first: [6, 10], think: [14, 24], weak: 0.45, feel: 0.2, top: 0 },
  normal: { first: [4, 8], think: [12, 20], weak: 0.25, feel: 0.5, top: 12 },
  hard: { first: [3, 5], think: [6, 11], weak: 0, feel: 0.95, top: 2 },
};
const OPENERS = 15; // bots open with one of this many strong words, so they don't always start the same

const vocabCache = new Map<PackId, readonly string[]>();
/** Every word a bot can think of for a pack: the dictionary, plus the pack's own words. */
function vocab(pk: PackId): readonly string[] {
  let p = vocabCache.get(pk);
  if (!p) {
    p = pk === 'english' ? [...VALID] : [...new Set([...PACKS[pk].answers, ...VALID])];
    vocabCache.set(pk, p);
  }
  return p;
}

/** Candidates, best first: words whose letters cover most of what is still possible. */
function ranked(cands: readonly string[]): string[] {
  const any = new Array<number>(26).fill(0);
  const at = new Array<number>(LEN * 26).fill(0);
  for (const w of cands) {
    let seen = 0;
    for (let i = 0; i < LEN; i++) {
      const k = w.charCodeAt(i) - 97;
      at[i * 26 + k]!++;
      if (!(seen & (1 << k))) {
        seen |= 1 << k;
        any[k]!++;
      }
    }
  }
  const score = (w: string) => {
    let sc = 0;
    let seen = 0;
    for (let i = 0; i < LEN; i++) {
      const k = w.charCodeAt(i) - 97;
      sc += at[i * 26 + k]! / 2;
      if (!(seen & (1 << k))) {
        seen |= 1 << k;
        sc += any[k]!;
      }
    }
    return sc;
  };
  return cands
    .map((w): [string, number] => [w, score(w)])
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map((x) => x[0]);
}
const rankCache = new Map<PackId, string[]>();

// ---- the host ----

interface Guess {
  w: string;
  m: string;
}

interface Seat {
  slot: number;
  nick: string;
  bot: boolean;
  score: number;
  gain: number; // this round
  out: boolean; // left the table
  playing: boolean; // in this round
  rows: Guess[];
  solved: boolean;
  failed: boolean;
  solveT: number; // ticks into the round
  opener: string; // locked in during the countdown, played at GO
  rej: number; // refused guesses, a counter the client watches
  why: string;
  cands: readonly string[]; // bots: likely answers that still fit
  wide: readonly string[]; // bots: any word they know that still fits
  next: number; // bots: clock tick of the next guess
  // for the standings and the summary
  played: number;
  solves: number;
  spent: number; // guesses used on rounds they solved
  firsts: number;
  fastest: number; // ticks, -1 none
  fastWord: string;
  luck: number; // fewest guesses on a solve, 0 none
  luckWord: string;
  clutch: number; // solved on the sixth guess
  refused: number;
}

function newSeat(p: Player): Seat {
  return {
    slot: p.slot,
    nick: String(p.nick).slice(0, 32),
    bot: !!p.bot,
    score: 0,
    gain: 0,
    out: false,
    playing: false,
    rows: [],
    solved: false,
    failed: false,
    solveT: -1,
    opener: '',
    rej: 0,
    why: '',
    cands: [],
    wide: [],
    next: 0,
    played: 0,
    solves: 0,
    spent: 0,
    firsts: 0,
    fastest: -1,
    fastWord: '',
    luck: 0,
    luckWord: '',
    clutch: 0,
    refused: 0,
  };
}

class WordRushGame implements GameLogic {
  readonly tickMs = TICK;
  done = false;
  private readonly rng: Rng;
  private readonly rounds: number;
  private readonly secs: number;
  private readonly packId: PackId;
  private readonly pack: Pack;
  private readonly dict: boolean;
  private readonly hard: boolean;
  private readonly level: Level;
  private readonly botPace: number;
  private readonly seats: Seat[];
  private readonly deck: string[];
  private phase: Ph = 'count';
  private phaseT = 0;
  private phaseLen = 1;
  private clock = 0;
  private round = 0;
  private word = '';
  private playStart = 0;
  private firstSolver = -1;
  private early = false; // ended for want of players
  private readonly history: { word: string; solved: number; of: number }[] = [];

  constructor(private readonly ctx: HostCtx) {
    const st = ctx.settings;
    this.rng = ctx.rng;
    this.rounds = st.rounds === 3 || st.rounds === 10 ? st.rounds : 5;
    this.secs = st.time === 90 || st.time === 180 ? st.time : 120;
    this.packId = typeof st.words === 'string' && PACK_IDS.has(st.words) ? (st.words as PackId) : 'english';
    this.pack = PACKS[this.packId];
    this.dict = this.pack.dict && st.dict !== 'off';
    this.hard = st.hard === 'on';
    this.level = st.bots === 'easy' || st.bots === 'hard' ? st.bots : 'normal';
    this.botPace = Math.min(1, this.secs / 120);
    this.seats = ctx.players.map(newSeat);
    this.deck = this.rng.shuffle([...this.pack.answers]);
    if (this.packId === 'adult') ctx.feed('18+ word pack this match');
    this.newRound();
  }

  // ---- seats ----

  private seatOf(slot: number): Seat | undefined {
    return this.seats.find((p) => p.slot === slot);
  }

  private here(): Seat[] {
    return this.seats.filter((p) => !p.out);
  }

  /** In this round and still at the table. */
  private live(): Seat[] {
    return this.seats.filter((p) => p.playing && !p.out);
  }

  private setPhase(ph: Ph, secs: number): void {
    this.phase = ph;
    this.phaseT = Math.round(secs * SEC);
    this.phaseLen = secs;
  }

  // ---- rounds ----

  private dealIn(p: Seat): void {
    p.playing = !p.out;
    p.rows = [];
    p.solved = false;
    p.failed = false;
    p.solveT = -1;
    p.opener = '';
    p.gain = 0;
    p.cands = p.bot ? this.pack.answers : [];
    p.wide = p.bot ? vocab(this.packId) : [];
  }

  private newRound(): void {
    if (this.round >= this.rounds || this.here().length < MIN_PLAYERS) {
      this.finish();
      return;
    }
    this.round++;
    this.word = this.deck[(this.round - 1) % this.deck.length]!;
    this.firstSolver = -1;
    for (const p of this.seats) this.dealIn(p);
    this.setPhase('count', this.round === 1 ? FIRST_COUNT_T : COUNT_T);
  }

  private startPlay(): void {
    this.setPhase('play', this.secs);
    this.playStart = this.clock;
    for (const p of this.live()) {
      p.played++;
      if (p.bot) this.schedule(p);
      else if (p.opener) this.guess(p, p.opener); // locked in during the countdown: it goes at GO
    }
  }

  /** Everyone still in the round is solved or out of guesses: wrap up shortly. */
  private checkDone(): void {
    if (this.phase !== 'play') return;
    if (this.live().every((p) => p.solved || p.failed) && this.phaseT > DONE_T * SEC) this.phaseT = DONE_T * SEC;
  }

  private endRound(): void {
    const live = this.live();
    for (const p of live) {
      if (p.solved) continue;
      const n = pinned(p.rows);
      if (n) this.award(p, n * PTS.green);
    }
    const solved = live.filter((p) => p.solved).length;
    this.history.push({ word: this.word, solved, of: live.length });
    this.ctx.feed(`round ${this.round}: the word was ${this.word.toUpperCase()} — ${solved ? `${solved} of ${live.length} cracked it` : 'nobody cracked it'}`);
    this.setPhase('reveal', REVEAL_T);
  }

  private finish(): void {
    this.phase = 'over';
    this.phaseT = 0;
    this.done = true;
  }

  private award(p: Seat, pts: number): void {
    p.score += pts;
    p.gain += pts;
  }

  // ---- guesses ----

  private refuse(p: Seat, why: string): void {
    p.rej++;
    p.why = why;
    p.refused++;
  }

  /** A first guess sent during the countdown: checked now, played the moment the round starts. */
  private lockOpener(p: Seat, w: string): void {
    if (!p.playing || p.opener || p.rows.length) return;
    if (this.dict && !VALID.has(w)) this.refuse(p, `${w.toUpperCase()} is not in the word list`);
    else p.opener = w;
  }

  private guess(p: Seat, w: string): void {
    if (this.phase !== 'play' || !p.playing || p.out || p.solved || p.failed) return;
    let why = '';
    if (p.rows.some((r) => r.w === w)) why = `you already tried ${w.toUpperCase()}`;
    else if (this.dict && !VALID.has(w)) why = `${w.toUpperCase()} is not in the word list`;
    else if (this.hard) why = hardMiss(w, p.rows);
    if (why) {
      this.refuse(p, why);
      return;
    }
    const m = feedback(w, this.word);
    p.rows.push({ w, m });
    if (p.bot) {
      p.cands = p.cands.filter((c) => feedback(w, c) === m);
      p.wide = p.wide.filter((c) => feedback(w, c) === m);
    }
    const n = p.rows.length;
    if (m === '22222') {
      p.solved = true;
      p.solveT = this.clock - this.playStart;
      const first = this.firstSolver < 0;
      if (first) {
        this.firstSolver = p.slot;
        p.firsts++;
      }
      this.award(p, solvePoints(n, p.solveT, this.secs * SEC, first));
      p.solves++;
      p.spent += n;
      if (n === ROWS) p.clutch++;
      if (p.fastest < 0 || p.solveT < p.fastest) {
        p.fastest = p.solveT;
        p.fastWord = this.word;
      }
      if (!p.luck || n < p.luck) {
        p.luck = n;
        p.luckWord = this.word;
      }
      this.ctx.feed(`${p.nick} cracked it in ${n}${first ? ' — first!' : ''}`, p.slot);
    } else if (n >= ROWS) p.failed = true;
    this.checkDone();
  }

  /** A bot's next guess: a word that fits its clues, now and then a weaker throw-in. */
  private botWord(p: Seat): string {
    const lv = LEVELS[this.level];
    // Free-spelling packs: even a sharp bot can't be sure how this table spells it.
    const feel = this.pack.dict ? lv.feel : lv.feel / 2;
    const pool = vocab(this.packId);
    const tried = new Set(p.rows.map((r) => r.w));
    const legal = (w: string) => !tried.has(w) && (!this.hard || !hardMiss(w, p.rows));
    const n = p.rows.length;
    if (n === 0) {
      if (!this.rng.chance(feel)) return this.rng.pick(pool);
      let r = rankCache.get(this.packId);
      if (!r) rankCache.set(this.packId, (r = ranked(this.pack.answers)));
      return this.rng.pick(r.slice(0, OPENERS));
    }
    const likely = p.cands.filter((w) => !tried.has(w));
    const fits = p.wide.filter((w) => !tried.has(w));
    if (n <= 4 && fits.length > 2 && this.rng.chance(lv.weak)) {
      for (let k = 0; k < 40; k++) {
        const w = this.rng.pick(pool);
        if (legal(w)) return w;
      }
    }
    const from = likely.length && (!fits.length || this.rng.chance(feel)) ? likely : fits;
    if (from.length) return !lv.top || from.length <= 2 ? this.rng.pick(from) : this.rng.pick(ranked(from).slice(0, lv.top));
    // Nothing it can think of fits: any legal word will do.
    for (let k = 0; k < 200; k++) {
      const w = this.rng.pick(pool);
      if (legal(w)) return w;
    }
    return this.rng.pick(pool);
  }

  private schedule(p: Seat): void {
    const lv = LEVELS[this.level];
    const [lo, hi] = p.rows.length ? lv.think : lv.first;
    const secs = (lo + this.rng.next() * (hi - lo)) * this.botPace;
    p.next = this.clock + Math.max(1, Math.round(secs * SEC));
  }

  // ---- players coming and going ----

  addPlayer(p: Player): boolean {
    if (this.done || !Number.isInteger(p.slot) || p.slot < 0 || p.slot > 63 || this.seats.some((x) => x.slot === p.slot)) return false;
    if (this.here().length >= MAX_PLAYERS) return false;
    const s = newSeat(p);
    this.seats.push(s);
    // Nobody has guessed yet during the countdown, so they're in; otherwise next round.
    if (this.phase === 'count') this.dealIn(s);
    return true;
  }

  drop(slot: number): void {
    const p = this.seatOf(slot);
    if (!p || p.out) return;
    p.out = true;
    if (this.done) return;
    if (this.here().length < MIN_PLAYERS) {
      this.early = true;
      this.finish();
      return;
    }
    this.checkDone();
  }

  // ---- simulation ----

  tick(): void {
    if (this.done) return;
    this.clock++;
    if (this.phase === 'play') {
      for (const p of this.seats) {
        if (!p.bot || !p.playing || p.out || p.solved || p.failed || this.clock < p.next) continue;
        this.guess(p, this.botWord(p));
        if (!p.solved && !p.failed) this.schedule(p);
      }
    }
    if (--this.phaseT > 0) return;
    switch (this.phase) {
      case 'count':
        this.startPlay();
        break;
      case 'play':
        this.endRound();
        break;
      case 'reveal':
        this.newRound();
        break;
      default:
        break;
    }
  }

  input(slot: number, data: unknown): void {
    const p = this.seatOf(slot);
    const o = data as Record<string, unknown> | null;
    if (!p || p.out || this.done || !o || typeof o !== 'object' || Array.isArray(o)) return;
    if (o.a !== 'g' || typeof o.w !== 'string' || o.w.length > 16) return;
    const w = norm(o.w).replace(/ /g, '');
    if (!/^[a-z]{5}$/.test(w)) return;
    if (this.phase === 'count') this.lockOpener(p, w);
    else this.guess(p, w);
  }

  // ---- views ----

  view(slot: number | null): WordRushView {
    const shown = this.phase === 'reveal' || this.phase === 'over';
    const ps: WordRushRow[] = [];
    for (const p of this.seats) {
      // Someone who left before this round and never scored has nothing to show.
      if (p.out && !p.rows.length && !p.score) continue;
      let f = 0;
      if (p.solved) f |= F_SOLVED;
      if (p.failed) f |= F_FAILED;
      if (p.out) f |= F_LEFT;
      if (!p.playing && !p.out) f |= F_WAIT;
      if (p.slot === this.firstSolver) f |= F_FIRST;
      const row: WordRushRow = { s: p.slot, sc: p.score, f, m: p.rows.map((r) => r.m).join('') };
      // Letters: your own, and everyone's once the round is over.
      if (p.rows.length && (shown || p.slot === slot)) row.w = p.rows.map((r) => r.w).join('');
      if (p.gain) row.g = p.gain;
      if (p.solved) row.tm = Math.round(p.solveT / SEC);
      if (p.out) row.nk = p.nick;
      ps.push(row);
    }
    const view: WordRushView = {
      ph: this.phase,
      t: this.phase === 'over' ? 0 : Math.max(0, Math.ceil(this.phaseT / SEC)),
      T: this.phaseLen,
      r: this.round,
      R: this.rounds,
      pk: this.packId,
      d: this.dict ? 1 : 0,
      hm: this.hard ? 1 : 0,
      ps,
    };
    if (shown) view.w = this.word;
    if (this.early) view.x = 1;
    const me = slot === null ? undefined : this.seatOf(slot);
    if (me && me.rej) view.rj = [me.rej, me.why];
    if (me && me.opener && this.phase === 'count') view.op = me.opener;
    return view;
  }

  standings(): Standing[] {
    return [...this.seats]
      .sort((a, b) => Number(a.out) - Number(b.out) || b.score - a.score || b.solves - a.solves || a.spent - b.spent || a.slot - b.slot)
      .map((p) => ({
        slot: p.slot,
        nick: p.nick,
        score: p.score,
        // Most important first: the results screen may only have room for the start.
        detail: `${p.solves}/${p.played} words${p.solves ? ` · ${(p.spent / p.solves).toFixed(1)} avg` : ''}${p.firsts ? ` · ${p.firsts}× first` : ''}${p.out ? ' · left' : ''}`,
      }));
  }

  summary(): string[] {
    const played = this.history.length;
    const grids = this.history.reduce((n, h) => n + h.of, 0);
    const cracked = this.history.reduce((n, h) => n + h.solved, 0);
    const spent = this.seats.reduce((n, p) => n + p.spent, 0);
    if (!played) return ['the match ended before the first round was over'];
    const lines = [`${played} round${played === 1 ? '' : 's'} · ${cracked} of ${grids} grids cracked${cracked ? ` · ${(spent / cracked).toFixed(1)} guesses on average` : ''}`];
    const by = (pick: (p: Seat) => number, better: (a: number, b: number) => boolean) => {
      let best: Seat | undefined;
      for (const p of this.seats) if (pick(p) > 0 && (!best || better(pick(p), pick(best)))) best = p;
      return best;
    };
    const fast = by((p) => p.fastest + 1, (a, b) => a < b);
    if (fast) lines.push(`fastest fingers: ${fast.nick} cracked ${fast.fastWord.toUpperCase()} in ${mmss(Math.round(fast.fastest / SEC))}`);
    const lucky = by((p) => p.luck, (a, b) => a < b);
    if (lucky && lucky.luck <= 2) lines.push(`luckiest guess: ${lucky.nick} got ${lucky.luckWord.toUpperCase()} in ${lucky.luck === 1 ? 'ONE' : 'two'}${lucky.luck === 1 ? '!' : ''}`);
    const firsts = by((p) => p.firsts, (a, b) => a > b);
    if (firsts && firsts.firsts > 1) lines.push(`quickest draw: ${firsts.nick} was first to crack it ${firsts.firsts} times`);
    const clutch = by((p) => p.clutch, (a, b) => a > b);
    if (clutch) lines.push(`nerves of steel: ${clutch.nick} got it on the very last guess${clutch.clutch > 1 ? ` ${clutch.clutch} times` : ''}`);
    const lost = this.history.find((h) => h.of > 0 && h.solved === 0);
    if (lost) lines.push(`the one that got away: nobody cracked ${lost.word.toUpperCase()}`);
    const fights = by((p) => p.refused, (a, b) => a > b);
    if (fights && fights.refused >= 3) lines.push(`"is that even a word?": ${fights.nick} had ${fights.refused} guesses turned away`);
    return lines;
  }
}

// ---- the view on the wire ----

export interface WordRushRow {
  s: number; // seat
  sc: number; // score
  f: number; // F_* flags
  m: string; // this round's marks, five digits per guess
  w?: string; // the letters, five per guess: your own seat, and everyone's at the reveal
  g?: number; // points this round
  tm?: number; // seconds to crack it
  nk?: string; // nick of someone who left
}

export interface WordRushView {
  ph: Ph;
  t: number; // seconds left in the phase
  T: number; // seconds the phase started with
  r: number;
  R: number;
  pk: PackId;
  d: 0 | 1; // guesses must be dictionary words
  hm: 0 | 1; // hard mode
  ps: WordRushRow[];
  rj?: [number, string]; // your last refused guess: a counter and why
  op?: string; // your opener, locked in during the countdown
  w?: string; // the word, once the round is over
  x?: 1; // the match ended early: too few players left
}

/** A frame from the host, checked field by field; every string comes out clean. */
function readView(f: unknown): WordRushView | null {
  const o = f as Record<string, unknown> | null;
  if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.ph !== 'string' || !PHASES.has(o.ph) || !Array.isArray(o.ps)) return null;
  const ps: WordRushRow[] = [];
  for (const x of o.ps.slice(0, MAX_PLAYERS + 4)) {
    const r = x as Record<string, unknown> | null;
    if (!r || typeof r !== 'object' || Array.isArray(r)) continue;
    const raw = typeof r.m === 'string' ? r.m.slice(0, LEN * ROWS) : '';
    const m = /^[012]*$/.test(raw) ? raw.slice(0, raw.length - (raw.length % LEN)) : '';
    const row: WordRushRow = { s: int(r.s, 0, 63, 0), sc: int(r.sc, -999999, 999999, 0), f: int(r.f, 0, 255, 0), m };
    if (typeof r.w === 'string' && m && r.w.length === m.length && /^[a-z]+$/.test(r.w)) row.w = r.w;
    if (r.g !== undefined) row.g = int(r.g, -9999, 9999, 0);
    if (r.tm !== undefined) row.tm = int(r.tm, 0, 999, 0);
    if (typeof r.nk === 'string') row.nk = clean(str(r.nk, 32), 32);
    if (!ps.some((p) => p.s === row.s)) ps.push(row);
  }
  const view: WordRushView = {
    ph: o.ph as Ph,
    t: int(o.t, 0, 999, 0),
    T: int(o.T, 1, 999, 1),
    r: int(o.r, 0, 99, 0),
    R: int(o.R, 1, 99, 1),
    pk: typeof o.pk === 'string' && PACK_IDS.has(o.pk) ? (o.pk as PackId) : 'english',
    d: o.d === 1 ? 1 : 0,
    hm: o.hm === 1 ? 1 : 0,
    ps,
  };
  if (Array.isArray(o.rj)) view.rj = [int(o.rj[0], 0, 1e9, 0), clean(str(o.rj[1], 60), 60)];
  if (typeof o.w === 'string' && /^[a-z]{5}$/.test(o.w)) view.w = o.w;
  if (typeof o.op === 'string' && /^[a-z]{5}$/.test(o.op)) view.op = o.op;
  if (o.x === 1) view.x = 1;
  return view;
}

// ---- client: layout ----

const ACCENT = C.bgreen;
const MARK_BG = [C.gray, C.yellow, C.green] as const; // big tiles: miss, elsewhere, right spot
const MARK_FG = [C.gray, C.byellow, C.bgreen] as const; // squares and keys
const FLIP_MS = 110; // a new row turns over one tile at a time
const SHAKE_MS = 480;
const NOTE_MS = 1800;
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Your own grid: tile width and height (3 = a tile with half-block caps), gaps, overall size. */
interface GridSt {
  tw: number;
  th: 1 | 3;
  gx: number;
  gy: number;
  w: number;
  h: number;
}
const GRID: GridSt[] = [
  { tw: 7, th: 3, gx: 1, gy: 0, w: 39, h: 18 },
  { tw: 5, th: 3, gx: 1, gy: 0, w: 29, h: 18 },
  { tw: 5, th: 1, gx: 1, gy: 1, w: 29, h: 11 },
  { tw: 3, th: 1, gx: 1, gy: 1, w: 19, h: 11 },
  { tw: 3, th: 1, gx: 1, gy: 0, w: 19, h: 6 },
];

/** The on-screen keyboard: key width, gap, overall width (three rows tall). */
interface KbSt {
  kw: number;
  gap: number;
  w: number;
}
const KB: KbSt[] = [
  { kw: 3, gap: 1, w: 39 },
  { kw: 3, gap: 0, w: 30 },
  { kw: 1, gap: 1, w: 19 },
];
const PAIRS: readonly [number, number][] = [[0, 0], [1, 1], [2, 0], [2, 1], [3, 2], [4, 2]];
const SMALL_CAPPED: GridSt = { tw: 3, th: 3, gx: 1, gy: 0, w: 19, h: 18 }; // big reveal grids

/** A cell in a packed area of grids: content width, total height, name widths to try, gap. */
interface CellSt {
  id: string;
  w: number;
  h: number;
  names: number[];
  gapX: number;
}
// Rivals: squares only. L: two-cell blocks with gaps; M: ■ ■ ■ ■ ■; S: ■■■■■.
const MINI: CellSt[] = [
  { id: 'L', w: 14, h: 13, names: [16, 14], gapX: 3 },
  { id: 'M', w: 9, h: 8, names: [12, 10, 9], gapX: 2 },
  { id: 'S', w: 5, h: 8, names: [8, 7, 6], gapX: 1 },
];
// The reveal: letters on colored tiles. X: capped tiles like your own grid, A: " C " with gaps,
// B: " C " packed, C: C C C C C, D: CCCCC.
const RCELL: CellSt[] = [
  { id: 'X', w: 19, h: 20, names: [19], gapX: 3 },
  { id: 'A', w: 19, h: 8, names: [19], gapX: 3 },
  { id: 'B', w: 15, h: 8, names: [15], gapX: 2 },
  { id: 'C', w: 9, h: 8, names: [12, 10, 9], gapX: 2 },
  { id: 'D', w: 5, h: 8, names: [8, 7, 6], gapX: 1 },
];

interface Packed {
  st: CellSt;
  cw: number;
  cols: number;
  rows: number;
  gapY: number;
  w: number;
  h: number;
}

/** Lay `n` cells out in at most `aw` x `ah`, trying the styles biggest first. */
function packCells(n: number, aw: number, ah: number, styles: readonly CellSt[]): Packed | null {
  if (n <= 0) return { st: styles[0]!, cw: 0, cols: 0, rows: 0, gapY: 0, w: 0, h: 0 };
  for (const st of styles) {
    for (const gapY of [1, 0]) {
      for (const name of st.names) {
        const cw = Math.max(name, st.w);
        const fitCols = Math.floor((aw + st.gapX) / (cw + st.gapX));
        if (fitCols < 1) continue;
        const rows = Math.ceil(n / Math.min(n, fitCols));
        const cols = Math.ceil(n / rows);
        const h = rows * st.h + (rows - 1) * gapY;
        if (h <= ah) return { st, cw, cols, rows, gapY, w: cols * cw + (cols - 1) * st.gapX, h };
      }
    }
  }
  return null;
}

interface PlayPlan {
  kind: 'play';
  g: GridSt;
  k: KbSt;
  lw: number; // the left column: grid, message line, keyboard
  gap: number;
  mini: Packed;
  w: number; // content below the header
  h: number;
}
interface WatchPlan {
  kind: 'watch';
  mini: Packed;
  w: number;
  h: number;
}
interface RevealPlan {
  kind: 'reveal';
  banner: 'big' | 'half' | 'text';
  cells: Packed;
  w: number;
  h: number;
}
type Plan = PlayPlan | WatchPlan | RevealPlan;

function playPlan(n: number, W: number, H: number): PlayPlan | null {
  for (const [gi, ki] of PAIRS) {
    const g = GRID[gi]!;
    const k = KB[ki]!;
    const lw = Math.max(g.w, k.w);
    const base = g.h + 1 + 3; // grid, message line, keyboard
    if (lw > W || base + 1 > H) continue;
    const gap = H - 1 - base >= 3 ? 1 : 0;
    const mini = packCells(n, W - lw - 3, H - 1 - gap, MINI);
    if (!mini) continue;
    const w = n ? lw + 3 + mini.w : lw;
    return { kind: 'play', g, k, lw, gap, mini, w, h: Math.max(base + 2 * gap, gap + mini.h) };
  }
  return null;
}

function watchPlan(n: number, W: number, H: number): WatchPlan | null {
  const mini = packCells(n, W - 2, H - 3, MINI);
  return mini ? { kind: 'watch', mini, w: Math.max(mini.w, 40), h: mini.h + 2 } : null;
}

const BANNERS = { big: 5, half: 3, text: 1 } as const;
const REVEAL_TRIES: readonly ['big' | 'half' | 'text', string][] = [
  ['big', 'X'], ['big', 'A'], ['big', 'B'], ['half', 'A'], ['half', 'B'], ['big', 'C'], ['half', 'C'], ['text', 'A'], ['text', 'B'], ['text', 'C'], ['big', 'D'], ['half', 'D'], ['text', 'D'],
];

function revealPlan(n: number, W: number, H: number): RevealPlan | null {
  for (const [banner, id] of REVEAL_TRIES) {
    const bh = BANNERS[banner];
    if (banner !== 'text' && bigWidth('WORDS', banner) > W) continue;
    const st = RCELL.find((c) => c.id === id)!;
    const room = H - 1 - bh - 2; // header, banner, the line under it and a gap
    const cells = packCells(Math.max(1, n), W, room, [st]);
    if (cells) return { kind: 'reveal', banner, cells, w: Math.max(cells.w, bigWidth('WORDS', banner === 'text' ? 'half' : banner)), h: bh + 2 + cells.h };
  }
  return null;
}

// ---- client ----

interface TileRow {
  w: string; // letters
  m: string | null; // marks, or null while typed but not checked
  cur: boolean; // the row being typed
}

class WordRushClient implements GameClient {
  private buf = ''; // letters typed for the next guess
  private pend = ''; // a guess sent to the host, not yet answered
  private pendAt = 0;
  private pendRows = 0;
  private round = -1; // the round this state belongs to
  private phase = '';
  private seen = 0; // my rows when last synced
  private flipRow = -1;
  private flipAt = -1e9;
  private rej: number | null = null;
  private shakeAt = -1e9;
  private note = '';
  private revealRound = -1;
  private revealAt = 0;

  // ---- who is who ----

  private mine(v: WordRushView, ctx: ViewCtx): WordRushRow | undefined {
    return ctx.me === null ? undefined : v.ps.find((r) => r.s === ctx.me);
  }

  private name(v: WordRushView, ctx: ViewCtx, slot: number): string {
    const row = v.ps.find((r) => r.s === slot);
    return clean(row?.nk ?? ctx.nick(slot), 32);
  }

  /** In this round: playing, or left part way (their squares stay). */
  private inRound(r: WordRushRow): boolean {
    return !(r.f & F_WAIT) && !(r.f & F_LEFT && !r.m);
  }

  private rivals(v: WordRushView, ctx: ViewCtx): WordRushRow[] {
    return v.ps.filter((r) => r.s !== ctx.me && this.inRound(r));
  }

  private rowsOf(r: WordRushRow | undefined): { w: string; m: string }[] {
    const out: { w: string; m: string }[] = [];
    if (!r) return out;
    for (let i = 0; i + LEN <= r.m.length; i += LEN) out.push({ w: (r.w ?? '').slice(i, i + LEN), m: r.m.slice(i, i + LEN) });
    return out;
  }

  /** Still guessing this round (the countdown counts: you can type your opener). */
  private guessing(v: WordRushView, me: WordRushRow | undefined): me is WordRushRow {
    return !!me && (v.ph === 'count' || v.ph === 'play') && !(me.f & (F_SOLVED | F_FAILED | F_LEFT | F_WAIT)) && me.m.length < LEN * ROWS;
  }

  // ---- local state ----

  private sync(v: WordRushView, ctx: ViewCtx): void {
    const me = this.mine(v, ctx);
    const n = me ? me.m.length / LEN : 0;
    if (v.r !== this.round || (v.ph === 'count' && this.phase !== 'count') || n < this.seen) {
      this.round = v.r;
      this.buf = '';
      this.pend = '';
      this.seen = n;
      this.flipRow = -1;
      this.note = '';
      if (v.ph === 'count') this.revealRound = -1;
    }
    this.phase = v.ph;
    if ((v.ph === 'reveal' || v.ph === 'over') && this.revealRound !== v.r) {
      this.revealRound = v.r;
      this.revealAt = ctx.now;
    }
    if (n > this.seen) {
      this.flipRow = n - 1;
      this.flipAt = ctx.now;
      this.note = ''; // a guess went in: the last complaint is old news
    }
    if (this.pend && n > this.pendRows) this.pend = '';
    this.seen = n;
    const rj = v.rj?.[0] ?? 0;
    if (this.rej === null) this.rej = rj;
    else if (rj !== this.rej) {
      this.rej = rj;
      if (this.pend) {
        this.buf = this.pend;
        this.pend = '';
      }
      this.shake(v.rj?.[1] || 'not allowed', ctx.now);
    }
    // The host never answered (a lost message): give the word back to send again.
    // A locked-in opener waits for GO, so only a guess sent during play times out.
    if (this.pend && v.ph === 'play' && Math.abs(ctx.now - this.pendAt) > 2500) {
      this.buf = this.pend;
      this.pend = '';
    }
  }

  private shake(why: string, now: number): void {
    this.note = why;
    this.shakeAt = now;
  }

  // ---- input ----

  key(k: Key, frame: unknown, ctx: ViewCtx): unknown {
    const v = readView(frame);
    if (!v) return undefined;
    this.sync(v, ctx);
    if (k.ctrl || k.meta) return undefined;
    const me = this.mine(v, ctx);
    // Not guessing: let T and Tab open the chat, Esc leave.
    if (!this.guessing(v, me)) return undefined;
    const room = ROWS - me.m.length / LEN - (this.pend ? 1 : 0);
    const name = k.name;
    if (name.length === 1 && name >= 'a' && name <= 'z') {
      if (room > 0 && this.buf.length < LEN) this.buf += name;
      return null;
    }
    if (name === 'backspace' || name === 'delete') {
      this.buf = this.buf.slice(0, -1);
      return null;
    }
    if (name === 'enter') return this.send(v, me, ctx);
    return undefined;
  }

  /** Enter: check the word here (instant feedback), then send it. In the countdown it locks in the opener. */
  private send(v: WordRushView, me: WordRushRow, ctx: ViewCtx): unknown {
    if (v.ph === 'count' && (this.pend || v.op)) {
      this.shake('your opener is locked in — wait for GO', ctx.now);
      return null;
    }
    if (this.pend) return null;
    const w = this.buf;
    if (w.length < LEN) {
      this.shake(w ? 'not enough letters' : 'type a five-letter word', ctx.now);
      return null;
    }
    const rows = this.rowsOf(me);
    let why = '';
    if (rows.some((r) => r.w === w)) why = `you already tried ${w.toUpperCase()}`;
    else if (v.d && !VALID.has(w)) why = `${w.toUpperCase()} is not in the word list`;
    else if (v.hm) why = hardMiss(w, rows);
    if (why) {
      this.shake(why, ctx.now);
      return null;
    }
    this.pend = w;
    this.pendAt = ctx.now;
    this.pendRows = rows.length;
    this.buf = '';
    return { a: 'g', w };
  }

  // ---- size ----

  private plan(v: WordRushView, ctx: ViewCtx, W: number, H: number): Plan | null {
    if (W < 36 || H < 10) return null;
    if (v.ph === 'reveal' || v.ph === 'over') return revealPlan(v.ps.filter((r) => this.inRound(r)).length, W, H);
    const me = this.mine(v, ctx);
    const n = this.rivals(v, ctx).length;
    if (!me || me.f & (F_WAIT | F_LEFT)) return watchPlan(n, W, H);
    return playPlan(n, W, H);
  }

  measure(frame: unknown, aw: number, ah: number): { w: number; h: number } | null {
    const v = readView(frame);
    if (!v) return null;
    const W = Math.min(aw, 140);
    const H = Math.min(ah, 44);
    // Every seat sizes for the busiest layout of this frame (a player's own grid
    // plus every rival), so the board doesn't jump between phases.
    if (!this.fits(v, W, H)) return null;
    return { w: W, h: H };
  }

  /** Does every layout this table can show fit in W x H? */
  private fits(v: WordRushView, W: number, H: number): boolean {
    const n = v.ps.filter((r) => this.inRound(r)).length;
    return !!playPlan(Math.max(0, n - 1), W, H) && !!revealPlan(n, W, H) && !!watchPlan(n, W, H);
  }

  need(frame: unknown): { w: number; h: number } {
    const v = readView(frame);
    if (!v) return { w: 60, h: 16 };
    let best: { w: number; h: number } | null = null;
    for (let h = 14; h <= 44; h++) {
      for (let w = 48; w <= 140; w += 2) {
        if (best && w * h >= best.w * best.h) break;
        if (this.fits(v, w, h)) {
          best = { w, h };
          break;
        }
      }
    }
    return best ?? { w: 140, h: 44 };
  }

  // ---- text ----

  help(frame: unknown, ctx: ViewCtx): string {
    const v = readView(frame);
    if (!v) return '';
    const me = this.mine(v, ctx);
    if (v.ph === 'over') return 'match over';
    if (v.ph === 'reveal') return v.r >= v.R ? `final scores in ${v.t}s` : `next round in ${v.t}s`;
    if (!me) return 'watching — you can play from the next match';
    if (me.f & F_WAIT) return "you're in from the next round";
    if (me.f & F_SOLVED) return 'cracked it! watch the others finish';
    if (me.f & F_FAILED) return 'out of guesses — the word comes at the reveal';
    if (v.ph === 'count') return 'type your opener · Enter locks it in for GO';
    return 'type a word · Enter guess · Backspace delete · Tab chat';
  }

  /** While you're guessing, T types a letter, so the bottom line offers Tab for chat instead. */
  bottomLine(frame: unknown, ctx: ViewCtx): string | null {
    const v = readView(frame);
    if (!v || !this.guessing(v, this.mine(v, ctx))) return null;
    return `${this.help(frame, ctx)}${v.ph === 'count' ? ' · Tab chat' : ''} · Esc leave`;
  }

  /** The words in play, for the screen's title bar (the board shows the round and the clock). */
  status(frame: unknown, _ctx: ViewCtx): string {
    const v = readView(frame);
    if (!v) return '';
    const words = v.pk === 'english' ? (v.d ? 'English words' : 'English, any letters') : v.pk === 'hinglish' ? 'Hinglish words' : '18+ words';
    return `${words}${v.hm ? ' · hard mode' : ''}`;
  }

  scoreboard(frame: unknown, ctx: ViewCtx): SideLine[] {
    const v = readView(frame);
    if (!v) return [];
    const lines: SideLine[] = [];
    // 24 cells beside the color swatch: name, score, this round's points, a tag
    for (const r of [...v.ps].sort((a, b) => b.sc - a.sc || a.s - b.s)) {
      const tag = r.f & F_LEFT ? ' left' : r.f & F_WAIT ? ' next' : r.f & F_SOLVED ? ' √' : r.f & F_FAILED ? ' ×' : '';
      const gain = r.g ? ` +${r.g}` : '';
      lines.push({
        slot: r.s,
        text: `${pad(fit(this.name(v, ctx, r.s), 9), 9)}${pad(String(r.sc), 5, 'right')}${gain}${tag}`.slice(0, 24),
        fg: r.s === ctx.me ? C.bwhite : r.f & (F_LEFT | F_WAIT) ? C.gray : -1,
        at: r.s === ctx.me ? BOLD : 0,
      });
    }
    // Kept within the side panel's 27 cells.
    lines.push({ text: '' });
    lines.push({ text: `${PACKS[v.pk].label} · ${v.d ? 'dictionary on' : 'any 5 letters'}`, fg: C.gray });
    if (v.hm) lines.push({ text: 'hard mode: use your hints', fg: C.gray });
    lines.push({ text: `+${PTS.solve} crack it`, fg: C.gray });
    lines.push({ text: `+${PTS.spare} each guess to spare`, fg: C.gray });
    lines.push({ text: `+${PTS.speed} speed · +${PTS.first} first`, fg: C.gray });
    lines.push({ text: `no crack: +${PTS.green} per green`, fg: C.gray });
    return lines;
  }

  // ---- drawing ----

  draw(s: Surface, frame: unknown, ctx: ViewCtx): void {
    const v = readView(frame);
    if (!v) return;
    this.sync(v, ctx);
    const plan = this.plan(v, ctx, s.w, s.h);
    const blink = Math.floor(ctx.now / 400) % 2 === 0;
    this.header(s, v, ctx, blink);
    if (!plan) {
      s.center(s.h >> 1, 'make the window a little bigger', C.byellow);
      return;
    }
    // The header stays on top; everything else sits in the middle of the rest.
    const x0 = Math.max(0, (s.w - plan.w) >> 1);
    const y0 = 1 + Math.max(0, (s.h - 1 - plan.h) >> 1);
    if (plan.kind === 'reveal') this.drawReveal(s, y0, plan, v, ctx);
    else if (plan.kind === 'watch') this.drawWatch(s, x0, y0, plan, v, ctx);
    else this.drawPlay(s, x0, y0, plan, v, ctx, blink);
  }

  private header(s: Surface, v: WordRushView, ctx: ViewCtx, blink: boolean): void {
    const shown = v.ph === 'reveal' || v.ph === 'over';
    const label = v.ph === 'over' ? ' MATCH OVER ' : v.ph === 'count' ? ` ROUND ${v.r} · GET READY ` : ` ROUND ${v.r} OF ${v.R} `;
    let x = s.text(0, 0, label, C.black, v.ph === 'count' ? C.byellow : ACCENT, BOLD) + 1;
    if (v.pk === 'adult') x += s.text(x, 0, ' 18+ ', C.bwhite, C.red, BOLD) + 1;
    // the clock, right-aligned
    let right = s.w;
    if (v.ph === 'play') {
      const secs = mmss(v.t);
      const bw = Math.max(6, Math.min(20, Math.floor(s.w / 6)));
      const full = Math.max(0, Math.min(bw, Math.round((bw * v.t) / v.T)));
      const tc = v.t <= 10 ? C.bred : v.t * 3 <= v.T ? C.byellow : C.bgreen;
      right = s.w - bw - cells(secs) - 1;
      s.text(right, 0, '█'.repeat(full), tc);
      s.text(right + full, 0, '░'.repeat(bw - full), C.gray);
      s.text(s.w - cells(secs), 0, secs, v.t <= 10 && blink ? C.bred : C.bwhite, -1, BOLD);
    } else if (v.ph !== 'over') {
      const t = v.ph === 'count' ? `go in ${v.t}` : v.r >= v.R ? `final scores in ${v.t}s` : `next round in ${v.t}s`;
      right = s.w - cells(t);
      s.text(right, 0, t, v.ph === 'count' ? C.byellow : C.gray, -1, BOLD);
    }
    // progress in the middle
    const room = right - x - 2;
    if (room < 8) return;
    const live = v.ps.filter((r) => this.inRound(r) && !(r.f & F_LEFT));
    const solved = live.filter((r) => r.f & F_SOLVED).length;
    let what = '';
    let fg: number = C.gray;
    if (shown) {
      what = solved ? `${solved} of ${live.length} cracked it` : 'nobody cracked it';
      fg = solved ? C.bgreen : C.byellow;
    } else if (v.ph === 'play') {
      const busy = live.filter((r) => !(r.f & (F_SOLVED | F_FAILED))).length;
      what = !busy ? "everyone's done!" : solved ? `${solved} of ${live.length} cracked it` : `${live.length} racing`;
      fg = solved ? C.bgreen : C.gray;
    }
    if (what) s.text(right - 2 - Math.min(room, cells(what)), 0, fit(what, room), fg, -1, BOLD);
  }

  // ---- playing ----

  private drawPlay(s: Surface, x0: number, y0: number, P: PlayPlan, v: WordRushView, ctx: ViewCtx, blink: boolean): void {
    const me = this.mine(v, ctx)!;
    const rows = this.rowsOf(me);
    const now = ctx.now;
    const guessing = this.guessing(v, me);
    // grid rows: checked guesses, the one waiting on the host (or for GO), the one being typed
    const tiles: TileRow[] = rows.map((r) => ({ w: r.w, m: r.m, cur: false }));
    const waiting = this.pend || (v.ph === 'count' ? (v.op ?? '') : '');
    if (waiting && tiles.length < ROWS) tiles.push({ w: waiting, m: null, cur: false });
    if (guessing && tiles.length < ROWS) tiles.push({ w: this.buf, m: null, cur: true });
    const gx = x0 + ((P.lw - P.g.w) >> 1);
    const gy = y0 + P.gap;
    const shaking = now - this.shakeAt < SHAKE_MS && now >= this.shakeAt;
    const dx = shaking ? [1, -1, 1, -1, 0][Math.floor((now - this.shakeAt) / (SHAKE_MS / 5))] ?? 0 : 0;
    for (let r = 0; r < ROWS; r++) {
      const t = tiles[r];
      const y = gy + r * (P.g.th + P.g.gy);
      const flipping = t && r === this.flipRow && now - this.flipAt < FLIP_MS * LEN && now >= this.flipAt;
      for (let i = 0; i < LEN; i++) {
        const x = gx + i * (P.g.tw + P.g.gx) + (t?.cur ? dx : 0);
        if (!t) {
          this.tile(s, x, y, P.g, '', -1, ctx, false, false);
          continue;
        }
        const ch = t.w[i] ?? '';
        let st = t.m === null ? (ch ? (t.cur ? 3 : 4) : -1) : Number(t.m[i]);
        if (flipping && now - this.flipAt < FLIP_MS * i) st = 3;
        this.tile(s, x, y, P.g, ch, st, ctx, t.cur && shaking, t.cur && i === t.w.length && blink);
      }
    }
    // the line under the grid
    const [msg, mfg] = this.message(v, me, rows.length, now);
    s.center(gy + P.g.h, fit(msg, P.lw), mfg, -1, BOLD, x0, P.lw);
    // keyboard
    this.keyboard(s, x0 + ((P.lw - P.k.w) >> 1), gy + P.g.h + 1 + P.gap, P.k, rows, ctx);
    // rivals
    const rx = x0 + P.lw + 3;
    const others = this.rivals(v, ctx);
    if (v.ph === 'count') this.countdown(s, others.length ? rx : x0, y0 + P.gap, others.length ? Math.max(P.mini.w, s.w - rx) : P.lw, P.g.h, v);
    else this.minis(s, rx, y0 + P.gap, P.mini, others, v, ctx);
  }

  private message(v: WordRushView, me: WordRushRow, n: number, now: number): [string, number] {
    if (this.note && now - this.shakeAt < NOTE_MS && now >= this.shakeAt) return [this.note, C.bred];
    if (me.f & F_SOLVED) return [`cracked it in ${n}! +${me.g ?? 0}${me.f & F_FIRST ? ' · FIRST!' : ''}`, C.bgreen];
    if (me.f & F_FAILED) return ['out of guesses — word at the reveal', C.byellow];
    if (v.ph === 'count') return this.pend || v.op ? ['locked in — it goes at GO', C.bgreen] : ['type your opener · Enter locks it in', C.byellow];
    if (this.pend) return ['checking…', C.gray];
    return [`guess ${Math.min(ROWS, n + 1)} of ${ROWS}${v.hm ? ' · hard mode' : ''}`, C.gray];
  }

  /**
   * One tile of your grid. st: -1 empty, 3 typed, 4 sent (waiting on the host,
   * or locked in for GO), 0 not in the word, 1 elsewhere, 2 right spot.
   */
  private tile(s: Surface, x: number, y: number, g: GridSt, ch: string, st: number, ctx: ViewCtx, bad: boolean, caret: boolean): void {
    const L = ch.toUpperCase();
    const mid = x + (g.tw >> 1);
    const marked = st >= 0 && st <= 2;
    const edge = bad ? C.bred : st === 3 ? C.bwhite : st === 4 ? C.bcyan : C.gray;
    if (g.th === 3) {
      if (!marked) {
        s.text(x, y, `┌${'─'.repeat(g.tw - 2)}┐`, edge);
        s.text(x, y + 1, `│${' '.repeat(g.tw - 2)}│`, edge);
        s.text(x, y + 2, `└${'─'.repeat(g.tw - 2)}┘`, edge);
        if (st >= 3) s.text(mid, y + 1, L, C.bwhite, -1, BOLD);
        else if (caret) s.text(mid, y + 1, '_', C.bwhite, -1, BOLD);
        return;
      }
      if (ctx.color) {
        const bg = MARK_BG[st as 0 | 1 | 2];
        s.text(x, y, '▄'.repeat(g.tw), bg);
        s.fill(x, y + 1, g.tw, 1, ' ', -1, bg);
        s.text(mid, y + 1, L, st === 0 ? C.bwhite : C.black, bg, BOLD);
        s.text(x, y + 2, '▀'.repeat(g.tw), bg);
      } else {
        // No color: right spot is solid, elsewhere is outlined, a miss is just the letter.
        if (st === 2) {
          s.text(x, y, '▄'.repeat(g.tw));
          s.text(x, y + 1, pad(L, g.tw, 'center'), -1, -1, BOLD | REVERSE);
          s.text(x, y + 2, '▀'.repeat(g.tw));
        } else if (st === 1) {
          s.text(x, y, `┌${'─'.repeat(g.tw - 2)}┐`, -1, -1, BOLD);
          s.text(x, y + 1, `│${pad(`(${L})`, g.tw - 2, 'center')}│`, -1, -1, BOLD);
          s.text(x, y + 2, `└${'─'.repeat(g.tw - 2)}┘`, -1, -1, BOLD);
        } else s.text(mid, y + 1, L.toLowerCase(), -1, -1, DIM);
      }
      return;
    }
    // one row tall
    if (!marked) {
      s.text(x, y, '[', edge);
      s.text(x + g.tw - 1, y, ']', edge);
      if (st >= 3) s.text(mid, y, L, C.bwhite, -1, BOLD);
      else if (caret) s.text(mid, y, '_', C.bwhite, -1, BOLD);
      else if (g.tw > 3) s.text(mid, y, '·', C.gray);
      return;
    }
    if (ctx.color) {
      const bg = MARK_BG[st as 0 | 1 | 2];
      s.fill(x, y, g.tw, 1, ' ', -1, bg);
      s.text(mid, y, L, st === 0 ? C.bwhite : C.black, bg, BOLD);
    } else if (st === 2) s.text(x, y, pad(L, g.tw, 'center'), -1, -1, BOLD | REVERSE);
    else if (st === 1) s.text(x, y, pad(`(${L})`, g.tw, 'center'), -1, -1, BOLD);
    else s.text(mid, y, L.toLowerCase(), -1, -1, DIM);
  }

  private keyboard(s: Surface, x0: number, y0: number, k: KbSt, rows: { w: string; m: string }[], ctx: ViewCtx): void {
    const known = new Map<string, number>();
    for (const r of rows) for (let i = 0; i < LEN; i++) known.set(r.w[i]!, Math.max(known.get(r.w[i]!) ?? -1, Number(r.m[i])));
    KEY_ROWS.forEach((keys, j) => {
      const rowW = keys.length * k.kw + (keys.length - 1) * k.gap;
      const x = x0 + ((k.w - rowW) >> 1);
      [...keys].forEach((ch, i) => {
        const st = known.get(ch);
        const kx = x + i * (k.kw + k.gap);
        const label = k.kw === 3 ? ` ${ch.toUpperCase()} ` : ch.toUpperCase();
        if (!ctx.color) {
          s.text(kx, y0 + j, label, -1, -1, st === 2 ? BOLD | REVERSE : st === 1 ? BOLD | UNDERLINE : st === 0 ? DIM : BOLD);
          return;
        }
        if (st === undefined) s.text(kx, y0 + j, label, C.black, C.white, BOLD);
        else if (st === 0) s.text(kx, y0 + j, label, C.gray, -1, 0);
        else s.text(kx, y0 + j, label, C.black, MARK_BG[st as 1 | 2], BOLD);
      });
      // Enter and Backspace hints beside the bottom row, when there's room.
      if (j === 2 && k.gap && x - x0 >= 6) {
        s.text(x0, y0 + j, '↵ ent', C.gray);
        s.text(x + rowW + 1, y0 + j, '← del', C.gray);
      }
    });
  }

  private countdown(s: Surface, x: number, y: number, w: number, h: number, v: WordRushView): void {
    const n = String(Math.max(1, v.t));
    const big = h >= 9 && bigWidth(n, 'big') <= w;
    const bh = big ? 5 : 3;
    const top = y + Math.max(0, (h - bh - 4) >> 1);
    s.center(top, `ROUND ${v.r} OF ${v.R}`, C.bwhite, -1, BOLD, x, w);
    bigText(s, x + ((w - bigWidth(n, big ? 'big' : 'half')) >> 1), top + 2, n, C.byellow, big ? 'big' : 'half');
    const words = v.pk === 'english' ? (v.d ? 'English words' : 'English, any letters') : v.pk === 'hinglish' ? 'Hinglish words — spell it desi' : '18+ words';
    s.center(top + 3 + bh, words, C.gray, -1, 0, x, w);
  }

  /** Rivals: name, squares, score. Their letters never reach this screen. */
  private minis(s: Surface, x0: number, y0: number, P: Packed, rows: WordRushRow[], v: WordRushView, ctx: ViewCtx): void {
    rows.forEach((r, i) => {
      const col = i % P.cols;
      const line = Math.floor(i / P.cols);
      this.mini(s, x0 + col * (P.cw + P.st.gapX), y0 + line * (P.st.h + P.gapY), P, r, v, ctx);
    });
  }

  private mini(s: Surface, x: number, y: number, P: Packed, r: WordRushRow, v: WordRushView, ctx: ViewCtx): void {
    const id = P.st.id;
    const gone = !!(r.f & (F_LEFT | F_WAIT));
    const mark = r.f & F_SOLVED ? '√' : r.f & F_FAILED ? '×' : '';
    const nm = fit(this.name(v, ctx, r.s), P.cw - (mark ? 2 : 0));
    s.text(x, y, nm, gone ? C.gray : seatColor(r.s), -1, BOLD);
    if (mark) s.text(x + cells(nm) + 1, y, mark, r.f & F_SOLVED ? (r.f & F_FIRST ? C.byellow : C.bgreen) : C.bred, -1, BOLD);
    const sq = id === 'L' ? 2 : 1;
    const step = id === 'L' ? 3 : id === 'M' ? 2 : 1;
    const pitch = id === 'L' ? 2 : 1;
    for (let row = 0; row < ROWS; row++) {
      const yy = y + 1 + row * pitch;
      for (let i = 0; i < LEN; i++) {
        const xx = x + i * step;
        const m = r.m[row * LEN + i];
        if (m === undefined) s.text(xx, yy, sq === 2 ? '░░' : '·', C.gray);
        else if (ctx.color) s.text(xx, yy, sq === 2 ? '██' : '■', gone ? C.gray : MARK_FG[Number(m) as 0 | 1 | 2]);
        else s.text(xx, yy, m === '2' ? (sq === 2 ? '██' : '■') : m === '1' ? (sq === 2 ? '▒▒' : '□') : sq === 2 ? '··' : '×', -1, -1, m === '2' ? BOLD : 0);
      }
    }
    const yy = y + P.st.h - 1;
    if (gone) {
      s.text(x, yy, r.f & F_LEFT ? 'left' : 'next round', C.gray);
      return;
    }
    const sx = s.text(x, yy, String(r.sc), C.bwhite, -1, BOLD);
    if (r.g && sx + 2 + cells(String(r.g)) <= P.cw) s.text(x + sx + 1, yy, `+${r.g}`, C.bgreen, -1, BOLD);
  }

  // ---- watching ----

  private drawWatch(s: Surface, x0: number, y0: number, P: WatchPlan, v: WordRushView, ctx: ViewCtx): void {
    const me = this.mine(v, ctx);
    const msg = me ? "you're in from the next round — here's the race so far" : 'watching the race — letters show at the reveal';
    s.center(y0, fit(msg, s.w), C.byellow, -1, BOLD);
    const rows = v.ps.filter((r) => this.inRound(r));
    if (v.ph === 'count') this.countdown(s, 0, y0 + 2, s.w, Math.max(8, s.h - y0 - 3), v);
    else this.minis(s, x0 + ((P.w - P.mini.w) >> 1), y0 + 2, P.mini, rows, v, ctx);
  }

  // ---- the reveal ----

  private drawReveal(s: Surface, y0: number, P: RevealPlan, v: WordRushView, ctx: ViewCtx): void {
    const word = (v.w ?? '').toUpperCase();
    const rows = v.ps.filter((r) => this.inRound(r)).sort((a, b) => (b.g ?? 0) - (a.g ?? 0) || a.s - b.s);
    const age = Math.max(0, ctx.now - this.revealAt);
    const solved = rows.filter((r) => r.f & F_SOLVED);
    const color = solved.length ? C.bgreen : C.byellow;
    // the word, a letter at a time
    const shown = word.slice(0, Math.min(LEN, 1 + Math.floor(age / 140)));
    let y = y0;
    if (P.banner === 'text') {
      s.center(y, `THE WORD WAS  ${[...word].join(' ')}`, color, -1, BOLD);
    } else {
      const bw = bigWidth(word || 'WORDS', P.banner);
      bigText(s, (s.w - bw) >> 1, y, shown, color, P.banner);
    }
    y += BANNERS[P.banner];
    const first = rows.find((r) => r.f & F_FIRST);
    const parts: [string, number][] = [];
    if (v.x) parts.push([`the match ended early — not enough players`, C.byellow]);
    else if (first) {
      parts.push([this.name(v, ctx, first.s), seatColor(first.s)]);
      parts.push([` cracked it first, in ${mmss(first.tm ?? 0)} · ${solved.length} of ${rows.length} got it`, C.bwhite]);
    } else parts.push([`nobody cracked ${word} — tough one!`, C.byellow]);
    this.line(s, y, parts);
    y += 2;
    const C0 = P.cells;
    const cx = Math.max(0, (s.w - C0.w) >> 1);
    rows.forEach((r, i) => {
      const col = i % C0.cols;
      const line = Math.floor(i / C0.cols);
      this.revealCell(s, cx + col * (C0.cw + C0.st.gapX), y + line * (C0.st.h + C0.gapY), C0, r, v, ctx, age);
    });
  }

  /** A centered line in a few colors, cut to fit. */
  private line(s: Surface, y: number, parts: [string, number][]): void {
    const total = parts.reduce((n, [t]) => n + cells(t), 0);
    let x = Math.max(0, (s.w - total) >> 1);
    for (const [t, fg] of parts) {
      if (x >= s.w) break;
      x += s.text(x, y, fit(t, s.w - x), fg, -1, BOLD);
    }
  }

  private revealCell(s: Surface, x: number, y: number, P: Packed, r: WordRushRow, v: WordRushView, ctx: ViewCtx, age: number): void {
    const id = P.st.id;
    const big = id === 'X';
    const tw = big || id === 'A' || id === 'B' ? 3 : 1;
    const gx = big || id === 'A' || id === 'C' ? 1 : 0;
    const mark = r.f & F_SOLVED ? '√' : r.f & F_FAILED ? '×' : '';
    const room = P.cw - (mark ? 2 : 0);
    const you = `${this.name(v, ctx, r.s)} (you)`;
    const nm = r.s === ctx.me && cells(you) <= room ? you : fit(this.name(v, ctx, r.s), room);
    s.text(x, y, nm, r.f & F_LEFT ? C.gray : seatColor(r.s), -1, BOLD);
    if (mark) s.text(x + cells(nm) + 1, y, mark, r.f & F_SOLVED ? (r.f & F_FIRST ? C.byellow : C.bgreen) : C.bred, -1, BOLD);
    const letters = r.w ?? '';
    for (let row = 0; row < ROWS; row++) {
      const yy = y + 1 + row * (big ? 3 : 1);
      for (let i = 0; i < LEN; i++) {
        const xx = x + i * (tw + gx);
        const m = r.m[row * LEN + i];
        const L = (letters[row * LEN + i] ?? '').toUpperCase();
        if (big) {
          this.tile(s, xx, yy, SMALL_CAPPED, L || '?', m === undefined ? -1 : Number(m), ctx, false, false);
          continue;
        }
        if (m === undefined) {
          s.text(xx + (tw >> 1), yy, '·', C.gray);
          continue;
        }
        const st = Number(m) as 0 | 1 | 2;
        if (ctx.color) {
          s.fill(xx, yy, tw, 1, ' ', -1, MARK_BG[st]);
          s.text(xx + (tw >> 1), yy, L || '?', st === 0 ? C.bwhite : C.black, MARK_BG[st], BOLD);
        } else s.text(xx, yy, tw === 3 ? (st === 1 ? `(${L})` : ` ${L} `) : L, -1, -1, st === 2 ? BOLD | REVERSE : st === 1 ? BOLD | UNDERLINE : DIM);
      }
    }
    // points this round, counting up
    const yy = y + P.st.h - 1;
    const g = r.g ?? 0;
    const shownG = Math.round(g * Math.min(1, age / 900));
    let px = 0;
    if (r.f & F_LEFT) px = s.text(x, yy, 'left', C.gray);
    else if (g) px = s.text(x, yy, `+${shownG}`, r.f & F_SOLVED ? C.bgreen : C.byellow, -1, BOLD);
    else px = s.text(x, yy, '+0', C.gray);
    const total = P.cw - px >= cells(String(r.sc)) + 7 ? `${r.sc} pts` : String(r.sc);
    if (P.cw - px >= cells(total) + 2) s.text(x + P.cw - cells(total), yy, total, C.white);
  }
}

export const wordrushGame: GameDef = {
  id: 'wordrush',
  title: 'Word Rush',
  tag: 'race your friends to crack the same five-letter word',
  genre: 'party',
  min: MIN_PLAYERS,
  max: MAX_PLAYERS,
  bots: true,
  accent: ACCENT,
  about: `Race to crack the same secret five-letter word, six guesses each: letters come back green (right spot), yellow (wrong spot) or grey (not in it). Rivals show only as colored squares until the reveal. Points for the crack, spare guesses, speed and being first. Words: English, Hinglish or 18+.`,
  controls: ['type a word · Enter guess · Backspace delete', 'rivals show as colored squares — letters at the reveal', 'Tab chat (T too, once you are done) · Esc leave'],
  art: ['▄▄▄ ▄▄▄ ▄▄▄ ▄▄▄ ▄▄▄    ■■■■■  ■■■■■', ' C   R   A   N   E     ■■■■■  ■■■■■', '▀▀▀ ▀▀▀ ▀▀▀ ▀▀▀ ▀▀▀    ■■■■■  ■■···', ' _   _   _   _   _     ·····  ·····'],
  settings: [
    { key: 'rounds', label: 'Rounds', choices: [{ v: 3, label: '3' }, { v: 5, label: '5' }, { v: 10, label: '10' }], def: 1 },
    { key: 'time', label: 'Round time', choices: [{ v: 90, label: '1:30' }, { v: 120, label: '2:00' }, { v: 180, label: '3:00' }], def: 1 },
    // Choice labels stay within the 80-column lobby's value column, arrows included.
    { key: 'words', label: 'Words', choices: [{ v: 'english', label: 'English' }, { v: 'hinglish', label: 'Hinglish' }, { v: 'adult', label: '18+ explicit' }] },
    { key: 'dict', label: 'Dictionary', choices: [{ v: 'on', label: 'On (English)' }, { v: 'off', label: 'Off: any letters' }] },
    { key: 'hard', label: 'Hard mode', choices: [{ v: 'off', label: 'Off' }, { v: 'on', label: 'On' }] },
    { key: 'bots', label: 'Bots', choices: [{ v: 'easy', label: 'Easy' }, { v: 'normal', label: 'Normal' }, { v: 'hard', label: 'Hard' }], def: 1 },
  ],
  create: (ctx) => new WordRushGame(ctx),
  client: () => new WordRushClient(),
};
