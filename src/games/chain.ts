import { BOLD, C, cells, clean, fit, pad, seatColor, wrap, type Surface } from './term/canvas.js';
import { bigText } from './term/font.js';
import type { Key } from './term/keys.js';
import type { GameClient, GameDef, GameLogic, HostCtx, SideLine, Standing, ViewCtx } from './types.js';
import type { Rng } from './rng.js';
import { Paint, PaintKeys, PixelCache, drawBrush, drawPixels, drawToolbar, paintHelp, pendingShape, withPreview } from './paint.js';
import { PACKS, packOf, type PackId } from './chain-prompts.js';
import { accepts, norm } from './words.js';

// DOODLE CHAIN — a telephone game with drawings. Everyone writes a short
// prompt; then the prompts travel round the table, everyone working at the
// same time on their own canvas: draw the line you were handed, describe the
// drawing you were handed, draw that description, and so on. Hand-offs follow
// a Latin square, so nobody sees their own chain or handles a chain twice.
// At the end the showcase plays every chain back for the whole table, step by
// step and credited to each author, and people hand out likes; the standings
// rank by likes received.
//
// Views only ever carry a seat's own task (the line or drawing it was handed,
// and its own canvas) until the showcase. Canvases travel run-length encoded,
// and only to the seat that needs them.

const TICK = 100;
const SEC = 10;
export const MAX_TEXT = 40;
const WRITE_SECS = 45;
const DESC_SECS = 40;
const SLIDE_SECS: Record<SlideKind, number> = { card: 5, pic: 6, cap: 6, recap: 4 };
/** A slide shows at least this long (ticks) before the host can skip it. */
const MIN_SLIDE = 5;
const BANNER_MS = 1000;
/** Keys this soon (ms) after a drawing round opens were meant for the prompt box that just closed. */
const GUARD_MS = 700;

export type ChainPhase = 'write' | 'draw' | 'desc' | 'show' | 'over';
type SlideKind = 'card' | 'pic' | 'cap' | 'recap';

interface Seat {
  slot: number;
  nick: string;
  out: boolean;
}

interface Entry {
  by: number; // author's seat
  pic: boolean;
  text: string;
  rle: string;
  from: number; // index of the entry this one was made from; -1 for the opening prompt
  auto: boolean; // a random prompt, because its writer wrote nothing
  late: boolean; // the artist left mid-drawing; this is what they had
  likes: Set<number>;
}

interface Chain {
  owner: number;
  entries: Entry[]; // steps that produced something; skipped steps leave no entry
}

interface Slide {
  c: number;
  k: SlideKind;
  e: number; // entry on show, -1 for the recap
}

/** [author, text, 1 = random prompt] */
export type TextRef = [number, string, number];

export interface ShowView {
  c: number; // chain number, from 1
  C: number; // chains
  i: number; // slide in this chain, from 1
  I: number; // slides in this chain
  o: number; // whose chain
  k: SlideKind; // card: a line on its own · pic: a drawing · cap: a drawing and what someone made of it · recap
  q?: TextRef; // the line a drawing was made from (or the line a card rewords)
  p?: [number, string, number]; // the drawing: [artist, pixels, 1 = left mid-drawing]
  d?: TextRef; // a card's line, or the caption under a drawing
  f?: [number, number, number]; // the entry on show: [author, likes, 0 you can like it · 1 you did · 2 you can't]
  r?: [number, number, string][]; // recap: [author, 0 line · 1 drawing · 2 random prompt, line]
  n?: number; // recap: likes the chain earned
}

export interface ChainView {
  ph: ChainPhase;
  st: number; // step, from 1
  S: number; // steps in every chain
  t: number; // seconds left in the step (or on the slide)
  T: number; // seconds the step (or slide) lasts
  cw: number; // canvas size in pixels
  ch: number;
  sc: number[][]; // [slot, done, left, likes]
  hs?: number; // 1: you run the showcase (Enter skips ahead)
  a?: number; // 1: 18+ prompts
  // your own task, while you play
  pk?: PackId; // write: the prompt pack, for ideas
  my?: string; // write / describe: what you sent
  tx?: string; // draw: the line to draw · describe (rw): the line to reword
  rw?: number; // 1: the artist before you left, so reword the line instead
  px?: string; // draw: your canvas · describe: the drawing you were handed
  cur?: number[]; // draw: your brush
  sh?: ShowView;
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const int = (x: unknown, lo: number, hi: number, def: number): number => (typeof x === 'number' && Number.isFinite(x) ? clamp(Math.round(x), lo, hi) : def);
const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Normalize a typed prompt or description: one line, safe characters, at most MAX_TEXT. */
export function tidy(raw: string): string {
  return clean(raw.replace(/\s+/g, ' ').trim(), MAX_TEXT).trim();
}

/**
 * Who handles which chain at each step: out[step][player] = chain. Row 0 has
 * everyone on their own chain (they write its first prompt). Every later row
 * shifts that by an amount no other row uses, so each chain visits a
 * different player at every step: nobody sees their own chain before the
 * showcase, and nobody handles the same chain twice. Of a few random orders
 * of the shifts, the one that most varies whose work you are handed wins.
 */
export function rotation(n: number, steps: number, rng: Rng): number[][] {
  const s = clamp(steps, 1, Math.max(1, n));
  let best = [0];
  let bestScore = -1;
  for (let attempt = 0; attempt < 12; attempt++) {
    const shifts = [0, ...rng.shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, s - 1)];
    const handedBy = new Set(shifts.slice(1).map((k, i) => (shifts[i]! - k + n) % n));
    if (handedBy.size > bestScore) {
      best = shifts;
      bestScore = handedBy.size;
    }
  }
  return best.map((k) => Array.from({ length: n }, (_, j) => (j - k + n) % n));
}

class ChainGame implements GameLogic {
  readonly tickMs = TICK;
  done = false;
  private readonly CW: number;
  private readonly CH: number;
  private readonly seats: Seat[];
  private readonly chains: Chain[];
  private readonly rot: number[][];
  private readonly S: number;
  private readonly drawTime: number;
  private readonly packId: PackId;
  private readonly pack: string[];
  private readonly used = new Set<string>();
  private readonly rng: Rng;
  private phase: ChainPhase = 'write';
  private step = 0;
  private phaseT = 0;
  private phaseLen = 1;
  private readonly ready = new Set<number>();
  private readonly drafts = new Map<number, string>();
  private readonly canvases = new Map<number, Paint>();
  private slides: Slide[] = [];
  private slide = -1;
  private slideT = 0;
  private slideLen = 1;
  private slideAge = 0;

