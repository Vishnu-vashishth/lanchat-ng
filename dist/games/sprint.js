import { BOLD, C, DIM, REVERSE, UNDERLINE, cells, clean, fit, pad, seatColor } from './term/canvas.js';
import { bigText, bigWidth } from './term/font.js';
import { int, str } from './proto.js';
import { PACKS, packOf } from './sprint-texts.js';
// TYPE SPRINT — a typing race. Everyone gets the same passage after a 3-2-1
// countdown; every correct key moves your car down the track, and the order
// you cross the line in scores points. A match is 1, 3 or 5 races.
//
// Typing is echoed by the client the moment a key is pressed: it keeps its
// own copy of the passage and runs the same typing rules (typeKey) as the
// host. Keys go to the host one message each, numbered, and the host replays
// them through those rules to get the official progress, times and places.
// The host applies keys no faster than MAX_WPM over the race (extra keys
// wait in a short queue), so a pasted passage or a doctored client can't
// beat it; the client also drops pasted keys before they are sent.
//
// The passage itself rides only in the countdown's frames (and for a couple
// of seconds after GO, or when a client asks again), so a frame mid-race is
// a few numbers per racer.
const TICK = 50;
const SEC = 1000 / TICK;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 10;
const COUNT_S = 3;
const TEXT_S = 2; // the passage still rides along this long after GO
const SYNC_S = 2; // ...and this long after a client asks for it again
const GRACE_S = 4; // every human is done: the bots get this long
const SETTLE_S = 1; // everyone is done: a beat to see the last car cross
const RESULT_S = 8;
const READY_S = 1; // results: once every human has pressed Enter
const SAMPLE_FROM_S = 4; // live places count toward comebacks after this
export const MAX_WPM = 250; // the host's speed limit
const REFILL = (MAX_WPM * 5 * TICK) / 60000; // keys a racer may spend per tick
const BURST = 16; // keys that may land at once (network bunching)
const QUEUE_MAX = 64; // keys the speed limit holds back before dropping
const BATCH_MAX = 32; // keys in one input message
export const ERR_RUN = 6; // Must fix: how far you can type past a mistake
export const PENALTY_MS = 1000; // Allowed: per mistake left in
const POINTS = [10, 7, 5, 4, 3, 2, 1];
const PASTE_BURST = 6; // client: keys faster than any hands are a paste
const PASTE_RATE = 25; // per second
export const KEY_BACK = '\b';
export const KEY_WORD = '\x17'; // Ctrl+W / Alt+Backspace: back to the start of the word
export const newTypist = () => ({ buf: '', good: 0, match: 0, keys: 0, hits: 0, bs: 0, done: false });
const isWs = (c) => c === ' ' || c === '\n';
/** A key code the race understands: printable ASCII, Enter, Backspace, delete-word. */
export function isKeyCode(c) {
    if (c.length !== 1)
        return false;
    if (c === '\n' || c === KEY_BACK || c === KEY_WORD)
        return true;
    const n = c.charCodeAt(0);
    return n >= 0x20 && n <= 0x7e;
}
/** Backspace stops here: just after the last finished word. */
export function lockOf(t, text, mustFix) {
    const lim = mustFix ? t.good : t.buf.length;
    for (let i = lim - 1; i >= 0; i--)
        if (isWs(text[i]) && isWs(t.buf[i]))
            return i + 1;
    return 0;
}
function put(t, text, c) {
    const i = t.buf.length;
    t.buf += c;
    if (c !== text[i])
        return;
    t.match++;
    if (t.good === i)
        t.good++;
}
/** After a line break the next line's indentation types itself (code). */
function indent(t, text) {
    const i = t.buf.length;
    if (i === 0 || text[i - 1] !== '\n' || !isWs(t.buf[i - 1]))
        return;
    while (text[t.buf.length] === ' ')
        put(t, text, ' ');
}
/**
 * Apply one key. Returns whether anything changed (a key that changes
 * nothing is never sent). Must fix: a wrong key sits in red and the car
 * waits until it is backspaced away; you can type a few more keys past it
 * (all red), then they stop registering. Allowed: wrong keys stay and the
 * cursor moves on; Space mid-word skips to the next word (the rest counts as
 * missed), and an extra letter at the end of a word is an error that waits.
 */