  constructor(private readonly ctx: HostCtx) {
    const st = ctx.settings;
    this.rng = ctx.rng;
    this.drawTime = int(st.time, 20, 300, 75) * SEC;
    this.packId = packOf(st.pack);
    this.pack = PACKS[this.packId];
    // One canvas size for everyone, so drawings fit every screen they travel to.
    const side = ctx.arena.cols >= 110;
    this.CW = clamp((side ? ctx.arena.cols - 31 : ctx.arena.cols) - 2, 40, 76);
    this.CH = clamp(ctx.arena.rows - 2 - 6, 10, 20) * 2;
    this.seats = this.rng.shuffle(ctx.players.map((p) => ({ slot: p.slot, nick: p.nick, out: false })));
    const n = this.seats.length;
    this.S = clamp(Math.min(n, int(st.steps, 2, 12, 8)), 1, Math.max(1, n));
    this.rot = rotation(n, this.S, this.rng);
    this.chains = this.seats.map((p) => ({ owner: p.slot, entries: [] }));
    if (this.packId === 'adult') ctx.feed('18+ prompts this match');
    if (n < 2) this.finish();
    else this.begin(0);
  }

  // ---- steps ----

  private active(): Seat[] {
    return this.seats.filter((p) => !p.out);
  }

  private begin(step: number): void {
    this.step = step;
    this.phase = step === 0 ? 'write' : step % 2 ? 'draw' : 'desc';
    this.phaseLen = this.phaseT = this.phase === 'write' ? WRITE_SECS * SEC : this.phase === 'draw' ? this.drawTime : DESC_SECS * SEC;
    this.ready.clear();
    this.drafts.clear();
    this.canvases.clear();
    if (this.phase === 'draw') for (const p of this.active()) this.canvases.set(p.slot, new Paint(this.CW, this.CH));
  }

  /** The chain a seat works on this step. */
  private chainOf(slot: number): Chain | undefined {
    const j = this.seats.findIndex((p) => p.slot === slot);
    const c = this.rot[this.step]?.[j];
    return c === undefined ? undefined : this.chains[c];
  }

  /** The newest line in a chain: what its next artist draws. */
  private lastText(ch: Chain): number {
    for (let i = ch.entries.length - 1; i >= 0; i--) if (!ch.entries[i]!.pic) return i;
    return -1;
  }

  private endStep(): void {
    const step = this.step;
    if (this.phase === 'write') for (const t of this.drafts.values()) this.used.add(norm(t));
    this.seats.forEach((p, j) => {
      const chain = this.chains[this.rot[step]![j]!]!;
      const e = this.collect(p, chain);
      if (e) chain.entries.push(e);
    });
    if (step + 1 < this.S) this.begin(step + 1);
    else this.startShow();
  }

  /** What a seat leaves in its chain this step; null skips the step (the chain carries on from before). */
  private collect(p: Seat, chain: Chain): Entry | null {
    const base = { by: p.slot, text: '', rle: '', auto: false, late: false, likes: new Set<number>() };
    const text = this.drafts.get(p.slot);
    if (this.phase === 'write') return text ? { ...base, pic: false, text, from: -1 } : { ...base, pic: false, text: this.randomPrompt(), from: -1, auto: true };
    if (this.phase === 'draw') {
      const paint = this.canvases.get(p.slot);
      if (!paint || paint.isBlank()) return null;
      return { ...base, pic: true, rle: paint.encode(), from: this.lastText(chain), late: p.out };
    }
    return text ? { ...base, pic: false, text, from: chain.entries.length - 1 } : null;
  }

  private randomPrompt(): string {
    const fresh = this.pack.filter((t) => !this.used.has(norm(t)));
    const text = this.rng.pick(fresh.length ? fresh : this.pack);
    this.used.add(norm(text));
    return text;
  }

  private checkReady(): void {
    if (this.phase !== 'write' && this.phase !== 'draw' && this.phase !== 'desc') return;
    const act = this.active();
    if (act.length && act.every((p) => this.ready.has(p.slot))) this.endStep();
  }

  // ---- the showcase ----

  private startShow(): void {
    this.phase = 'show';
    this.ready.clear();
    this.canvases.clear();
    this.slides = [];
    this.chains.forEach((ch, c) => {
      ch.entries.forEach((e, i) => {
        const src = e.from >= 0 ? ch.entries[e.from] : undefined;
        this.slides.push({ c, e: i, k: e.pic ? 'pic' : src?.pic ? 'cap' : 'card' });
      });
      this.slides.push({ c, e: -1, k: 'recap' });
    });
    this.slide = -1;
    this.ctx.feed('showcase time — watch every chain go wrong');
    this.nextSlide();
  }

  private nextSlide(): void {
    this.slide++;
    const sl = this.slides[this.slide];
    if (!sl) {
      this.finish();
      return;
    }
    this.slideLen = this.slideT = SLIDE_SECS[sl.k] * SEC + (this.slide === 0 ? 15 : 0);
    this.slideAge = 0;
  }

  private focus(): Entry | undefined {
    const sl = this.slides[this.slide];
    return sl && sl.e >= 0 ? this.chains[sl.c]?.entries[sl.e] : undefined;
  }

  private like(slot: number): void {
    const e = this.focus();
    if (e && !e.auto && e.by !== slot) e.likes.add(slot);
  }

  /** The seat that runs the showcase: the table host, who always sits first. */
  private lead(): number {
    return Math.min(...this.active().map((p) => p.slot));
  }

  private finish(): void {
    this.phase = 'over';
    this.done = true;
  }

  // ---- players coming and going ----

  addPlayer(): boolean {
    return false; // every chain is already planned out; latecomers watch the showcase
  }

  drop(slot: number): void {
    const p = this.seats.find((x) => x.slot === slot);
    if (!p || p.out) return;
    p.out = true;
    this.ready.delete(slot);
    if (this.active().length < 2) {
      this.finish();
      return;
    }
    // Whatever they already sent stays; their other steps are skipped (or get a random prompt).
    this.checkReady();
  }

  // ---- simulation ----

  tick(): void {
    if (this.done) return;
    if (this.phase === 'show') {
      this.slideAge++;
      if (--this.slideT <= 0) this.nextSlide();
      return;
    }
    if (--this.phaseT <= 0) this.endStep();
  }

  input(slot: number, data: unknown): void {
    const p = this.seats.find((x) => x.slot === slot && !x.out);
    const o = data as Record<string, unknown> | null;
    if (this.done || !p || !o || typeof o !== 'object' || Array.isArray(o) || typeof o.a !== 'string') return;
    if (this.phase === 'write' || this.phase === 'desc') {
      if (o.a !== 'txt' || typeof o.t !== 'string') return;
      const text = tidy(o.t.slice(0, 400));
      if (!text) return;
      this.drafts.set(slot, text);
      this.ready.add(slot);
      this.checkReady();
    } else if (this.phase === 'draw') {
      if (o.a === 'done') {
        if (!this.ready.delete(slot)) this.ready.add(slot);
        this.checkReady();
      } else this.canvases.get(slot)?.apply(o);
    } else if (this.phase === 'show') {
      if (o.a === 'like') this.like(slot);
      else if (o.a === 'next' && slot === this.lead() && this.slideAge >= MIN_SLIDE) this.nextSlide();
    }
  }

  // ---- views ----

  private likesOf(slot: number): number {
    let n = 0;
    for (const ch of this.chains) for (const e of ch.entries) if (e.by === slot) n += e.likes.size;
    return n;
  }

  view(slot: number | null): ChainView {
    const me = slot === null ? undefined : this.seats.find((p) => p.slot === slot && !p.out);
    const showing = this.phase === 'show' || this.phase === 'over';
    const ticks = this.phase === 'show' ? this.slideT : this.phase === 'over' ? 0 : this.phaseT;
    const v: ChainView = {
      ph: this.phase,
      st: this.step + 1,
      S: this.S,
      t: Math.max(0, Math.ceil(ticks / SEC)),
      T: Math.max(1, Math.ceil((this.phase === 'show' ? this.slideLen : this.phaseLen) / SEC)),
      cw: this.CW,
      ch: this.CH,
      sc: this.seats.map((p) => [p.slot, this.ready.has(p.slot) ? 1 : 0, p.out ? 1 : 0, showing ? this.likesOf(p.slot) : 0]),
    };
    if (this.packId === 'adult') v.a = 1;
    if (this.phase === 'show') {
      if (me && me.slot === this.lead()) v.hs = 1;
      v.sh = this.showView(slot);
    } else if (me && this.phase !== 'over') this.task(v, me);
    return v;
  }

  /** A seat's own task, and nothing else. */
  private task(v: ChainView, me: Seat): void {
    const chain = this.chainOf(me.slot);
    if (!chain) return;
    if (this.phase === 'write') {
      v.my = this.drafts.get(me.slot) ?? '';
      v.pk = this.packId;
    } else if (this.phase === 'draw') {
      v.tx = chain.entries[this.lastText(chain)]?.text ?? '';
      const paint = this.canvases.get(me.slot);
      if (paint) {
        v.px = paint.encode();
        v.cur = paint.brush(true);
      }
    } else {
      const src = chain.entries[chain.entries.length - 1];
      if (src?.pic) v.px = src.rle;
      else {
        v.tx = src?.text ?? '';
        v.rw = 1;
      }
      v.my = this.drafts.get(me.slot) ?? '';
    }
  }

  private showView(slot: number | null): ShowView | undefined {
    const sl = this.slides[this.slide];
    const ch = sl && this.chains[sl.c];
    if (!sl || !ch) return undefined;
    const ofChain = this.slides.filter((x) => x.c === sl.c);
    const sv: ShowView = { c: sl.c + 1, C: this.chains.length, i: ofChain.indexOf(sl) + 1, I: ofChain.length, o: ch.owner, k: sl.k };
    const line = (e: Entry | undefined): TextRef | undefined => (e ? [e.by, e.text, e.auto ? 1 : 0] : undefined);
    if (sl.k === 'recap') {
      sv.r = ch.entries.map((e): [number, number, string] => [e.by, e.pic ? 1 : e.auto ? 2 : 0, e.pic ? '' : e.text]);
      sv.n = ch.entries.reduce((n, e) => n + e.likes.size, 0);
      return sv;
    }
    const e = ch.entries[sl.e]!;
    const src = e.from >= 0 ? ch.entries[e.from] : undefined;
    if (sl.k === 'pic') {
      sv.q = line(src);
      sv.p = [e.by, e.rle, e.late ? 1 : 0];
    } else if (sl.k === 'cap' && src) {
      sv.q = line(src.from >= 0 ? ch.entries[src.from] : undefined);
      sv.p = [src.by, src.rle, src.late ? 1 : 0];
      sv.d = line(e);
    } else {
      sv.q = line(src);
      sv.d = line(e);
    }
    sv.f = [e.by, e.likes.size, slot === null || e.auto || e.by === slot || !this.seats.some((p) => p.slot === slot && !p.out) ? 2 : e.likes.has(slot) ? 1 : 0];
    return sv;
  }

  standings(): Standing[] {
    const rows = this.seats.map((p) => {
      let pics = 0;
      let lines = 0;
      for (const ch of this.chains) for (const e of ch.entries) if (e.by === p.slot && !e.auto) e.pic ? pics++ : lines++;
      return { p, likes: this.likesOf(p.slot), pics, lines };
    });
    rows.sort((a, b) => b.likes - a.likes || b.pics + b.lines - (a.pics + a.lines) || a.p.slot - b.p.slot);
    return rows.map((r) => ({
      slot: r.p.slot,
      nick: r.p.nick,
      score: r.likes,
      detail: `♥ ${r.likes} · ${plural(r.pics, 'drawing')} · ${plural(r.lines, 'line')}${r.p.out ? ' · left' : ''}`,
    }));
  }

  private nick(slot: number): string {
    return clean(this.seats.find((p) => p.slot === slot)?.nick ?? '?', 24);
  }

  summary(): string[] {
    const out: string[] = [];
    const say = (t: string) => `"${fit(t, 40)}"`;
    const all = this.chains.flatMap((ch) => ch.entries.map((e) => ({ ch, e })));
    const best = (pic: boolean) => all.filter((x) => x.e.pic === pic && !x.e.auto && x.e.likes.size > 0).sort((a, b) => b.e.likes.size - a.e.likes.size)[0];
    const pic = best(true);
    if (pic) out.push(`best drawing: ${this.nick(pic.e.by)}'s take on ${say(pic.ch.entries[pic.e.from]?.text ?? '?')} (♥${pic.e.likes.size})`);
    const line = best(false);
    if (line) out.push(`best line: ${say(line.e.text)} by ${this.nick(line.e.by)} (♥${line.e.likes.size})`);
    // The chain that drifted furthest — or one that made it through untouched.
    const ends = this.chains
      .map((ch) => ({ ch, first: ch.entries[0], last: ch.entries[this.lastText(ch)] }))
      .filter((x) => x.first && x.last && x.last !== x.first);
    const kept = ends.find((x) => accepts(x.first!.text, x.last!.text));
    if (kept) out.push(`${this.nick(kept.ch.owner)}'s ${say(kept.first!.text)} survived the whole chain`);
    const wild = ends.filter((x) => x !== kept).sort((a, b) => b.ch.entries.length - a.ch.entries.length)[0];
    if (wild) out.push(`${say(wild.first!.text)} ended up as ${say(wild.last!.text)}`);
    return out;
  }
}

// ---- client ----