export function typeKey(t, text, mustFix, c) {
    if (t.done)
        return false;
    const n = text.length;
    if (c === KEY_BACK || c === KEY_WORD) {
        const lock = lockOf(t, text, mustFix);
        const len = t.buf.length;
        if (len <= lock)
            return false;
        const to = c === KEY_BACK ? len - 1 : lock;
        for (let i = to; i < len; i++)
            if (t.buf[i] === text[i])
                t.match--;
        t.buf = t.buf.slice(0, to);
        if (t.good > to)
            t.good = to;
        t.bs++;
        return true;
    }
    const pos = t.buf.length;
    if (mustFix) {
        t.keys++;
        if (t.good < pos) {
            // stuck behind a mistake: the red run grows a little, then keys stop registering
            if (pos - t.good < ERR_RUN && pos < n)
                put(t, text, c);
            return true;
        }
        if (c === text[pos]) {
            t.hits++;
            put(t, text, c);
            indent(t, text);
        }
        else
            put(t, text, c);
        if (t.good >= n)
            t.done = true;
        return true;
    }
    if (pos >= n)
        return false;
    t.keys++;
    const want = text[pos];
    if (c === want) {
        t.hits++;
        put(t, text, c);
    }
    else if (isWs(c) && !isWs(want)) {
        let j = pos;
        while (j < n && !isWs(text[j]))
            j++;
        if (j < n)
            while (t.buf.length < j)
                t.buf += '\0';
        put(t, text, c);
    }
    else if (!isWs(c) && isWs(want)) {
        return true; // an extra letter: counted wrong, the cursor waits at the gap
    }
    else
        put(t, text, c);
    indent(t, text);
    if (t.buf.length >= n)
        t.done = true;
    return true;
}
/** Where the car stands. */
export const progressOf = (t, mustFix) => (mustFix ? t.good : t.buf.length);
/** Characters that count toward speed. */
export const correctOf = (t, mustFix) => (mustFix ? t.good : t.match);
/** Red characters on screen: the run to fix (Must fix) or mistakes left in (Allowed). */
export const wrongOf = (t, mustFix) => t.buf.length - (mustFix ? t.good : t.match);
export const accuracyOf = (t) => (t.keys ? t.hits / t.keys : 1);
/** Words per minute, five characters to the word (0 in the first second). */
export const wpmOf = (chars, ms) => (ms >= 1000 ? (chars * 12000) / ms : 0);
/** Seconds on the race clock: long enough to finish at the pack's slow pace. */
export function raceLimit(text, pace) {
    return Math.max(45, Math.min(150, Math.ceil((text.length * 12) / pace / 5) * 5));
}
const ordinal = (n) => {
    const t = n % 100;
    return `${n}${t >= 11 && t <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'}`;
};
const PHASES = new Set(['count', 'race', 'result']);
// wpm: what the setting promises; slip: mistakes per key; cal: makes up for
// the time mistakes, pauses and capitals cost, so a bot lands on its wpm.
const SKILLS = {
    easy: { wpm: 30, slip: 0.05, cal: 1.23 },
    normal: { wpm: 55, slip: 0.03, cal: 1.18 },
    hard: { wpm: 85, slip: 0.015, cal: 1.15 },
};
// Score flags in the view.
const F_LEFT = 1;
const F_NEXT = 2; // seated mid-match: races from the next race
/** A standard normal number (Box-Muller), from the match's seeded rng. */
function gauss(rng) {
    const u = Math.max(1e-9, rng.next());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng.next());
}
const KEYROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
/** A plausible slip of the finger: a key next to the one meant. */
function slipOf(rng, want) {
    const low = want.toLowerCase();
    for (let r = 0; r < KEYROWS.length; r++) {
        const row = KEYROWS[r];
        const i = row.indexOf(low);
        if (i < 0)
            continue;
        const near = [row[i - 1], row[i + 1], KEYROWS[r - 1]?.[i], KEYROWS[r + 1]?.[i]].filter((x) => !!x && x !== low);
        const k = rng.pick(near);
        return want !== low ? k.toUpperCase() : k;
    }
    const k = KEYROWS[1][rng.int(9)];
    return k === want ? 'x' : k;
}
/** How much longer than a plain letter a character takes to type. */
function effort(c) {
    if (c === ' ')
        return 0.9;
    if (c === '\n')
        return 1.6;
    if (/[a-z]/.test(c))
        return 1;
    if (/[A-Z]/.test(c))
        return 1.3;
    if (/[0-9]/.test(c))
        return 1.35;
    return /[.,']/.test(c) ? 1.15 : 1.5;
}
class SprintGame {
    ctx;
    tickMs = TICK;
    done = false;
    rng;
    races;
    mustFix;
    pack;
    skill;
    seats;
    used = new Set();
    phase = 'count';
    phaseT = 0;
    clock = 0;
    race = 0;
    textId = 0;
    text = '';
    limitT = 0; // race clock, ticks
    raceT = 0; // ticks since GO
    racers = [];
    finSeq = 0;
    allDoneT = -1;
    humansDoneT = -1;
    placings = [];
    awards = [];
    resend = new Map(); // slot -> clock tick the passage rides until
    photo = null;
    constructor(ctx) {
        this.ctx = ctx;
        const st = ctx.settings;
        this.rng = ctx.rng;
        this.races = st.races === 1 || st.races === 5 ? st.races : 3;
        this.mustFix = st.mistakes !== 'allow';
        this.pack = packOf(st.text);
        this.skill = st.bots === 'easy' || st.bots === 'hard' ? st.bots : 'normal';
        this.seats = ctx.players.slice(0, MAX_PLAYERS).map((p) => this.newSeat(p, false));
        ctx.feed(`${this.races} race${this.races === 1 ? '' : 's'} · ${PACKS[this.pack].label} text · mistakes ${this.mustFix ? 'must be fixed' : 'allowed, +1s each'}`);
        if (this.pack === 'adult')
            ctx.feed('18+ passages this match');
        this.newRace();
    }
    // ---- seats ----
    newSeat(p, late) {
        const bot = p.bot === true;
        return {
            slot: p.slot,
            nick: String(p.nick).slice(0, 32),
            bot,
            out: false,
            late,
            points: 0,
            raced: 0,
            wins: 0,
            wpmSum: 0,
            keys: 0,
            hits: 0,
            bs: 0,
            top: 0,
            topRace: 0,
            best: 0,
            climb: null,
            ready: false,
            pace: bot ? 0.94 + this.rng.next() * 0.12 : 1,
        };
    }
    seatOf(slot) {
        return this.seats.find((s) => s.slot === slot);
    }
    /** Still at the table: racing, or waiting for the next race. */
    here() {
        return this.seats.filter((s) => !s.out);
    }
    live() {
        return this.racers.filter((r) => !r.left);
    }
    // ---- races ----
    newRace() {
        if (this.race >= this.races || this.here().length < MIN_PLAYERS) {
            this.done = true;
            return;
        }
        this.race++;
        const texts = PACKS[this.pack].texts;
        let pool = texts.map((_, i) => i).filter((i) => !this.used.has(i));
        if (!pool.length) {
            this.used.clear();
            pool = texts.map((_, i) => i);
        }
        this.textId = this.rng.pick(pool);
        this.used.add(this.textId);
        this.text = texts[this.textId];
        this.limitT = raceLimit(this.text, PACKS[this.pack].pace) * SEC;
        for (const s of this.seats) {
            s.late = false;
            s.ready = false;
        }
        this.racers = this.here().map((seat) => ({
            seat,
            t: newTypist(),
            fin: 0,
            adj: 0,
            seq: 0,
            recv: 0,
            queue: [],
            tokens: 1, // no head start: keys applied never outrun 1 + MAX_WPM over the race
            worst: 0,
            bot: seat.bot ? this.newBrain(seat) : null,
            left: false,
        }));
        this.raceT = 0;
        this.finSeq = 0;
        this.allDoneT = -1;
        this.humansDoneT = -1;
        this.placings = [];
        this.awards = [];
        this.resend.clear();
        this.phase = 'count';
        this.phaseT = COUNT_S * SEC;
    }
    newBrain(seat) {
        const sk = SKILLS[this.skill];
        const swing = Math.max(0.86, Math.min(1.14, 1 + gauss(this.rng) * 0.06));
        return { wpm: sk.wpm * sk.cal * seat.pace * swing, wait: 250 + this.rng.next() * 450, errAt: -1, slip: 0, fixing: false, keep: false };
    }
    tick() {
        if (this.done)
            return;
        this.clock++;
        if (this.phase === 'count') {
            if (--this.phaseT <= 0) {
                this.phase = 'race';
                this.raceT = 0;
            }
            return;
        }
        if (this.phase === 'result') {
            if (--this.phaseT <= 0)
                this.newRace();
            return;
        }
        this.raceT++;
        for (const r of this.racers) {
            if (r.left || r.fin)
                continue;
            if (r.bot)
                this.botTick(r, r.bot);
            else {
                r.tokens = Math.min(BURST, r.tokens + REFILL);
                this.drain(r);
            }
        }
        this.sample();
        this.checkEnd();
    }
    checkEnd() {
        const live = this.live();
        if (!live.length) {
            this.endRace();
            return;
        }
        if (live.every((r) => r.fin)) {
            if (this.allDoneT < 0)
                this.allDoneT = this.raceT;
            if (this.raceT - this.allDoneT >= SETTLE_S * SEC) {
                this.endRace();
                return;
            }
        }
        const humans = live.filter((r) => !r.bot);
        if (humans.length && humans.every((r) => r.fin)) {
            if (this.humansDoneT < 0)
                this.humansDoneT = this.raceT;
            if (this.raceT - this.humansDoneT >= GRACE_S * SEC) {
                this.endRace();
                return;
            }
        }
        if (this.raceT >= this.limitT)
            this.endRace();
    }
    /** a is strictly ahead of b right now. */
    ahead(a, b) {
        if (!!a.fin !== !!b.fin)
            return !!a.fin;
        if (a.fin)
            return a.adj < b.adj || (a.adj === b.adj && a.seq < b.seq);
        return progressOf(a.t, this.mustFix) > progressOf(b.t, this.mustFix);
    }
    /** Final order: finishers by time (plus penalties), then everyone else by distance. */
    order(a, b) {
        if (!!a.fin !== !!b.fin)
            return a.fin ? -1 : 1;
        if (a.fin)
            return a.adj - b.adj || a.seq - b.seq;
        const mf = this.mustFix;
        return progressOf(b.t, mf) - progressOf(a.t, mf) || correctOf(b.t, mf) - correctOf(a.t, mf) || accuracyOf(b.t) - accuracyOf(a.t) || a.seat.slot - b.seat.slot;
    }
    /** Once a second: remember each racer's worst place, for comebacks. */
    sample() {
        if (this.raceT % SEC !== 0 || this.raceT < SAMPLE_FROM_S * SEC)
            return;
        const live = this.live();
        if (live.length < 2)
            return;
        for (const r of live) {
            const place = 1 + live.filter((o) => o !== r && this.ahead(o, r)).length;
            if (place > r.worst)
                r.worst = place;
        }
    }
    finished(r) {
        r.fin = Math.max(TICK, this.raceT * TICK);
        r.adj = r.fin + (this.mustFix ? 0 : wrongOf(r.t, false) * PENALTY_MS);
        r.seq = ++this.finSeq;
        r.queue.length = 0;
        const wpm = Math.round(wpmOf(correctOf(r.t, this.mustFix), r.fin));
        if (this.mustFix) {
            this.ctx.feed(`${r.seat.nick} finished ${ordinal(r.seq)} · ${wpm} wpm`, r.seat.slot);
        }
        else {
            const pen = (r.adj - r.fin) / 1000;
            this.ctx.feed(`${r.seat.nick} finished · ${wpm} wpm${pen ? ` · +${pen}s for mistakes` : ' · clean'}`, r.seat.slot);
        }
    }
    endRace() {
        const mf = this.mustFix;
        const now = Math.max(TICK, this.raceT * TICK);
        const order = this.live().sort((a, b) => this.order(a, b));
        const before = Math.max(0, ...this.seats.map((s) => s.top));
        this.placings = order.map((r, i) => {
            const s = r.seat;
            const place = i + 1;
            const ms = r.fin || now;
            const wpm = wpmOf(correctOf(r.t, mf), ms);
            // Nothing typed, nothing earned: an idle seat doesn't collect last place.
            const pts = progressOf(r.t, mf) > 0 ? (POINTS[i] ?? 1) : 0;
            s.points += pts;
            s.raced++;
            s.wpmSum += wpm;
            s.keys += r.t.keys;
            s.hits += r.t.hits;
            s.bs += r.t.bs;
            if (place === 1 && pts)
                s.wins++;
            if (!s.best || place < s.best)
                s.best = place;
            if (wpm > s.top) {
                s.top = wpm;
                s.topRace = this.race;
            }
            if (r.worst > place && (!s.climb || r.worst - place > s.climb.from - s.climb.to))
                s.climb = { from: r.worst, to: place, race: this.race };
            return { slot: s.slot, place, wpm, acc: accuracyOf(r.t), ms, pts, errs: !mf && r.fin ? wrongOf(r.t, false) : 0, pen: r.adj - r.fin, fin: !!r.fin };
        });
        this.awards = this.highlights(order, before);
        const win = this.placings[0];
        if (win)
            this.ctx.feed(`race ${this.race}: ${this.nick(win.slot)} wins · ${Math.round(win.wpm)} wpm`, win.slot);
        this.phase = 'result';
        this.phaseT = RESULT_S * SEC;
    }
    nick(slot) {
        return this.seatOf(slot)?.nick ?? '?';
    }
    /** A line or two about the race that just ended. */
    highlights(order, topBefore) {
        const out = [];
        const [a, b] = this.placings;
        if (a && b && a.fin && b.fin) {
            const gap = order[1].adj - order[0].adj;
            if (gap < 500)
                out.push(`photo finish! ${this.nick(a.slot)} beat ${this.nick(b.slot)} by ${(gap / 1000).toFixed(2)}s`);
            if (!this.photo || gap < this.photo.gap)
                this.photo = { gap, race: this.race, a: this.nick(a.slot), b: this.nick(b.slot) };
        }
        const climber = this.placings
            .map((p, i) => ({ p, from: order[i].worst }))
            .filter((x) => x.from - x.p.place >= 2 || (x.from > x.p.place && x.p.place === 1))
            .sort((x, y) => y.from - y.p.place - (x.from - x.p.place))[0];
        if (climber)
            out.push(`comeback: ${this.nick(climber.p.slot)} climbed from ${ordinal(climber.from)} to ${ordinal(climber.p.place)}`);
        const fast = [...this.placings].sort((x, y) => y.wpm - x.wpm)[0];
        if (fast && fast.wpm > topBefore && this.race > 1 && fast.wpm >= 40)
            out.push(`new top speed: ${this.nick(fast.slot)} at ${Math.round(fast.wpm)} wpm`);
        const clean = this.placings.find((p, i) => p.fin && p.acc >= 1 && order[i].t.keys >= 20);
        if (clean)
            out.push(`flawless: ${this.nick(clean.slot)} never missed a key`);
        const dnf = this.placings.filter((p) => !p.fin).length;
        if (dnf && !this.placings.some((p) => p.fin))
            out.push("time's up! nobody finished, placed by distance");
        else if (dnf && this.raceT >= this.limitT)
            out.push(`time's up for ${dnf} racer${dnf === 1 ? '' : 's'}, placed by distance`);
        return out.slice(0, 2);
    }
    // ---- keys ----
    input(slot, data) {
        if (this.done)
            return;
        const o = data;
        if (!o || typeof o !== 'object' || Array.isArray(o))
            return;
        const seat = this.seatOf(slot);
        if (!seat || seat.out || seat.bot || o.r !== this.race)
            return;
        if (o.k === 'go') {
            if (this.phase === 'result' && !seat.ready) {
                seat.ready = true;
                this.readyCheck();
            }
            return;
        }
        if (this.phase !== 'race')
            return;
        const r = this.racers.find((x) => x.seat === seat);
        if (!r || r.left || r.fin)
            return;
        if (o.k === 'sync') {
            this.resend.set(slot, this.clock + SYNC_S * SEC);
            return;
        }
        const { s, c } = o;
        if (o.k !== 'ty' || typeof s !== 'number' || !Number.isInteger(s) || s < 0 || typeof c !== 'string' || !c.length || c.length > BATCH_MAX)
            return;
        for (let i = 0; i < c.length; i++)
            if (!isKeyCode(c[i]))
                return;
        if (s > r.recv)
            return; // keys went missing: never guess
        const fresh = c.slice(r.recv - s); // a resend: skip what already arrived
        if (!fresh.length)
            return;
        r.recv += fresh.length;
        for (const k of fresh)
            if (r.queue.length < QUEUE_MAX)
                r.queue.push(k);
        this.drain(r);
    }
    /** Apply held keys as fast as the speed limit allows. */
    drain(r) {
        while (r.queue.length && r.tokens >= 1 && !r.fin) {
            r.tokens -= 1;
            this.press(r, r.queue.shift());
        }
    }
    press(r, c) {
        if (r.fin || r.left || this.phase !== 'race')
            return;
        if (typeKey(r.t, this.text, this.mustFix, c) && r.t.done)
            this.finished(r);
    }
    readyCheck() {
        if (this.phase !== 'result')
            return;
        const humans = this.here().filter((s) => !s.bot);
        if (humans.length && humans.every((s) => s.ready))
            this.phaseT = Math.min(this.phaseT, READY_S * SEC);
    }
    // ---- bots ----
    botTick(r, b) {
        b.wait -= TICK;
        for (let i = 0; b.wait <= 0 && i < 8 && !r.fin; i++)
            b.wait += this.botKey(r, b);
    }
    /** Press one key like a person would; returns the ms until the next one. */
    botKey(r, b) {
        const t = r.t;
        const text = this.text;
        const each = 12000 / b.wpm;
        const jitter = () => 0.6 + this.rng.next() * 0.8;
        if (b.fixing) {
            // Backspace until the mistake is gone — unless a finished word is in the way (Allowed).
            if (t.buf.length > b.errAt && t.buf.length > lockOf(t, text, this.mustFix)) {
                this.press(r, KEY_BACK);
                return each * 0.45 * jitter();
            }
            b.fixing = false;
            b.errAt = -1;
        }
        if (b.errAt >= 0) {
            if (b.slip <= 0) {
                if (b.keep)
                    b.errAt = -1;
                else {
                    b.fixing = true;
                    return 220 + this.rng.next() * 300; // the "oops" moment
                }
            }
            else
                b.slip--;
        }
        const pos = t.buf.length;
        const want = text[pos];
        if (want === undefined)
            return each; // stuck at the end behind a mistake: the fix comes next
        if (b.errAt < 0 && !isWs(want) && this.rng.chance(SKILLS[this.skill].slip)) {
            b.errAt = pos;
            b.slip = this.rng.int(3);
            b.keep = !this.mustFix && this.rng.chance(0.35);
            this.press(r, slipOf(this.rng, want));
            return each * effort(want) * jitter();
        }
        this.press(r, want);
        let ms = each * effort(want) * jitter();
        if (want === ' ' && this.rng.chance(0.12))
            ms += each * (1.5 + this.rng.next() * 2); // finding the next word
        return ms;
    }
    // ---- players coming and going ----
    addPlayer(p) {
        if (this.done || !Number.isInteger(p.slot) || p.slot < 0 || p.slot > 63 || this.seats.some((s) => s.slot === p.slot))
            return false;
        if (this.here().length >= MAX_PLAYERS)
            return false;
        const seat = this.newSeat(p, true);
        this.seats.push(seat);
        this.ctx.feed(`${seat.nick} joins from the next race`, seat.slot);
        return true;
    }
    drop(slot) {
        const seat = this.seatOf(slot);
        if (!seat || seat.out)
            return;
        seat.out = true;
        seat.ready = false;
        const r = this.racers.find((x) => x.seat === seat);
        if (r) {
            r.left = true;
            r.queue.length = 0;
        }
        this.resend.delete(slot);
        if (this.done)
            return;
        if (this.here().length < MIN_PLAYERS) {
            this.done = true;
            return;
        }
        this.readyCheck();
    }
    // ---- views ----
    /** Only racers need the passage: in the countdown, just after GO, or when they ask again. */
    sendsText(slot) {
        if (slot === null || !this.text || !this.racers.some((r) => r.seat.slot === slot && !r.left))
            return false;
        if (this.phase === 'count')
            return true;
        if (this.phase !== 'race')
            return false;
        return this.raceT < TEXT_S * SEC || (this.resend.get(slot) ?? -1) > this.clock;
    }
    view(slot) {
        const mf = this.mustFix;
        const seat = slot === null ? undefined : this.seatOf(slot);
        const racing = !!seat && this.racers.some((r) => r.seat === seat && !r.left);
        const live = this.live();
        let endT = Infinity;
        if (this.phase === 'race') {
            if (this.allDoneT >= 0)
                endT = Math.min(endT, this.allDoneT + SETTLE_S * SEC);
            if (this.humansDoneT >= 0)
                endT = Math.min(endT, this.humansDoneT + GRACE_S * SEC);
        }
        const v = {
            ph: this.phase,
            r: this.race,
            R: this.races,
            id: this.textId,
            n: this.text.length,
            pk: this.pack,
            mf: mf ? 1 : 0,
            t: this.phase === 'race' ? Math.floor(this.raceT / SEC) : Math.max(0, Math.ceil(this.phaseT / SEC)),
            lim: Math.round(this.limitT / SEC),
            end: endT === Infinity ? 0 : Math.max(1, Math.ceil((endT - this.raceT) / SEC)),
            rc: live.map((r) => [
                r.seat.slot,
                progressOf(r.t, mf),
                correctOf(r.t, mf),
                Math.round(accuracyOf(r.t) * 100),
                r.fin ? Math.round(r.fin / 100) : 0,
                r.fin ? 1 + live.filter((o) => o !== r && o.fin && this.ahead(o, r)).length : 0,
                wrongOf(r.t, mf),
            ]),
            sc: this.seats.map((s) => [s.slot, s.points, (s.out ? F_LEFT : 0) | (!s.out && s.late ? F_NEXT : 0)]),
            me: racing ? 0 : seat && !seat.out ? 1 : 2,
        };
        if (this.sendsText(slot))
            v.tx = this.text;
        if (this.phase === 'result') {
            v.res = this.placings.map((p) => [p.slot, p.place, Math.round(p.wpm), Math.round(p.acc * 1000), p.ms, p.pts, p.errs, p.pen, p.fin ? 1 : 0]);
            v.aw = [...this.awards];
            v.rd = this.seats.filter((s) => s.ready && !s.out).map((s) => s.slot);
        }
        return v;
    }
    // ---- the end ----
    avg(s) {
        return s.raced ? s.wpmSum / s.raced : 0;
    }
    standings() {
        return [...this.seats]
            .sort((a, b) => Number(a.out) - Number(b.out) || b.points - a.points || this.avg(b) - this.avg(a) || (a.best || 99) - (b.best || 99) || a.slot - b.slot)
            .map((s) => ({ slot: s.slot, nick: s.nick, score: s.points, detail: this.detail(s) }));
    }
    /** At most 21 characters: what the results screen has room for. */
    detail(s) {
        if (!s.raced)
            return s.out ? 'left' : 'joined too late';
        const w = Math.round(this.avg(s));
        if (s.out)
            return `${w} wpm · left`;
        const a = `${Math.round((s.keys ? s.hits / s.keys : 1) * 100)}%`;
        const forms = s.wins ? [`${w} wpm · ${a} · ${s.wins} win${s.wins === 1 ? '' : 's'}`, `${w} wpm ${a} ${s.wins} wins`] : [];
        return forms.find((f) => f.length <= 21) ?? `${w} wpm · ${a}`;
    }
    summary() {
        const played = Math.max(0, ...this.seats.map((s) => s.raced));
        const lines = [`${played} race${played === 1 ? '' : 's'} · ${PACKS[this.pack].label} text · mistakes ${this.mustFix ? 'must be fixed' : 'allowed'} · score = race points`];
        const raced = this.seats.filter((s) => s.raced);
        const top = [...raced].sort((a, b) => b.top - a.top)[0];
        if (top && top.top >= 1)
            lines.push(`top speed: ${top.nick}, ${Math.round(top.top)} wpm in race ${top.topRace}`);
        const acc = (s) => (s.keys ? s.hits / s.keys : 0);
        const sharp = raced.filter((s) => s.keys >= 30).sort((a, b) => acc(b) - acc(a))[0];
        if (sharp)
            lines.push(`most accurate: ${sharp.nick}, ${(acc(sharp) * 100).toFixed(1)}% of keys right`);
        const climb = raced.filter((s) => s.climb).sort((a, b) => b.climb.from - b.climb.to - (a.climb.from - a.climb.to))[0];
        if (climb?.climb)
            lines.push(`comeback: ${climb.nick}, ${ordinal(climb.climb.from)} to ${ordinal(climb.climb.to)} in race ${climb.climb.race}`);
        const p = this.photo;
        if (p && p.gap < 2000)
            lines.push(`${p.gap < 300 ? 'photo finish' : 'closest finish'}: race ${p.race}, ${p.a} beat ${p.b} by ${(p.gap / 1000).toFixed(2)}s`);
        const bs = [...raced].sort((a, b) => b.bs - a.bs)[0];
        if (bs && bs.bs >= 10)
            lines.push(`backspace ka baadshah: ${bs.nick} (${bs.bs} backspaces)`);
        // a gentle ribbing, only for someone who really was slow
        const humans = raced.filter((s) => !s.bot);
        const slow = [...humans].sort((a, b) => this.avg(a) - this.avg(b))[0];
        if (slow && humans.length >= 2 && this.avg(slow) < 35 && this.avg(slow) > 0)
            lines.push(`chai break pace: ${slow.nick} (${Math.round(this.avg(slow))} wpm average)`);
        return lines;
    }
}
// ---- client ----
const ROW_LIMITS = [
    [0, 63], // slot
    [0, 9999], // progress
    [0, 9999], // correct
    [0, 100], // accuracy %
    [0, 99999], // finish, tenths
    [0, 99], // place
    [0, 9999], // red
];
const RES_LIMITS = [
    [0, 63],
    [1, 99],
    [0, 999],
    [0, 1000],
    [0, 9_999_999],
    [0, 99],
    [0, 9999],
    [0, 9_999_999],
    [0, 1],
];
/** Rows of numbers off the wire, clamped, one per seat. */
function table(x, max, lims) {
    if (!Array.isArray(x))
        return [];
    const out = [];
    for (const row of x.slice(0, max)) {
        if (!Array.isArray(row))
            continue;
        const r = lims.map(([lo, hi], i) => int(row[i], lo, hi, lo));
        if (!out.some((o) => o[0] === r[0]))
            out.push(r);
    }
    return out;
}
/** A frame from the host, checked field by field. */
function readView(f) {
    const o = f;
    if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.ph !== 'string' || !PHASES.has(o.ph) || !Array.isArray(o.rc))
        return null;
    const v = {
        ph: o.ph,
        r: int(o.r, 0, 99, 0),
        R: int(o.R, 1, 99, 1),
        id: int(o.id, 0, 9999, 0),
        n: int(o.n, 0, 2000, 0),
        pk: packOf(o.pk),
        mf: o.mf === 0 ? 0 : 1,
        t: int(o.t, 0, 9999, 0),
        lim: int(o.lim, 1, 9999, 90),
        end: int(o.end, 0, 99, 0),
        rc: table(o.rc, MAX_PLAYERS + 6, ROW_LIMITS),
        sc: table(o.sc, 64, [[0, 63], [-99999, 99999], [0, 3]]),
        me: int(o.me, 0, 2, 2),
    };
    if (typeof o.tx === 'string' && o.tx.length === v.n)
        v.tx = o.tx;
    if (o.res !== undefined)
        v.res = table(o.res, MAX_PLAYERS + 6, RES_LIMITS);
    if (Array.isArray(o.aw))
        v.aw = o.aw.slice(0, 4).map((x) => clean(str(x, 120), 120));
    if (Array.isArray(o.rd))
        v.rd = o.rd.slice(0, 64).map((x) => int(x, 0, 63, 0));
    return v;
}
/** Wrap the passage at word boundaries; a space may hang one cell past `w`. */
export function wrapText(text, w) {
    const out = [];
    const n = text.length;
    const width = Math.max(4, w);
    let i = 0;
    for (;;) {
        let e = text.indexOf('\n', i);
        if (e < 0)
            e = n;
        if (i === e)
            out.push({ a: i, b: e });
        let a = i;
        while (a < e) {
            if (e - a <= width) {
                out.push({ a, b: e });
                break;
            }
            let cut = -1;
            for (let j = Math.min(e - 1, a + width); j > a; j--)
                if (text[j] === ' ') {
                    cut = j;
                    break;
                }
            const b = cut < 0 ? a + width : cut + 1;
            out.push({ a, b });
            a = b;
        }
        if (e >= n || out.length > 400)
            break;
        i = e + 1;
    }
    return out;
}
const NAME_W = 9;
class SprintClient {
    raceKey = '';
    text = '';
    typist = newTypist();
    sent = 0; // keys sent this race (the next sequence number)
    asked = -Infinity; // when we last asked for the passage
    clockKey = '';
    clockAt = 0; // local time the current second of the clock began
    goAt = 0; // local time GO was first seen
    doneAt = 0; // local race time we finished at
    tokens = PASTE_BURST;
    tokensAt = 0;
    nope = 0; // until when to show "no pasting"
    readyFor = 0; // the race we pressed Enter after
    // ---- keeping up with the host ----
    follow(v, ctx) {
        const key = `${v.r}/${v.id}/${v.n}/${v.pk}`;
        if (key !== this.raceKey) {
            this.raceKey = key;
            this.text = '';
            this.typist = newTypist();
            this.sent = 0;
            this.asked = -Infinity;
            this.goAt = 0;
            this.doneAt = 0;
        }
        if (v.tx !== undefined && v.tx !== this.text) {
            if (this.text) {
                // The host changed the passage under us: start over on the new one.
                this.typist = newTypist();
                this.sent = 0;
            }
            this.text = v.tx;
        }
        const ck = `${v.ph}/${v.t}`;
        if (ck !== this.clockKey) {
            this.clockKey = ck;
            this.clockAt = ctx.now;
        }
        if (v.ph === 'race' && !this.goAt)
            this.goAt = ctx.now;
    }
    /** Milliseconds since GO, smoothed between the host's once-a-second ticks. */
    elapsed(v, ctx) {
        if (v.ph !== 'race')
            return 0;
        return v.t * 1000 + Math.max(0, Math.min(999, ctx.now - this.clockAt));
    }
    racing(v, ctx) {
        return v.ph === 'race' && v.me === 0 && ctx.me !== null && v.rc.some((r) => r[0] === ctx.me) && !this.typist.done && !this.mine(v, ctx)?.[4];
    }
    mine(v, ctx) {
        return ctx.me === null ? undefined : v.rc.find((r) => r[0] === ctx.me);
    }
    /** Paste guard: more keys at once than hands can press are dropped here. */
    allow(now) {
        this.tokens = Math.min(PASTE_BURST, this.tokens + ((now - this.tokensAt) * PASTE_RATE) / 1000);
        this.tokensAt = now;
        if (this.tokens < 1)
            return false;
        this.tokens -= 1;
        return true;
    }
    // ---- input ----
    key(k, frame, ctx) {
        const v = readView(frame);
        if (!v || ctx.me === null)
            return undefined;
        this.follow(v, ctx);
        if (k.name === 'escape')
            return undefined;
        if (v.ph === 'result') {
            if (k.name === 'enter' && v.me !== 2 && this.readyFor !== v.r) {
                this.readyFor = v.r;
                return { k: 'go', r: v.r };
            }
            return undefined;
        }
        const code = codeOf(k);
        if (v.ph === 'count') {
            // Swallow early typing, so the T of "The" can't open the chat at GO.
            return v.me === 0 && code !== null ? null : undefined;
        }
        if (!this.racing(v, ctx))
            return undefined; // finished or watching: T and Tab chat
        if (code === null)
            return k.name === 'tab' ? null : undefined; // no chat box mid-race
        if (!this.text) {
            if (ctx.now - this.asked < 1000)
                return null;
            this.asked = ctx.now;
            return { k: 'sync', r: v.r };
        }
        if (!this.allow(ctx.now)) {
            this.nope = ctx.now + 1500;
            return null;
        }
        if (!typeKey(this.typist, this.text, v.mf === 1, code))
            return null;
        if (this.typist.done)
            this.doneAt = this.elapsed(v, ctx);
        return { k: 'ty', r: v.r, s: this.sent++, c: code };
    }
    // ---- text ----
    help(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return '';
        this.follow(v, ctx);
        if (v.ph === 'result') {
            if (v.me === 2)
                return 'watching';
            return this.readyFor === v.r || v.rd?.includes(ctx.me ?? -1) ? 'ready — waiting for the others' : v.r >= v.R ? 'Enter: on to the final standings' : 'Enter when you are ready for the next race';
        }
        if (v.me === 2)
            return 'watching — you can race from the next match';
        if (v.me === 1)
            return 'you race from the next race — watch this one';
        if (v.ph === 'count')
            return 'get ready — the passage is below, start typing at GO';
        if (this.racing(v, ctx))
            return v.mf ? 'Backspace fixes · Ctrl+W deletes a word · chat when done' : '+1s a mistake · Space skips a word · chat when done';
        return 'finished! waiting for the others';
    }
    /** Mid-race T types a letter, so the bottom line must not offer "T chat". */
    bottomLine(frame, ctx) {
        const v = readView(frame);
        return v && this.racing(v, ctx) ? `${this.help(frame, ctx)} · Esc leave` : null;
    }
    /** Live places: finishers by their place, everyone else by distance (ties share a place). */
    places(v, ctx) {
        const mf = v.mf === 1;
        const prog = (r) => (r[0] === ctx.me && v.me === 0 && this.text ? progressOf(this.typist, mf) : (r[1] ?? 0));
        const ahead = (o, r) => {
            const [fo = 0, fr = 0] = [o[5], r[5]];
            if (!!fo !== !!fr)
                return !!fo;
            return fo ? fo < fr : prog(o) > prog(r);
        };
        return new Map(v.rc.map((r) => [r[0], 1 + v.rc.filter((o) => o !== r && ahead(o, r)).length]));
    }
    status(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return '';
        this.follow(v, ctx);
        const adult = v.pk === 'adult' ? ' · 18+' : '';
        if (v.ph === 'count')
            return `race ${v.r}/${v.R} · GO in ${v.t}${adult}`;
        if (v.ph === 'result')
            return `race ${v.r}/${v.R} results${adult}`;
        const left = Math.max(0, v.lim - v.t);
        return `race ${v.r}/${v.R} · ${clock(left)} left${adult}`;
    }
    scoreboard(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return [];
        this.follow(v, ctx);
        const lines = [];
        // this race's places: live while racing, final on the results
        const live = v.ph === 'race' ? this.places(v, ctx) : new Map((v.res ?? []).map((r) => [r[0], r[1]]));
        const at = (slot) => live.get(slot) ?? 99;
        const rows = [...v.sc].sort((a, b) => (a[2] & F_LEFT) - (b[2] & F_LEFT) || b[1] - a[1] || at(a[0]) - at(b[0]) || a[0] - b[0]);
        for (const [slot = 0, pts = 0, flags = 0] of rows) {
            const tag = flags & F_LEFT ? 'left' : flags & F_NEXT ? 'next' : live.has(slot) ? ordinal(at(slot)) : '';
            lines.push({
                slot,
                text: `${pad(fit(ctx.nick(slot), 12), 12)}${pad(String(pts), 4, 'right')} ${tag}`.slice(0, 24),
                fg: slot === ctx.me ? C.bwhite : flags ? C.gray : -1,
                at: slot === ctx.me ? BOLD : 0,
            });
        }
        lines.push({ text: '' });
        lines.push({ text: `text: ${PACKS[v.pk].label}`, fg: C.gray });
        lines.push({ text: v.mf ? 'mistakes: must fix' : 'mistakes: +1s each', fg: C.gray });
        lines.push({ text: `points: ${POINTS.join(' ')}`, fg: C.gray });
        return lines;
    }
    // ---- layout ----
    need(frame) {
        const v = readView(frame);
        const n = v ? Math.max(v.rc.length, v.res?.length ?? 0) : MAX_PLAYERS;
        return { w: 60, h: Math.max(14, n + 9) };
    }
    measure(frame, aw, ah) {
        if (!readView(frame))
            return null;
        const need = this.need(frame);
        if (aw < need.w || ah < need.h)
            return null;
        return { w: Math.min(aw, 110), h: Math.min(ah, 40) };
    }
    // ---- drawing ----
    draw(s, frame, ctx) {
        const v = readView(frame);
        if (!v || s.w < 20 || s.h < 6)
            return;
        this.follow(v, ctx);
        if (v.ph === 'result')
            this.drawResult(s, v, ctx);
        else
            this.drawRace(s, v, ctx);
    }
    drawRace(s, v, ctx) {
        const W = s.w;
        const H = s.h;
        const n = v.rc.length;
        const me = this.mine(v, ctx);
        const ms = this.elapsed(v, ctx);
        // The passage sits in a box under the track; a space may hang one cell past the wrap width.
        const innerW = W - 6;
        const textW = Math.max(10, Math.min(76, innerW - 1));
        const lines = this.text ? wrapText(this.text, textW) : [];
        const want = Math.max(3, lines.length);
        // Rows, top to bottom: header, track (borders + lanes), box (borders + passage), stats.
        // Lanes get two rows when they fit (three for a few racers on a big screen).
        const dbl = 2 + (want - 1) * 2 + 1; // the box with the passage double-spaced
        const laneH = W >= 64 && n <= 6 && 1 + 2 + 3 * n + Math.max(9, dbl) + 1 + 2 <= H ? 3 : W >= 64 && 1 + 2 + 2 * n + 2 + want + 1 + 1 <= H ? 2 : 1;
        const trackH = 2 + n * laneH;
        const free = H - 1 - trackH;
        const rows = Math.max(1, Math.min(want, free - 3)); // more than this scrolls
        // One box height for the whole race, tall enough for the finish panel too, so nothing jumps.
        const boxH = free - 1 >= Math.max(dbl, 9) ? Math.max(dbl, 9) : Math.max(2 + rows, Math.min(9, free - 1));
        const spacing = rows >= want && boxH - 2 >= (want - 1) * 2 + 1 ? 2 : 1; // double-spaced reads easier
        // the passage sits in the middle of the box (a short snippet too)
        const textH = (Math.min(rows, Math.max(1, lines.length)) - 1) * spacing + 1;
        const off = Math.max(0, (boxH - 2 - textH) >> 1);
        const gap = free - boxH - 1 >= 2 ? 1 : 0;
        const top = Math.max(0, (H - (1 + trackH + gap + boxH + 1)) >> 1);
        const y = top + 1 + trackH + gap;
        const done = v.me !== 0 || !!me?.[4] || this.typist.done;
        this.header(s.region(0, top, W, 1), v, ctx, ms);
        this.track(s.region(0, top + 1, W, trackH), v, ctx, laneH);
        if (v.ph === 'count')
            this.countdown(s.region(0, top + 1, W, trackH), v);
        const title = done ? '' : v.ph === 'count' ? ' read ahead — type at GO ' : ` ${PACKS[v.pk].label} `;
        s.box(1, y, W - 2, boxH, v.ph === 'race' && !done ? C.white : C.gray, -1, 'single', title, v.ph === 'count' ? C.byellow : C.gray);
        if (done)
            this.finishPanel(s.region(3, y + 1, innerW, boxH - 2), v, ctx, me);
        else
            this.passage(s.region(3, y + 1 + off, innerW, Math.max(textH, (rows - 1) * spacing + 1)), v, ctx, lines, textW, spacing);
        this.stats(s, y + boxH, v, ctx, ms, me);
    }
    header(s, v, ctx, ms) {
        const W = s.w;
        const pill = ` RACE ${v.r}/${v.R} `;
        let x = s.text(0, 0, pill, C.black, C.bred, BOLD);
        const go = v.ph === 'race' && this.goAt && ctx.now - this.goAt < 900;
        if (go)
            x += s.text(x + 1, 0, ' GO! ', C.black, C.bgreen, BOLD) + 1;
        const mode = `${PACKS[v.pk].label}${v.pk === 'adult' ? ' (explicit)' : ''} · ${v.mf ? 'must fix' : 'mistakes +1s'}`;
        // clock, right-aligned: a draining bar and the time left
        let bx = W;
        if (v.ph !== 'result') {
            const left = v.ph === 'race' ? Math.max(0, v.lim * 1000 - ms) : v.lim * 1000;
            const label = v.ph === 'count' ? clock(v.lim) : v.end ? `ends in ${v.end}s` : clock(Math.ceil(left / 1000));
            const bw = Math.max(6, Math.min(16, Math.floor(W / 6)));
            const full = Math.max(0, Math.min(bw, Math.round((bw * left) / Math.max(1, v.lim * 1000))));
            const fg = left <= 10_000 ? C.bred : left <= 30_000 ? C.byellow : C.bgreen;
            bx = W - bw - cells(label) - 2;
            s.text(bx, 0, '▕', C.gray);
            s.text(bx + 1, 0, '█'.repeat(full), fg);
            s.text(bx + 1 + full, 0, '░'.repeat(bw - full), C.gray);
            s.text(bx + 1 + bw, 0, '▏', C.gray);
            s.text(W - cells(label), 0, label, v.end ? C.byellow : fg, -1, BOLD);
        }
        if (bx - x - 3 > 6)
            s.text(x + 2, 0, fit(mode, bx - x - 4), C.gray);
    }
    /** The race track: a lane per racer, cars in seat colours, live speed on the right. */
    track(s, v, ctx, laneH) {
        const W = s.w;
        s.box(0, 0, W, s.h, C.gray, -1, 'single');
        s.text(2, 0, ' START ', C.gray);
        s.text(W - 10, 0, ' FINISH ', C.gray);
        const statW = 9;
        const tx0 = 2 + NAME_W + 1;
        const finX = W - 2 - statW - 1;
        const len = Math.max(4, finX - tx0);
        const carW = laneH >= 2 ? 5 : 3;
        const ms = this.elapsed(v, ctx);
        v.rc.forEach((r, i) => {
            const [slot = 0, prog0 = 0, ok0 = 0, , fin = 0, place = 0] = r;
            const mine = slot === ctx.me && v.me === 0 && !!this.text;
            const prog = mine ? progressOf(this.typist, v.mf === 1) : prog0;
            const ok = mine ? correctOf(this.typist, v.mf === 1) : ok0;
            const y = 1 + i * laneH;
            const col = ctx.color ? seatColor(slot) : -1;
            const frac = fin ? 1 : v.n ? Math.max(0, Math.min(1, prog / v.n)) : 0;
            const cx = tx0 + Math.round(frac * (len - carW));
            // name
            const name = fit(ctx.nick(slot), NAME_W);
            if (slot === ctx.me)
                s.text(1, y, ` ${pad(name, NAME_W)}`, C.black, ctx.color ? col : -1, BOLD | (ctx.color ? 0 : REVERSE));
            else
                s.text(2, y, name, col, -1, BOLD);
            // road: the stretch behind the car in seat colour, dots ahead
            for (let x = tx0; x < tx0 + len; x++) {
                if (x < cx)
                    s.put(x, y, '━', col, -1, ctx.color ? 0 : DIM);
                else
                    s.put(x, y, '·', C.gray, -1, 0);
                if (laneH >= 2)
                    s.put(x, y + 1, (x - tx0) % 4 === 0 ? '-' : ' ', C.gray, -1, DIM);
            }
            // finish line
            for (let dy = 0; dy < laneH; dy++)
                s.text(finX, y + dy, (i * laneH + dy) % 2 ? '▚▞' : '▞▚', C.bwhite);
            // the car
            if (laneH >= 2) {
                s.text(cx, y, ' ▄█▙▖', col, -1, BOLD);
                s.text(cx, y + 1, '▀●▀●▀', col, -1, BOLD);
            }
            else
                s.text(cx, y, '▄█▶', col, -1, BOLD);
            // live speed / result
            const wpm = fin ? wpmOf(ok, fin * 100) : wpmOf(ok, ms);
            const shown = fin || (ms >= 2000 && ok > 0) ? String(Math.round(wpm)) : '--';
            s.text(finX + 3, y, pad(shown, 4, 'right'), fin ? C.bwhite : -1, -1, BOLD);
            s.text(finX + 8, y, 'wpm', C.gray);
            if (place) {
                const medal = place === 1 ? C.byellow : place === 2 ? C.bwhite : place === 3 ? C.yellow : C.gray;
                const at = laneH >= 2 ? y + 1 : y;
                if (laneH >= 2)
                    s.text(finX + 3, at, pad(ordinal(place), 7, 'right'), medal, -1, BOLD);
                else
                    s.text(Math.min(cx + carW + 1, finX - 4), y, ordinal(place), medal, -1, BOLD);
            }
        });
        if (!v.rc.length)
            s.center(1, 'nobody is racing', C.gray);
    }
    countdown(s, v) {
        const digit = String(Math.max(1, Math.min(9, v.t)));
        // big digits when the track is tall enough, half-height ones on a short track
        const style = s.h >= 8 && s.w >= 30 ? 'big' : s.h >= 6 && s.w >= 24 ? 'half' : '';
        const boxW = style ? 24 : 20;
        const boxH = style === 'big' ? 8 : style === 'half' ? 6 : 4;
        const bx = (s.w - boxW) >> 1;
        const by = Math.max(0, (s.h - boxH) >> 1);
        s.fill(bx, by, boxW, boxH, ' ', -1, C.black);
        s.box(bx, by, boxW, boxH, C.byellow, C.black, 'double');
        s.center(by + 1, v.r === 1 ? 'GET READY' : `RACE ${v.r} OF ${v.R}`, C.byellow, C.black, BOLD, bx + 1, boxW - 2);
        const fg = v.t >= 3 ? C.bred : v.t === 2 ? C.byellow : C.bgreen;
        if (style)
            bigText(s, bx + ((boxW - bigWidth(digit, style)) >> 1), by + 2, digit, fg, style, C.black);
        else
            s.center(by + 2, digit, fg, C.black, BOLD, bx + 1, boxW - 2);
    }
    /** The passage: typed text, the cursor, mistakes in red, the rest to come. */
    passage(s, v, ctx, lines, textW, spacing) {
        if (!this.text) {
            s.center(Math.max(0, (s.h - 1) >> 1), v.ph === 'race' ? 'fetching the passage… press any key' : 'loading the passage…', C.gray);
            return;
        }
        const t = this.typist;
        const text = this.text;
        const mf = v.mf === 1;
        const live = v.ph === 'race';
        const cur = t.buf.length;
        const wrongFrom = mf ? t.good : Infinity; // Must fix: everything after the first mistake is red
        // the word under the cursor gets an underline
        let wa = cur;
        while (wa > 0 && !isWs(text[wa - 1]))
            wa--;
        let wb = cur;
        while (wb < text.length && !isWs(text[wb]))
            wb++;
        const rowOf = (i) => {
            for (let r = lines.length - 1; r >= 0; r--)
                if (i >= lines[r].a)
                    return r;
            return 0;
        };
        const rows = Math.max(1, Math.floor((s.h - 1) / spacing) + 1);
        const crow = rowOf(Math.min(cur, Math.max(0, text.length - 1)));
        const top = Math.max(0, Math.min(crow - 1, lines.length - rows));
        const x0 = Math.max(0, (s.w - 1 - textW) >> 1);
        for (let r = 0; r < rows && top + r < lines.length; r++) {
            const ln = lines[top + r];
            const y = r * spacing;
            const end = text[ln.b] === '\n' ? ln.b + 1 : ln.b;
            for (let i = ln.a; i < end; i++) {
                const x = x0 + i - ln.a;
                const ch = text[i];
                const glyph = ch === '\n' ? '↵' : ch;
                let fg = C.white;
                let bg = -1;
                let at = 0;
                if (i < cur) {
                    const right = t.buf[i] === ch && i < wrongFrom;
                    if (right) {
                        fg = ch === '\n' ? C.gray : C.green;
                        at = ctx.color ? 0 : DIM;
                    }
                    else {
                        fg = C.bwhite;
                        bg = C.red;
                        at = ctx.color ? BOLD : REVERSE;
                    }
                }
                else if (i === cur && live) {
                    fg = C.black;
                    bg = C.bwhite;
                    at = ctx.color ? BOLD : REVERSE | BOLD;
                }
                else {
                    fg = ch === '\n' ? C.gray : i >= wa && i < wb ? C.bwhite : C.white;
                    at = i >= wa && i < wb && live && ctx.color ? UNDERLINE : 0;
                }
                s.set(x, y, glyph, fg, bg, at); // set() makes peer text safe
            }
        }
        if (top > 0)
            s.text(s.w - 1, 0, '↑', C.gray);
        if (top + rows < lines.length)
            s.text(s.w - 1, s.h - 1, '↓', C.gray);
        if (ctx.now < this.nope)
            s.center(s.h - 1, ' no pasting — type it yourself! ', C.black, C.byellow, BOLD);
    }
    /** In place of the passage once you have finished (or while you watch). */
    finishPanel(s, v, ctx, me) {
        let big = '';
        let head;
        let fg;
        let sub = '';
        let foot;
        if (v.me === 2) {
            [head, fg, foot] = ['WATCHING', C.gray, 'you can race from the next match'];
        }
        else if (v.me === 1) {
            [head, fg, foot] = ['YOU ARE IN FROM THE NEXT RACE', C.bcyan, 'watch this one · T to chat'];
        }
        else {
            const fin = me?.[4] ?? 0;
            const place = me?.[5] ?? 0;
            const mf = v.mf === 1;
            const ok = Math.max(me?.[2] ?? 0, correctOf(this.typist, mf));
            const ms = fin ? fin * 100 : this.doneAt;
            // Under Allowed a later finisher with fewer mistakes can still pass you.
            const sure = mf ? '' : ' so far';
            head = !fin ? 'FINISHED!' : place === 1 && mf ? 'YOU WIN THE RACE!' : `YOU FINISHED ${ordinal(place).toUpperCase()}${sure.toUpperCase()}`;
            fg = place === 1 ? C.byellow : C.bgreen;
            sub = `${Math.round(wpmOf(ok, ms))} wpm · ${Math.round(accuracyOf(this.typist) * 100)}% accuracy${ms ? ` · ${(ms / 1000).toFixed(1)}s` : ''}${this.penalty(v, me)}`;
            foot = fin ? 'waiting for the others · T to chat' : 'checking in with the host…';
            if (fin && place)
                big = ordinal(place).toUpperCase();
        }
        if (big && s.h >= 7 && bigWidth(big) <= s.w) {
            // the place in big letters; the headline too when there is a row for it
            const withHead = s.h >= 8;
            const y0 = (s.h - (withHead ? 8 : 7)) >> 1;
            if (withHead)
                s.center(y0, head, fg, -1, BOLD);
            const by = y0 + (withHead ? 1 : 0);
            bigText(s, (s.w - bigWidth(big)) >> 1, by, big, fg);
            s.center(by + 5, sub, C.bwhite, -1, BOLD);
            s.center(by + 6, foot, C.gray);
            return;
        }
        const rows = [
            [head, fg, BOLD],
            [sub, C.bwhite, BOLD],
            [foot, C.gray, 0],
        ].filter(([t]) => t);
        const shown = rows.slice(0, Math.max(1, s.h));
        const y0 = Math.max(0, (s.h - shown.length) >> 1);
        shown.forEach(([t, c, at], i) => s.center(y0 + i, t, c, -1, at));
    }
    penalty(v, me) {
        if (v.mf === 1)
            return '';
        const errs = me?.[4] ? (me[6] ?? 0) : wrongOf(this.typist, false);
        return errs ? ` · +${errs}s` : '';
    }
    /** The bottom line: your speed, accuracy and how far you are. */
    stats(s, y, v, ctx, ms, me) {
        s.fill(0, y, s.w, 1, ' ');
        if (v.me !== 0 || !me)
            return;
        const mf = v.mf === 1;
        const mine = !!this.text;
        const t = this.typist;
        const fin = me[4] ?? 0;
        const prog = mine ? progressOf(t, mf) : (me[1] ?? 0);
        const ok = mine ? correctOf(t, mf) : (me[2] ?? 0);
        const at = fin ? fin * 100 : t.done ? this.doneAt : ms;
        const wpm = at >= 2000 && ok > 0 ? String(Math.round(wpmOf(ok, at))) : '--';
        const acc = mine ? accuracyOf(t) : (me[3] ?? 100) / 100;
        let x = 1;
        x += s.text(x, y, pad(wpm, 3, 'right'), C.bwhite, -1, BOLD);
        x += s.text(x, y, ' wpm   ', C.gray);
        x += s.text(x, y, `${Math.round(acc * 100)}%`, acc >= 0.95 ? C.bgreen : acc >= 0.85 ? C.byellow : C.bred, -1, BOLD);
        x += s.text(x, y, ' accuracy   ', C.gray);
        const bw = Math.max(6, Math.min(20, s.w - x - 34));
        const frac = v.n ? Math.min(1, prog / v.n) : 0;
        const full = Math.round(frac * bw);
        x += s.text(x, y, '█'.repeat(full), ctx.color && ctx.me !== null ? seatColor(ctx.me) : -1);
        x += s.text(x, y, '░'.repeat(bw - full), C.gray);
        x += s.text(x, y, ` ${pad(`${Math.floor(frac * 100)}%`, 4, 'right')}`, C.bwhite);
        // where you stand right now: finishers first, then by distance
        const place = ctx.me === null ? 0 : (this.places(v, ctx).get(ctx.me) ?? 0);
        if (place && v.ph === 'race' && s.w - x >= 14)
            x += s.text(x + 3, y, `${ordinal(place)} of ${v.rc.length}`, place === 1 ? C.byellow : C.bwhite, -1, BOLD) + 3;
        const red = wrongOf(t, mf);
        if (mine && !t.done && red && v.ph === 'race') {
            const blink = Math.floor(ctx.now / 400) % 2 === 0;
            const msg = mf ? (red >= ERR_RUN ? ' BACKSPACE! ' : ` fix ${red} `) : ` ${red} mistake${red === 1 ? '' : 's'} +${red}s `;
            s.text(Math.min(x + 3, s.w - cells(msg)), y, msg, C.bwhite, mf && blink ? C.red : C.black, BOLD);
        }
    }
    // ---- results ----
    drawResult(s, v, ctx) {
        const W = s.w;
        const H = s.h;
        const res = v.res ?? [];
        const last = v.r >= v.R;
        s.text(0, 0, ` RACE ${v.r}/${v.R} RESULTS `, C.black, C.bred, BOLD);
        const ready = v.rd?.length ? ` · ${v.rd.length} ready` : '';
        const right = `${last ? 'final standings' : 'next race'} in ${v.t}s${ready}`;
        s.text(W - cells(right), 0, right, C.gray);
        // Everything below the header, centred: podium (if it fits), the table, the highlights.
        const tableH = res.length + 1;
        const awards = (v.aw ?? []).slice(0, Math.max(0, Math.min(2, H - 2 - tableH)));
        const awardsH = awards.length ? awards.length + 1 : 0;
        const room = H - 1 - tableH - awardsH;
        const podH = room >= 9 ? 7 : room >= 7 ? 5 : 0;
        const block = (podH ? podH + 1 : 0) + tableH + awardsH;
        let y = 1 + Math.max(0, (H - 1 - block) >> 1);
        if (podH) {
            this.podium(s.region(0, y, W, podH), res, ctx, podH);
            y += podH + 1;
        }
        // the table
        const cols = W >= 76 ? { place: 2, name: 7, wpm: 26, acc: 33, time: 41, pts: 51, tot: 58 } : { place: 0, name: 5, wpm: 22, acc: 28, time: 35, pts: 44, tot: 50 };
        const tw = cols.tot + 6;
        const ox = Math.max(1, (W - tw) >> 1);
        const head = (x, label, w, align = 'right') => s.text(ox + x, y, pad(label, w, align), C.gray);
        head(cols.place, '#', 4, 'left');
        head(cols.name, 'PLAYER', 14, 'left');
        head(cols.wpm, 'WPM', 4);
        head(cols.acc, 'ACC', 5);
        head(cols.time, 'TIME', 8);
        head(cols.pts, 'PTS', 4);
        head(cols.tot, 'TOTAL', 6);
        y++;
        const end = H - awardsH;
        for (const [slot = 0, place = 0, wpm = 0, acc = 0, ms = 0, pts = 0, , pen = 0, fin = 0] of res) {
            if (y >= end)
                break;
            const medal = place === 1 ? C.byellow : place === 2 ? C.bwhite : place === 3 ? C.yellow : C.gray;
            const mine = slot === ctx.me;
            if (mine)
                s.text(ox - 1, y, '▶', ctx.color ? seatColor(slot) : -1, -1, BOLD);
            s.text(ox + cols.place, y, pad(ordinal(place), 4), medal, -1, BOLD);
            s.text(ox + cols.name, y, ctx.color ? '██' : `${slot + 1}:`, seatColor(slot));
            s.text(ox + cols.name + 3, y, pad(fit(ctx.nick(slot), 14), 14), mine ? C.bwhite : -1, -1, mine ? BOLD | (ctx.color ? 0 : REVERSE) : 0);
            s.text(ox + cols.wpm, y, pad(String(wpm), 4, 'right'), C.bwhite, -1, BOLD);
            s.text(ox + cols.acc, y, pad(`${Math.round(acc / 10)}%`, 5, 'right'), acc >= 950 ? C.bgreen : acc >= 850 ? C.byellow : C.bred);
            const time = fin ? `${(ms / 1000).toFixed(1)}s` : 'DNF';
            s.text(ox + cols.time, y, pad(time, 8, 'right'), fin ? -1 : C.gray);
            if (pen)
                s.text(ox + cols.time + 8, y, `+${Math.round(pen / 1000)}`, C.bred);
            s.text(ox + cols.pts, y, pad(`+${pts}`, 4, 'right'), pts ? C.bgreen : C.gray, -1, BOLD);
            const total = v.sc.find((r) => r[0] === slot)?.[1] ?? 0;
            s.text(ox + cols.tot, y, pad(String(total), 6, 'right'), C.bwhite, -1, BOLD);
            if (v.rd?.includes(slot))
                s.text(ox + tw + 1, y, '√', C.bgreen, -1, BOLD);
            y++;
        }
        let ay = Math.min(y, end) + 1;
        for (const line of awards)
            s.center(ay++, fit(line, W - 2), C.bcyan, -1, BOLD);
    }
    /** First, second and third on blocks, names above in seat colours. */
    podium(s, res, ctx, h) {
        const bw = Math.min(14, Math.max(8, Math.floor((s.w - 8) / 3)));
        const cx = s.w >> 1;
        const tall = h - 1;
        const spots = [
            [1, cx - (bw >> 1), tall], // place, x, block height
            [2, cx - (bw >> 1) - bw - 1, Math.ceil(tall * 0.67)],
            [3, cx + (bw - (bw >> 1)) + 1, Math.ceil(tall * 0.45)],
        ];
        const base = h - 1;
        s.hline(Math.max(0, cx - (bw >> 1) - bw - 3), base, bw * 3 + 6, '▀', C.gray);
        for (const [place, x, bh] of spots) {
            const row = res.find((r) => r[1] === place);
            if (!row)
                continue;
            const slot = row[0] ?? 0;
            const metal = place === 1 ? C.byellow : place === 2 ? C.bwhite : C.yellow;
            const top = base - bh + 1;
            for (let y = top; y < base; y++)
                s.text(x, y, y === top ? '▄'.repeat(bw) : '█'.repeat(bw), metal);
            const label = String(place);
            if (bh >= 3)
                s.text(x + ((bw - 1) >> 1), top + 1, label, C.black, metal, BOLD);
            s.text(x + Math.max(0, (bw - Math.min(bw, cells(fit(ctx.nick(slot), bw)))) >> 1), top - 1, fit(ctx.nick(slot), bw), ctx.color ? seatColor(slot) : -1, -1, BOLD);
        }
    }
}
/** The key code a key types, or null for keys the race ignores. */
function codeOf(k) {
    if (k.name === 'backspace')
        return k.ctrl || k.meta ? KEY_WORD : KEY_BACK;
    if (k.ctrl && k.name === 'w')
        return KEY_WORD;
    if (k.ctrl || k.meta)
        return null;
    if (k.name === 'enter')
        return '\n';
    return k.ch && isKeyCode(k.ch) && k.ch !== KEY_BACK && k.ch !== KEY_WORD ? k.ch : null;
}
function clock(secs) {
    const s = Math.max(0, Math.floor(secs));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
export const sprintGame = {
    id: 'sprint',
    title: 'Type Sprint',
    tag: 'race your friends by typing',
    genre: 'real-time',
    min: MIN_PLAYERS,
    max: MAX_PLAYERS,
    bots: true,
    accent: C.bred,
    about: "Race your friends by typing: after a 3-2-1 countdown everyone types the same passage, and every correct key moves your car. Points go by finishing order: 10, 7, 5, 4, 3, 2, 1. Must fix: a wrong key stops you until you backspace it. Allowed: mistakes stay, +1s each.",
    controls: ['just type: every correct key moves your car', 'Backspace fixes · Ctrl+W deletes a word · Enter for a new line in code', 'T chat once you have finished · Enter between races · Esc leave'],
    art: [' ━━━━━━━━━━━━━━▄█▶········▞▚', ' ━━━━━━━━▄█▶··············▚▞', ' ━━━━━━━━━━━━━━━━━━━▄█▶···▞▚', ' ━━━━━━━━━━━▄█▶···········▚▞', '  the quick dev types fast▌ '],
    settings: [
        { key: 'races', label: 'Races', choices: [{ v: 3, label: '3 races' }, { v: 5, label: '5 races' }, { v: 1, label: '1 race' }] },
        { key: 'mistakes', label: 'Mistakes', choices: [{ v: 'fix', label: 'Must fix' }, { v: 'allow', label: 'Allowed (+1s)' }] },
        { key: 'text', label: 'Text', choices: [{ v: 'english', label: 'English' }, { v: 'code', label: 'Code' }, { v: 'desi', label: 'Desi' }, { v: 'adult', label: '18+ explicit' }] },
        { key: 'bots', label: 'Bots', choices: [{ v: 'easy', label: 'Easy ~30 wpm' }, { v: 'normal', label: 'Normal ~55 wpm' }, { v: 'hard', label: 'Hard ~85 wpm' }], def: 1 },
    ],
    create: (ctx) => new SprintGame(ctx),
    client: () => new SprintClient(),
};