const PHASES: ReadonlySet<string> = new Set(['write', 'draw', 'desc', 'show', 'over']);
const KINDS: ReadonlySet<string> = new Set(['card', 'pic', 'cap', 'recap']);
const PHASE_COLOR: Record<ChainPhase, number> = { write: C.byellow, draw: C.bgreen, desc: C.bcyan, show: C.bmagenta, over: C.bblue };
const PHASE_TAG: Record<ChainPhase, string> = { write: '◆ WRITE', draw: '■ DRAW', desc: '? DESCRIBE', show: '▶ SHOWCASE', over: '■ THE END' };
const BUSY: Record<ChainPhase, string> = { write: 'writing…', draw: 'drawing…', desc: 'thinking…', show: '', over: '' };
const BANNER: Record<ChainPhase, string> = { write: 'WRITE!', draw: 'DRAW IT!', desc: 'WHAT IS IT?', show: 'SHOWCASE!', over: '' };
const SAW = ['thought it was', 'saw', 'guessed', 'called it', 'was sure it was'];
const DREW = ['drew', 'sketched', 'painted', 'drew'];

const num = (x: unknown, lo: number, hi: number, def = 0): number => int(x, lo, hi, def);
const str = (x: unknown, max = 60): string => (typeof x === 'string' ? clean(x, max) : '');
const ref = (x: unknown): TextRef | undefined => (Array.isArray(x) ? [num(x[0], 0, 63), str(x[1]), num(x[2], 0, 1)] : undefined);

function readShow(x: unknown): ShowView | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
  const o = x as Record<string, unknown>;
  if (typeof o.k !== 'string' || !KINDS.has(o.k)) return undefined;
  const p = Array.isArray(o.p) && typeof o.p[1] === 'string' && o.p[1].length < 100_000 ? o.p : null;
  const f = Array.isArray(o.f) ? o.f : null;
  return {
    c: num(o.c, 1, 99, 1),
    C: num(o.C, 1, 99, 1),
    i: num(o.i, 1, 99, 1),
    I: num(o.I, 1, 99, 1),
    o: num(o.o, 0, 63),
    k: o.k as SlideKind,
    q: ref(o.q),
    d: ref(o.d),
    p: p ? [num(p[0], 0, 63), p[1] as string, num(p[2], 0, 1)] : undefined,
    f: f ? [num(f[0], 0, 63), num(f[1], 0, 999), num(f[2], 0, 2, 2)] : undefined,
    r: Array.isArray(o.r) ? o.r.slice(0, 16).filter(Array.isArray).map((r): [number, number, string] => [num(r[0], 0, 63), num(r[1], 0, 2), str(r[2])]) : undefined,
    n: num(o.n, 0, 9999),
  };
}

/** A frame from the network, checked and with every list capped. */
function asView(f: unknown): ChainView | null {
  const v = f as ChainView;
  if (!v || typeof v !== 'object' || typeof v.ph !== 'string' || !PHASES.has(v.ph) || !Array.isArray(v.sc)) return null;
  if (!Number.isInteger(v.cw) || !Number.isInteger(v.ch) || v.cw < 8 || v.ch < 4 || v.cw > 160 || v.ch > 100 || v.ch % 2) return null;
  return {
    ph: v.ph,
    st: num(v.st, 1, 99, 1),
    S: num(v.S, 1, 99, 1),
    t: num(v.t, 0, 3600),
    T: num(v.T, 1, 3600, 1),
    cw: v.cw,
    ch: v.ch,
    sc: v.sc.slice(0, 16).filter(Array.isArray).map((r) => [num(r[0], 0, 63), num(r[1], 0, 1), num(r[2], 0, 1), num(r[3], 0, 9999)]),
    hs: v.hs === 1 ? 1 : undefined,
    a: v.a === 1 ? 1 : undefined,
    pk: v.pk === 'desi' || v.pk === 'adult' || v.pk === 'everyday' ? v.pk : undefined,
    my: typeof v.my === 'string' ? str(v.my) : undefined,
    tx: typeof v.tx === 'string' ? str(v.tx) : undefined,
    rw: v.rw === 1 ? 1 : undefined,
    px: typeof v.px === 'string' && v.px.length < 100_000 ? v.px : undefined,
    cur: Array.isArray(v.cur) ? v.cur.slice(0, 8).map((x) => num(x, -1, 999)) : undefined,
    sh: readShow(v.sh),
  };
}

function boardSize(v: ChainView): { w: number; h: number } {
  return { w: v.cw + 2, h: v.ch / 2 + 6 };
}

/** What a drawing round puts up top in big letters on a tall screen, if anything. */
function headText(v: ChainView): string | null {
  if (v.ph === 'draw') return v.tx || null;
  if (v.ph === 'desc') return v.px !== undefined && !v.rw ? 'WHAT IS THIS?' : null;
  return null;
}

const mmss = (t: number): string => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

// Lettering for the showcase: the arcade's 3x5 font, plus the punctuation
// people actually type.
const EXTRA: Record<string, string[]> = {
  '?': ['###', '  #', ' ##', '   ', ' # '],
  '.': ['   ', '   ', '   ', '   ', ' # '],
  ',': ['   ', '   ', '   ', ' # ', '#  '],
  "'": [' # ', ' # ', '   ', '   ', '   '],
  '"': ['# #', '# #', '   ', '   ', '   '],
  '/': ['  #', '  #', ' # ', '#  ', '#  '],
  '+': ['   ', ' # ', '###', ' # ', '   '],
  '(': [' # ', '#  ', '#  ', '#  ', ' # '],
  ')': [' # ', '  #', '  #', '  #', ' # '],
  '&': [' # ', '# #', ' # ', '# #', ' ##'],
  '=': ['   ', '###', '   ', '###', '   '],
  '*': ['   ', '# #', ' # ', '# #', '   '],
  '#': ['# #', '###', '# #', '###', '# #'],
  '%': ['# #', '  #', ' # ', '#  ', '# #'],
  _: ['   ', '   ', '   ', '   ', '###'],
  ';': ['   ', ' # ', '   ', ' # ', '#  '],
};
const FONT = /^[A-Z0-9 !:-]$/;

/** Wrap text into big-letter lines for `w` cells, or null if it has letters the font lacks or needs more than `max` lines. */
function bigLines(text: string, w: number, max: number): string[] | null {
  const up = text.toUpperCase();
  if (max < 1 || ![...up].every((ch) => FONT.test(ch) || ch in EXTRA)) return null;
  const lines = wrap(up, Math.floor((w + 1) / 4)).filter((l) => l.length);
  return lines.length && lines.length <= max ? lines : null;
}

const bigW = (line: string): number => cells(line) * 4 - 1;

function bigLine(s: Surface, x: number, y: number, line: string, fg: number, bg = -1): void {
  let cx = x;
  for (const ch of line) {
    const g = EXTRA[ch];
    if (!g) bigText(s, cx, y, ch, fg, 'half', bg);
    else
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          const top = g[r * 2]?.[c] === '#';
          const bot = r < 2 && g[r * 2 + 1]?.[c] === '#';
          if (top || bot) s.put(cx + c, y + r, top && bot ? '█' : top ? '▀' : '▄', fg, bg, BOLD);
        }
    cx += 4;
  }
}

/** Rows bigOrPlain() takes for this text in a band `rows` tall. */
function bandRows(text: string, w: number, rows: number): number {
  const lines = bigLines(text, w, Math.floor((rows + 1) / 4));
  return lines ? lines.length * 4 - 1 : clamp(wrap(text, w).length, 1, Math.max(1, rows));
}

/** Text centered in a band of `rows` rows from `y`: big letters when they fit, else bold wrapped text. Returns rows used. */
function bigOrPlain(s: Surface, y: number, rows: number, text: string, fg: number, bg = -1): number {
  const lines = bigLines(text, s.w, Math.floor((rows + 1) / 4));
  if (lines) {
    lines.forEach((l, i) => bigLine(s, Math.max(0, (s.w - bigW(l)) >> 1), y + i * 4, l, fg, bg));
    return lines.length * 4 - 1;
  }
  const plain = wrap(text, s.w).slice(0, Math.max(1, rows));
  plain.forEach((l, i) => s.center(y + i, l, fg, bg, BOLD));
  return plain.length;
}

class ChainClient implements GameClient {
  private readonly keys = new PaintKeys();
  private readonly mine = new PixelCache();
  private readonly shown = new PixelCache();
  private seen = '';
  private seenAt = 0;

  /** Note when a new step starts, for the banner and the key guard. */
  private track(v: ChainView, now: number): void {
    const key = `${v.ph}:${v.st}`;
    if (key !== this.seen) {
      this.seen = key;
      this.seenAt = now;
    }
  }

  private playing(v: ChainView, ctx: ViewCtx): boolean {
    return ctx.me !== null && (v.my !== undefined || v.tx !== undefined || v.px !== undefined);
  }

  private done(v: ChainView, ctx: ViewCtx): boolean {
    return v.sc.some((r) => r[0] === ctx.me && r[1] === 1);
  }

  private who(ctx: ViewCtx, slot: number, max = 16): string {
    return fit(clean(ctx.nick(slot), 32), max);
  }

  measure(frame: unknown, aw: number, ah: number): { w: number; h: number } | null {
    const v = asView(frame);
    if (!v) return null;
    const { w, h } = boardSize(v);
    if (w > aw || h > ah) return null;
    // On a tall screen the board grows into spare rows for bigger lettering:
    // the writing card and the showcase take what there is, a drawing round
    // just what its headline needs.
    const room = Math.min(ah - h, 10);
    if (v.ph !== 'draw' && v.ph !== 'desc') return { w, h: h + room };
    const head = headText(v);
    const lines = head && room >= 4 ? bigLines(head, w, Math.floor(room / 4)) : null;
    return { w, h: h + (lines ? lines.length * 4 : 0) };
  }

  need(frame: unknown): { w: number; h: number } {
    const v = asView(frame);
    return v ? boardSize(v) : { w: 78, h: 22 };
  }

  prompt(frame: unknown, ctx: ViewCtx): string | null {
    const v = asView(frame);
    if (!v || !this.playing(v, ctx)) return null;
    if (v.ph === 'write') return v.my ? 'change your prompt' : 'your prompt';
    if (v.ph === 'desc') return v.rw ? 'say it another way' : 'what is it?';
    return null;
  }

  promptMax(): number {
    return MAX_TEXT;
  }

  submit(text: string): unknown {
    return { a: 'txt', t: text.slice(0, MAX_TEXT) };
  }

  key(k: Key, frame: unknown, ctx: ViewCtx): unknown {
    const v = asView(frame);
    // A lone Esc (and an Enter typed hard after one) arrive flagged as meta; both are still ours.
    if (!v || ctx.me === null || k.ctrl || (k.meta && k.name !== 'escape' && k.name !== 'enter')) return undefined;
    this.track(v, ctx.now);
    if (v.ph === 'show') {
      if (k.name === 'space' || k.name === 'l' || k.name === '+') return v.sh?.f?.[2] === 0 ? { a: 'like' } : null;
      if (k.name === 'enter' && v.hs) return { a: 'next' };
      return undefined;
    }
    if (v.ph !== 'draw' || !this.playing(v, ctx)) return undefined;
    const act = k.name === 'enter' ? { a: 'done' } : this.keys.key(k, ctx.now, v.cur ?? []);
    // Typing that ran on past the end of the writing round must not draw.
    if (act !== undefined && k.name !== 'escape' && ctx.now - this.seenAt < GUARD_MS) return null;
    return act;
  }

  help(frame: unknown, ctx: ViewCtx): string {
    const v = asView(frame);
    if (!v) return '';
    if (v.ph === 'show') return ctx.me === null ? 'watching the showcase' : `Space ♥ like${v.hs ? ' · Enter next' : ''}`;
    if (v.ph === 'over') return 'that is a wrap';
    if (!this.playing(v, ctx)) return 'watching · the showcase reveals every chain';
    if (v.ph === 'draw') {
      const pending = pendingShape(v.cur ?? [], v.cw, v.ch)?.shape ?? null;
      if (pending) return paintHelp(pending);
      return `Enter ${this.done(v, ctx) ? 'keep drawing' : 'done'} · arrows draw (hold = faster, Shift = jump) · Space pen · 1-9 color · 0 erase · +/- size`;
    }
    return v.ph === 'write' ? 'type a prompt · Enter sends' : 'type what you see · Enter sends';
  }

  status(frame: unknown): string {
    const v = asView(frame);
    if (!v) return '';
    const what = { write: 'writing', draw: 'drawing', desc: 'describing', show: 'showcase', over: 'the end' }[v.ph];
    const where = v.ph === 'show' ? (v.sh ? ` · chain ${v.sh.c}/${v.sh.C}` : '') : v.ph === 'over' ? '' : ` · ${v.t}s`;
    return `${what}${where}${v.a ? ' · 18+' : ''}`;
  }

  scoreboard(frame: unknown, ctx: ViewCtx): SideLine[] {
    const v = asView(frame);
    if (!v) return [];
    const showing = v.ph === 'show' || v.ph === 'over';
    const rows = showing ? [...v.sc].sort((a, b) => (b[3] ?? 0) - (a[3] ?? 0)) : v.sc;
    const lines: SideLine[] = rows.map(([slot = 0, done = 0, out = 0, likes = 0]) => ({
      slot,
      text: `${pad(this.who(ctx, slot, 12), 12)} ${out ? 'left' : showing ? `♥ ${likes}` : done ? '√ done' : BUSY[v.ph]}`,
      fg: slot === ctx.me ? C.bwhite : out ? C.gray : done && !showing ? C.bgreen : -1,
      at: slot === ctx.me ? BOLD : 0,
    }));
    lines.push({ text: '' });
    if (showing) lines.push({ text: 'likes decide the winner', fg: C.gray });
    else lines.push({ text: `chains go ${v.S} steps`, fg: C.gray }, { text: 'nobody sees their own', fg: C.gray }, { text: 'until the showcase', fg: C.gray });
    return lines;
  }

  draw(s: Surface, frame: unknown, ctx: ViewCtx): void {
    const v = asView(frame);
    if (!v) return;
    this.track(v, ctx.now);
    const blink = Math.floor(ctx.now / 300) % 2 === 0;
    this.header(s, v, ctx, blink);
    if (v.ph === 'show') this.drawShow(s, v, ctx);
    else if (v.ph === 'over') this.drawOver(s);
    else if (!this.playing(v, ctx)) this.drawWaiting(s, v);
    else if (v.ph === 'write') this.drawWrite(s, v, ctx);
    else if (v.ph === 'draw') this.drawDraw(s, v, ctx, blink);
    else this.drawDesc(s, v, ctx);
    if (ctx.now - this.seenAt < BANNER_MS) this.banner(s, v);
  }

  // ---- pieces ----

  private header(s: Surface, v: ChainView, ctx: ViewCtx, blink: boolean): void {
    const col = PHASE_COLOR[v.ph];
    s.fill(0, 0, s.w, 1, ' ', -1, -1);
    let x = s.text(0, 0, ` ${PHASE_TAG[v.ph]} `, C.black, col, BOLD) + 1;
    const where = v.ph === 'show' ? (v.sh ? `${this.who(ctx, v.sh.o)}'s chain · ${v.sh.c} of ${v.sh.C}` : '') : v.ph === 'over' ? '' : `step ${v.st} of ${v.S}`;
    x += s.text(x, 0, fit(where, Math.max(0, s.w - x - 30)), C.bwhite, -1, BOLD);
    if (v.a) x += s.text(x + 1, 0, ' 18+ ', C.black, C.bred, BOLD) + 1;
    if (v.ph === 'over') return;
    const clock = v.ph === 'show' ? `${v.t}s` : mmss(v.t);
    const urgent = v.ph !== 'show' && v.t <= 10;
    let rx = s.w - cells(clock);
    s.text(rx, 0, clock, urgent ? (blink ? C.bred : C.bwhite) : C.bwhite, -1, BOLD);
    // the time left as a bar, and how far along we are
    const segs = clamp(rx - x - 18, 0, 10);
    if (segs >= 4) {
      const full = clamp(Math.round((segs * v.t) / Math.max(1, v.T)), 0, segs);
      rx -= segs + 1;
      s.text(rx, 0, '▰'.repeat(full), urgent ? C.bred : col);
      s.text(rx + full, 0, '▱'.repeat(segs - full), C.gray);
    }
    let progress: string;
    if (v.ph === 'show' && v.sh) progress = '●'.repeat(Math.min(v.sh.i, 13)) + '○'.repeat(clamp(v.sh.I - v.sh.i, 0, 13));
    else {
      const act = v.sc.filter((r) => !r[2]);
      progress = `${act.filter((r) => r[1]).length}/${act.length} done`;
    }
    if (rx - cells(progress) - 2 > x) s.text(rx - cells(progress) - 2, 0, progress, v.ph === 'show' ? col : C.gray);
  }

  /** A label pill and a line of text, on one row. */
  private taskLine(s: Surface, y: number, label: string, text: string, bg: number, fg: number = C.byellow): void {
    const lab = cells(label) + 1 + cells(text) <= s.w ? label : ' ▸ ';
    const x = s.text(0, y, lab, C.black, bg, BOLD) + 1;
    s.text(x, y, fit(text, s.w - x), fg, -1, BOLD);
  }

  private drawWrite(s: Surface, v: ChainView, ctx: ViewCtx): void {
    const H = s.h;
    s.box(0, 1, s.w, H - 3, C.byellow, -1, 'double');
    const I = s.region(2, 2, s.w - 4, H - 5);
    let y = 0;
    if (I.h >= 14) {
      y += bigOrPlain(I, y, 3, 'WRITE A PROMPT', C.byellow) + 1;
    } else I.center(y++, 'WRITE A PROMPT', C.byellow, -1, BOLD);
    I.center(y++, 'something for another player to draw · up to 40 letters', C.gray);
    y++;
    if (v.my) {
      I.center(y++, 'your prompt', C.gray);
      y += bigOrPlain(I, y, Math.max(1, I.h - y - 3), v.my, C.bwhite);
      I.center(y++, 'sent √ · type again to change it', C.bgreen);
    } else I.center(y++, 'type it below, then press Enter ↓', C.bwhite, -1, BOLD);
    const ideas = PACKS[v.pk ?? 'everyday'];
    const idea = ideas[Math.floor(ctx.now / 5000) % ideas.length] ?? '';
    if (I.h - y >= 2) I.center(I.h - 1, fit(`need an idea? "${idea}"`, I.w), C.gray);
    // who has written theirs
    let x = 0;
    for (const [slot = 0, done = 0, out = 0] of v.sc) {
      if (out) continue;
      const tag = `${done ? '√' : '·'} ${this.who(ctx, slot, 10)}`;
      if (x + cells(tag) > s.w) break;
      x += s.text(x, H - 2, tag, done ? seatColor(slot) : C.gray, -1, done ? BOLD : 0) + 2;
    }
    s.text(0, H - 1, fit('nothing written in time? you get a random prompt', s.w), C.gray);
  }

  /**
   * On a tall screen the task goes up top in big letters: a label pill, then
   * the text. Returns how many rows that pushes the rest of the board down
   * (0 when there is no room and the caller shows its one-line version).
   */
  private headline(s: Surface, v: ChainView, label: string, text: string, bg: number): number {
    const extra = s.h - boardSize(v).h;
    const lines = extra >= 4 ? bigLines(text, s.w, Math.floor(extra / 4)) : null;
    if (!lines) return 0;
    s.center(1, label, C.black, bg, BOLD);
    lines.forEach((l, i) => bigLine(s, Math.max(0, (s.w - bigW(l)) >> 1), 2 + i * 4, l, C.byellow));
    return lines.length * 4;
  }

  private drawDraw(s: Surface, v: ChainView, ctx: ViewCtx, blink: boolean): void {
    const W = v.cw;
    const R = v.ch / 2;
    const done = this.done(v, ctx);
    const top = this.headline(s, v, done ? ' DONE √ · YOU DREW ' : ' DRAW THIS ', headText(v) ?? '', done ? C.bgreen : C.byellow);
    if (!top) this.taskLine(s, 1, ' DRAW THIS ', v.tx ?? '', done ? C.bgreen : C.byellow);
    const cur = v.cur ?? [];
    const pending = pendingShape(cur, W, v.ch)?.shape ?? null;
    const shown = withPreview(this.mine.get(v.px ?? '', W * v.ch), W, v.ch, cur);
    s.box(0, 2 + top, W + 2, R + 2, done ? C.bgreen : C.white, -1, 'single', done ? 'DONE √  Enter to keep drawing' : undefined, C.bgreen);
    drawPixels(s, 1, 3 + top, W, R, shown, ctx.color);
    drawBrush(s, 1, 3 + top, W, v.ch, shown, cur, ctx.color, blink);
    drawToolbar(s, 0, R + 4 + top, cur, pending);
    const left = v.sc.filter((r) => !r[1] && !r[2]).length;
    const hint = pending
      ? 'dashed = preview · it takes your color and size when you draw it'
      : done
        ? `√ done · waiting for ${plural(left, 'more artist')} · Enter to keep drawing`
        : 'L line · R box · O ring · F fill · U undo · C clear · Enter done';
    s.text(0, R + 5 + top, fit(hint, s.w), done ? C.bgreen : C.gray);
  }

  private drawDesc(s: Surface, v: ChainView, ctx: ViewCtx): void {
    const W = v.cw;
    const R = v.ch / 2;
    let top = 0;
    if (v.rw) {
      this.taskLine(s, 1, ' SAY IT ANOTHER WAY ', 'the artist before you left', C.bcyan, C.gray);
      s.box(0, 2, W + 2, R + 2, C.bcyan, -1, 'double');
      const I = s.region(2, 3, W - 2, R);
      bigOrPlain(I, Math.max(0, (R - bandRows(v.tx ?? '', I.w, R)) >> 1), R, v.tx ?? '', C.bwhite);
    } else {
      top = this.headline(s, v, ' type your answer below ↓ ', headText(v) ?? '', C.bcyan);
      if (!top) this.taskLine(s, 1, ' WHAT IS THIS? ', 'type your answer below ↓', C.bcyan, C.bwhite);
      s.box(0, 2 + top, W + 2, R + 2, C.white, -1, 'single');
      drawPixels(s, 1, 3 + top, W, R, this.mine.get(v.px ?? '', W * v.ch), ctx.color);
    }
    const y = R + 4 + top;
    if (v.my) {
      const x = s.text(0, y, 'you said ▸ ', C.gray);
      const w = s.text(x, y, fit(v.my, s.w - x - 3), C.bwhite, -1, BOLD);
      s.text(x + w + 1, y, '√', C.bgreen, -1, BOLD);
      s.text(0, y + 1, fit('sent · type again to change it before time runs out', s.w), C.gray);
    } else {
      s.text(0, y, fit('nothing sent yet · type below and press Enter', s.w), C.bwhite);
      s.text(0, y + 1, fit('say nothing and this step is skipped', s.w), C.gray);
    }
  }

  private drawWaiting(s: Surface, v: ChainView): void {
    const R = v.ch / 2;
    s.box(0, 2, v.cw + 2, R + 2, C.gray, -1, 'single');
    const mid = 2 + (R >> 1);
    const doing = { write: 'writing prompts', draw: 'drawing', desc: 'describing drawings', show: '', over: '' }[v.ph];
    s.center(mid, `everyone is ${doing}`, C.bwhite, -1, BOLD, 1, v.cw);
    s.center(mid + 1, 'you will see every chain in the showcase', C.gray, -1, 0, 1, v.cw);
  }

  private drawOver(s: Surface): void {
    const mid = s.h >> 1;
    bigOrPlain(s, mid - 2, 3, "THAT'S A WRAP", C.bblue);
    s.center(mid + 2, 'the results are up next', C.gray);
  }

  private banner(s: Surface, v: ChainView): void {
    const word = BANNER[v.ph];
    if (!word || s.w < bigW(word) + 6) return;
    const w = bigW(word) + 6;
    const x = (s.w - w) >> 1;
    const y = Math.min(3, Math.max(1, (s.h - 5) >> 1)); // high up, clear of the brush in the middle
    s.fill(x, y, w, 5, ' ', -1, C.black);
    s.box(x, y, w, 5, PHASE_COLOR[v.ph], C.black, 'double');
    bigLine(s, x + 3, y + 1, word, PHASE_COLOR[v.ph], C.black);
  }

  // ---- the showcase ----

  private drawShow(s: Surface, v: ChainView, ctx: ViewCtx): void {
    const sh = v.sh;
    if (!sh) return;
    const W = v.cw;
    const R = v.ch / 2;
    const H = s.h;
    const extra = Math.max(0, H - boardSize(v).h);
    const color = (slot: number) => seatColor(slot);
    if (sh.k === 'recap') {
      this.drawRecap(s, v, sh, ctx);
      return;
    }
    if (sh.k === 'card') {
      const d = sh.d;
      const by = d?.[0] ?? sh.o;
      const label = !d
        ? ''
        : d[2]
          ? `${this.who(ctx, by)} wrote nothing, so the game picked`
          : sh.q
            ? `the drawing got lost, so ${this.who(ctx, by)} said it another way`
            : `${this.who(ctx, by)} started the chain with`;
      s.center(1, label, color(by), -1, BOLD);
      const bh = H - 3;
      s.box(0, 2, s.w, bh, color(by), -1, 'double');
      const I = s.region(2, 3, s.w - 4, bh - 2);
      const room = I.h - (sh.q ? 2 : 0);
      bigOrPlain(I, Math.max(0, (room - bandRows(d?.[1] ?? '', I.w, room)) >> 1), room, d?.[1] ?? '', C.bwhite);
      if (sh.q) I.center(I.h - 1, fit(`it was: "${sh.q[1]}"`, I.w), C.gray);
      this.likeLine(s, H - 1, v, ctx, by);
      return;
    }
    // a drawing, with the line it came from above it
    const p = sh.p;
    const q = sh.q;
    const top = sh.k === 'pic' ? extra : Math.min(extra, 1);
    const qy = 1;
    if (q) {
      const lead = q[2] ? 'the game picked ▸ ' : `${this.who(ctx, q[0])} wrote ▸ `;
      if (sh.k === 'pic' && top >= 3) {
        s.center(qy, lead.replace(' ▸ ', ':'), q[2] ? C.gray : color(q[0]), -1, BOLD);
        bigOrPlain(s.region(0, qy + 1, s.w, top), 0, top, q[1], C.bwhite);
      } else {
        const x = s.text(0, qy + (sh.k === 'pic' ? top : 0), lead, q[2] ? C.gray : color(q[0]), -1, BOLD);
        s.text(x, qy + (sh.k === 'pic' ? top : 0), fit(`"${q[1]}"`, s.w - x), sh.k === 'pic' ? C.bwhite : C.gray, -1, sh.k === 'pic' ? BOLD : 0);
      }
    }
    const by = 2 + top;
    const artist = p?.[0] ?? sh.o;
    const verb = DREW[(sh.c + artist) % DREW.length]!;
    s.box(0, by, W + 2, R + 2, color(artist), -1, 'single', `${this.who(ctx, artist)} ${verb} this${p?.[2] ? ' (then left)' : ''}`, color(artist));
    drawPixels(s, 1, by + 1, W, R, this.shown.get(p?.[1] ?? '', W * v.ch), ctx.color);
    const below = by + R + 2;
    if (sh.k === 'cap' && sh.d) {
      const d = sh.d;
      const lead = `${this.who(ctx, d[0])} ${SAW[(sh.c + d[0]) % SAW.length]}`;
      const rows = H - 1 - below;
      if (rows >= 5) {
        // the punchline, as big as the room allows
        const y = below + Math.max(0, (rows - 1 - bandRows(d[1], s.w, rows - 1)) >> 1);
        s.center(y, `${lead}:`, color(d[0]), -1, BOLD);
        bigOrPlain(s.region(0, y + 1, s.w, rows - 1), 0, rows - 1, d[1], C.bwhite);
      } else {
        const x = s.text(0, below, ` ${lead} `, C.black, color(d[0]), BOLD) + 1;
        s.text(x, below, fit(`"${d[1]}"`, s.w - x), C.bwhite, -1, BOLD);
      }
    }
    this.likeLine(s, H - 1, v, ctx, sh.k === 'cap' ? (sh.d?.[0] ?? artist) : artist);
  }

  private drawRecap(s: Surface, v: ChainView, sh: ShowView, ctx: ViewCtx): void {
    const H = s.h;
    s.center(1, `${this.who(ctx, sh.o)}'s chain, start to finish`, seatColor(sh.o), -1, BOLD);
    s.box(0, 2, s.w, H - 3, seatColor(sh.o), -1, 'double');
    const I = s.region(2, 3, s.w - 4, H - 5);
    // every step, in order
    const rows = sh.r ?? [];
    const listed = rows.slice(0, Math.max(1, I.h - 3));
    listed.forEach(([by, kind, text], i) => {
      I.text(0, i, `${i + 1}`.padStart(2), C.gray);
      if (ctx.color) I.text(3, i, '██', seatColor(by));
      I.text(6, i, pad(this.who(ctx, by, 12), 12), seatColor(by), -1, BOLD);
      I.text(19, i, kind === 1 ? 'drew it' : kind === 2 ? 'got' : i === 0 ? 'wrote' : 'saw', C.gray);
      if (kind === 1) I.text(27, i, '▦▦▦', seatColor(by));
      else I.text(27, i, fit(`"${text}"`, I.w - 27), C.bwhite, -1, i === 0 ? BOLD : 0);
    });
    if (rows.length > listed.length) I.text(27, listed.length, `… and ${rows.length - listed.length} more`, C.gray);
    // and how it ended up: big, when there is room
    const texts = rows.filter((r) => r[1] !== 1);
    const first = texts[0]?.[2];
    const last = texts.length > 1 ? texts[texts.length - 1]![2] : undefined;
    const top = listed.length + 1 + (rows.length > listed.length ? 1 : 0);
    const room = I.h - top - 1; // rows for the ending, under its label
    if (first !== undefined && last !== undefined && room >= 1) {
      const kept = accepts(first, last);
      const word = kept ? 'IT SURVIVED!' : last;
      const y = top + Math.max(0, (room - bandRows(word, I.w, room)) >> 1);
      I.center(y, fit(kept ? `"${first}" made it all the way:` : `"${first}" ended up as`, I.w), C.gray);
      bigOrPlain(I.region(0, y + 1, I.w, room), 0, room, word, C.byellow);
    }
    s.fill(0, H - 1, s.w, 1, ' ', -1, -1);
    const likes = `♥ ${sh.n ?? 0} for this chain`;
    s.text(0, H - 1, likes, C.bred, -1, BOLD);
    const next = sh.c < sh.C ? `next chain in ${v.t}s` : 'last one';
    s.text(s.w - cells(next) - (v.hs ? 14 : 0), H - 1, next, C.gray);
    if (v.hs) s.text(s.w - 12, H - 1, 'Enter ▸ next', C.gray);
  }

  /** The bottom row of a slide: who made it, its likes, and how to like it. */
  private likeLine(s: Surface, y: number, v: ChainView, ctx: ViewCtx, by: number): void {
    const sh = v.sh!;
    s.fill(0, y, s.w, 1, ' ', -1, -1);
    let x = s.text(0, y, ctx.color ? '██' : `${by + 1}:`, seatColor(by)) + 1;
    x += s.text(x, y, this.who(ctx, by), seatColor(by), -1, BOLD) + 2;
    const f = sh.f;
    if (f) {
      x += s.text(x, y, `♥ ${f[1]}`, f[1] ? C.bred : C.gray, -1, BOLD) + 2;
      const auto = sh.k === 'card' && sh.d?.[2] === 1;
      const tip = ctx.me === null ? '' : auto ? 'random prompt' : f[2] === 2 ? 'your entry' : f[2] === 1 ? 'you ♥ this' : 'Space ♥ like it';
      s.text(x, y, tip, f[2] === 0 ? C.bwhite : f[2] === 1 ? C.bred : C.gray, -1, f[2] === 0 ? BOLD : 0);
    }
    if (v.hs) s.text(s.w - 12, y, 'Enter ▸ next', C.gray);
  }
}

export const chainGame: GameDef = {
  id: 'chain',
  title: 'Doodle Chain',
  tag: 'write, draw, guess, repeat, then watch it go wrong',
  genre: 'party',
  min: 3,
  max: 12,
  bots: false,
  accent: C.bblue,
  about:
    'A telephone game with drawings. Everyone writes a silly prompt, then the prompts travel round the table: draw the one you are handed, describe the drawing you are handed, draw that description, and so on, everyone at once on their own canvas. Nobody sees their own chain until the showcase, where every chain plays back from the first prompt to the last guess and everyone hands out likes. Most likes wins.',
  controls: [
    'write / describe: type it and press Enter',
    'draw: arrows (hold = faster, Shift = jump) · Space pen · Enter done',
    '      1-9 colors · 0 eraser · +/- size · F fill · U undo · C clear',
    '      L line · R box · O ring: press, move, press again · Esc cancels',
    'showcase: Space likes what is on screen · the host skips with Enter',
  ],
  art: [
    '┌──────┐  ┌──────┐  ┌──────┐',
    '│a cat │─▶│ ▄▀▀▄ │─▶│"a pig│',
    '│in a  │  │ █▄▄█ │  │ in a │',
    '│hat   │  │  ▀▀  │  │tent?"│',
    '└──────┘  └──────┘  └──────┘',
  ],
  settings: [
    { key: 'pack', label: 'Prompts', choices: [{ v: 'everyday', label: 'Everyday' }, { v: 'desi', label: 'Desi' }, { v: 'adult', label: '18+ (explicit)' }] },
    { key: 'time', label: 'Draw time', choices: [{ v: 75, label: '75 seconds' }, { v: 60, label: '60 seconds' }, { v: 100, label: '100 seconds' }] },
    { key: 'steps', label: 'Chain length', choices: [{ v: 8, label: 'once round the table, up to 8' }, { v: 12, label: 'once round the table' }, { v: 6, label: 'up to 6 steps' }, { v: 4, label: 'up to 4 steps' }] },
  ],
  create: (ctx) => new ChainGame(ctx),
  client: () => new ChainClient(),
};

