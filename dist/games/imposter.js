import { BOLD, C, cells, clean, fit, pad, seatColor, wrap } from './term/canvas.js';
import { bigText, bigWidth } from './term/font.js';
import { int, str } from './proto.js';
import { PACKS, guessed, names } from './imposter-words.js';
// IMPOSTER — everyone is dealt the same secret word except one player. Take
// turns giving a short clue, talk it over, then vote out whoever seems off.
// With "A similar word" the imposter gets a close cousin of the word (chai
// instead of coffee) and has no idea; with "No word" they know, see only the
// category, and a caught imposter can still steal the round by naming the
// word. Who the imposter is and every vote stay on the host until the reveal:
// a seat's view only ever carries that seat's own word.
const TICK = 100;
const SEC = 10;
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 10;
const DEAL_T = 5;
const FIRST_DEAL_T = 7;
const CLUE_T = 25;
const VOTE_T = 45;
const LAST_CALL_T = 10; // once everyone has voted
const GUESS_T = 20;
const STEP_T = [4, 3, 7]; // reveal: the vote, the imposter, the result
const VOID_T = 6;
const NOTE_T = 4;
const CLUE_MAX = 24;
const SAY_MAX = 80;
const SAY_GAP = 5; // ticks between two chat lines from one player
const PASS = '…';
const PTS_VOTE = 100;
const PTS_ESCAPE = 250;
const PTS_STEAL = 200;
// Row flags in the view.
const F_LEFT = 1;
const F_VOTED = 2;
const F_WAIT = 4; // seated mid-round: plays from the next round
const F_OUT = 8; // voted out (reveal)
const F_IMP = 16; // the imposter (reveal)
const PHASES = new Set(['deal', 'clue', 'vote', 'reveal', 'guess', 'over']);
function newSeat(p) {
    return { slot: p.slot, nick: String(p.nick).slice(0, 32), score: 0, gain: 0, out: false, playing: false, clues: [], vote: -1, turns: 0, imp: 0, escaped: 0, stole: 0, right: 0, cast: 0, ousted: 0, passes: 0, said: -SAY_GAP };
}
/** Peer text, flattened to one tidy line of at most `max` characters. */
function tidy(raw, max) {
    // eslint-disable-next-line no-control-regex
    const flat = raw.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim();
    return [...flat].slice(0, max).join('').trim();
}
class ImposterGame {
    ctx;
    tickMs = TICK;
    done = false;
    rng;
    rounds;
    clueRounds;
    blank; // No word mode
    pack;
    seats;
    used = new Set();
    phase = 'deal';
    phaseT = 0;
    phaseLen = 1;
    clock = 0;
    round = 0;
    cat = '';
    civ = []; // the civilians' word, every form
    impw = []; // the imposter's ([] in No word mode)
    imposter = -1;
    lastImp = -1;
    order = [];
    turn = 0;
    step = 0;
    outSlot = -1;
    tally = new Map();
    guess = '';
    stolen = false;
    voidWhy = '';
    settled = false; // this round has been scored
    log = [];
    notes = new Map();
    results = { caught: 0, escaped: 0, stolen: 0, void: 0 };
    constructor(ctx) {
        this.ctx = ctx;
        const st = ctx.settings;
        this.rng = ctx.rng;
        this.rounds = st.rounds === 3 || st.rounds === 7 ? st.rounds : 5;
        this.clueRounds = st.clues === 1 || st.clues === 3 ? st.clues : 2;
        this.blank = st.mode === 'blank';
        const key = typeof st.words === 'string' && Object.hasOwn(PACKS, st.words) ? st.words : 'everyday';
        this.pack = PACKS[key];
        this.seats = ctx.players.map(newSeat);
        if (key === 'adult')
            ctx.feed('18+ word pack this match');
        this.newRound();
    }
    // ---- seats ----
    seatOf(slot) {
        return this.seats.find((p) => p.slot === slot);
    }
    /** At the table: playing this round or waiting for the next. */
    here() {
        return this.seats.filter((p) => !p.out);
    }
    /** In this round and still here. */
    live() {
        return this.seats.filter((p) => p.playing && !p.out);
    }
    nick(slot) {
        return this.seatOf(slot)?.nick ?? '?';
    }
    formsOf(p) {
        if (!p.playing)
            return [];
        return p.slot === this.imposter ? this.impw : this.civ;
    }
    say(slot, text) {
        this.log.push({ slot, text });
        if (this.log.length > 40)
            this.log.splice(0, this.log.length - 40);
    }
    note(slot, text) {
        this.notes.set(slot, { text, until: this.clock + NOTE_T * SEC });
    }
    setPhase(ph, secs) {
        this.phase = ph;
        this.phaseT = Math.round(secs * SEC);
        this.phaseLen = secs;
    }
    // ---- rounds ----
    newRound() {
        if (this.round >= this.rounds || this.here().length < MIN_PLAYERS) {
            this.finish();
            return;
        }
        this.round++;
        for (const p of this.seats) {
            p.playing = !p.out;
            p.clues = p.playing ? new Array(this.clueRounds).fill('') : [];
            p.vote = -1;
            p.gain = 0;
        }
        let pool = this.pack.pairs.map((_, i) => i).filter((i) => !this.used.has(i));
        if (!pool.length) {
            this.used.clear();
            pool = this.pack.pairs.map((_, i) => i);
        }
        const k = this.rng.pick(pool);
        this.used.add(k);
        const pair = this.pack.pairs[k];
        const flip = this.rng.chance(0.5);
        this.cat = pair.cat;
        this.civ = flip ? pair.b : pair.a;
        this.impw = this.blank ? [] : flip ? pair.a : pair.b;
        const live = this.live();
        this.imposter = this.pickImposter(live);
        this.order = this.rng.shuffle(live.map((p) => p.slot));
        this.turn = 0;
        this.step = 0;
        this.outSlot = -1;
        this.tally = new Map();
        this.guess = '';
        this.stolen = false;
        this.voidWhy = '';
        this.settled = false;
        this.notes.clear();
        this.setPhase('deal', this.round === 1 ? FIRST_DEAL_T : DEAL_T);
        this.say(-1, `round ${this.round} of ${this.rounds} — ${this.nick(this.order[0])} gives the first clue`);
    }
    /** Whoever has been the imposter least, never the same player twice running. */
    pickImposter(live) {
        const least = Math.min(...live.map((p) => p.turns));
        let pool = live.filter((p) => p.turns === least);
        if (pool.length > 1)
            pool = pool.filter((p) => p.slot !== this.lastImp);
        const p = this.rng.pick(pool);
        p.turns++;
        this.lastImp = p.slot;
        return p.slot;
    }
    finish() {
        // Ended mid-round: say so, rather than show a result nobody played out.
        if (!this.settled && !this.voidWhy)
            this.voidWhy = 'not enough players left';
        this.phase = 'over';
        this.done = true;
    }
    // ---- clues ----
    current() {
        if (this.phase !== 'clue' || !this.order.length)
            return undefined;
        return this.seatOf(this.order[this.turn % this.order.length]);
    }
    startClues() {
        this.turn = -1;
        this.nextTurn();
    }
    nextTurn() {
        const n = this.order.length;
        for (;;) {
            this.turn++;
            if (this.turn >= n * this.clueRounds) {
                this.startVote();
                return;
            }
            const p = this.seatOf(this.order[this.turn % n]);
            if (p && !p.out)
                break;
        }
        this.setPhase('clue', CLUE_T);
    }
    giveClue(p, text) {
        p.clues[Math.floor(this.turn / this.order.length)] = text;
        if (text === PASS)
            p.passes++;
        this.nextTurn();
    }
    tryClue(p, raw) {
        const text = tidy(raw, 60);
        if (this.phase !== 'clue' || !text)
            return;
        if (this.current() !== p) {
            this.note(p.slot, 'too late — that turn is over');
            return;
        }
        if (!/[a-z0-9]/i.test(text))
            this.note(p.slot, 'a clue needs some letters');
        else if (cells(text) > CLUE_MAX)
            this.note(p.slot, `too long — a clue is ${CLUE_MAX} letters at most`);
        else if (text.split(' ').length > 3)
            this.note(p.slot, 'one to three words, please');
        else if (names(this.formsOf(p), text))
            this.note(p.slot, 'that gives your word away — try another clue');
        else {
            this.notes.delete(p.slot);
            this.giveClue(p, text);
        }
    }
    // ---- talk and votes ----
    /** Words are secret until the result is shown. */
    secret() {
        return !(this.phase === 'over' || (this.phase === 'reveal' && this.step === 2));
    }
    chat(p, raw) {
        if (this.phase === 'over')
            return;
        const text = tidy(raw, SAY_MAX);
        if (!text || this.clock - p.said < SAY_GAP)
            return;
        if (this.secret() && names(this.formsOf(p), text)) {
            this.note(p.slot, "keep your word secret — that line wasn't sent");
            return;
        }
        p.said = this.clock;
        this.say(p.slot, text);
    }
    startVote() {
        this.setPhase('vote', VOTE_T);
        this.say(-1, 'clues are in — talk it over and vote');
    }
    castVote(p, target) {
        if (this.phase !== 'vote' || !p.playing)
            return;
        if (typeof target !== 'number' || !Number.isInteger(target) || target === p.slot)
            return;
        const t = this.seatOf(target);
        if (!t || t.out || !t.playing)
            return;
        p.vote = target;
        this.lastCall();
    }
    /** Everyone has voted: a short last call instead of waiting out the clock. */
    lastCall() {
        if (this.phase !== 'vote')
            return;
        const live = this.live();
        if (live.length && live.every((q) => q.vote >= 0) && this.phaseT > LAST_CALL_T * SEC) {
            this.phaseT = LAST_CALL_T * SEC;
            this.say(-1, `everyone has voted — ${LAST_CALL_T}s to change your mind`);
        }
    }
    count() {
        const counts = new Map();
        for (const p of this.live()) {
            const t = this.seatOf(p.vote);
            if (t && t.playing && !t.out)
                counts.set(t.slot, (counts.get(t.slot) ?? 0) + 1);
        }
        let best = 0;
        let top = [];
        for (const [slot, n] of counts) {
            if (n > best) {
                best = n;
                top = [slot];
            }
            else if (n === best)
                top.push(slot);
        }
        this.tally = counts;
        this.outSlot = top.length === 1 ? top[0] : -1;
        this.step = 0;
        this.setPhase('reveal', STEP_T[0]);
        this.say(-1, this.outSlot >= 0 ? `the table voted out ${this.nick(this.outSlot)}` : best ? 'a tie — nobody is voted out' : 'nobody voted');
    }
    // ---- the reveal ----
    nextStep() {
        if (this.step === 0) {
            this.step = 1;
            this.setPhase('reveal', STEP_T[1]);
            return;
        }
        if (this.step === 1) {
            const imp = this.seatOf(this.imposter);
            if (this.blank && this.outSlot === this.imposter && imp && !imp.out) {
                this.setPhase('guess', GUESS_T);
                this.say(-1, `${imp.nick} gets one guess at the word to steal the round`);
            }
            else
                this.settle();
            return;
        }
        this.newRound();
    }
    takeGuess(p, raw) {
        if (this.phase !== 'guess' || p.slot !== this.imposter)
            return;
        const text = tidy(raw, 40);
        if (!text)
            return;
        this.guess = text;
        this.stolen = guessed(this.civ, text);
        this.settle();
    }
    award(p, pts) {
        p.score += pts;
        p.gain += pts;
    }
    /** Score the round and show the result. */
    settle() {
        const imp = this.seatOf(this.imposter);
        const caught = this.outSlot === this.imposter;
        const stolen = caught && this.blank && this.stolen;
        for (const p of this.live()) {
            if (p.slot === this.imposter || p.vote < 0)
                continue;
            p.cast++;
            if (p.vote === this.imposter) {
                p.right++;
                if (!stolen)
                    this.award(p, PTS_VOTE);
            }
        }
        if (imp) {
            imp.imp++;
            if (!caught) {
                imp.escaped++;
                this.award(imp, PTS_ESCAPE);
            }
            else if (stolen) {
                imp.stole++;
                this.award(imp, PTS_STEAL);
            }
        }
        const out = this.seatOf(this.outSlot);
        if (out && !caught)
            out.ousted++;
        const who = imp?.nick ?? '?';
        let line;
        if (stolen) {
            this.results.stolen++;
            line = `${who} was the imposter, got caught, and stole the round by naming "${this.civ[0]}"`;
        }
        else if (caught) {
            this.results.caught++;
            line = `${who} was the imposter — caught!${this.guess ? ` (guessed "${this.guess}")` : ''}`;
        }
        else {
            this.results.escaped++;
            line = `${who} was the imposter and got away`;
        }
        this.say(-1, line);
        this.ctx.feed(`round ${this.round}: ${line}`, imp?.slot);
        this.settled = true;
        this.step = 2;
        this.setPhase('reveal', STEP_T[2]);
    }
    /** The round can't be finished fairly: show what it was, score nothing. */
    callOff(why) {
        this.voidWhy = why;
        this.results.void++;
        this.step = 2;
        this.setPhase('reveal', VOID_T);
        this.say(-1, `${why} — no points this round`);
    }
    // ---- players coming and going ----
    addPlayer(p) {
        if (this.done || !Number.isInteger(p.slot) || p.slot < 0 || this.seats.some((x) => x.slot === p.slot))
            return false;
        const here = this.here();
        if (here.length >= MAX_PLAYERS)
            return false;
        const s = newSeat(p);
        // Join the imposter rotation level with everyone else.
        s.turns = here.length ? Math.min(...here.map((x) => x.turns)) : 0;
        this.seats.push(s);
        this.say(-1, `${s.nick} joined — dealt in next round`);
        return true;
    }
    drop(slot) {
        const p = this.seatOf(slot);
        if (!p || p.out)
            return;
        p.out = true;
        this.notes.delete(slot);
        if (this.done)
            return;
        this.say(-1, `${p.nick} left`);
        if (this.here().length < MIN_PLAYERS) {
            this.finish();
            return;
        }
        if (!p.playing)
            return;
        const early = this.phase === 'deal' || this.phase === 'clue' || this.phase === 'vote';
        if (early && slot === this.imposter) {
            this.callOff(`the imposter (${p.nick}) left`);
            return;
        }
        if (early && this.live().length < MIN_PLAYERS) {
            this.callOff('too few players left in this round');
            return;
        }
        for (const q of this.live()) {
            if (q.vote !== slot)
                continue;
            q.vote = -1;
            this.note(q.slot, `${p.nick} left — vote for someone else`);
        }
        if (this.phase === 'clue' && this.order[this.turn % this.order.length] === slot)
            this.nextTurn();
        else if (this.phase === 'guess' && slot === this.imposter)
            this.settle(); // walked off instead of guessing
        else
            this.lastCall();
    }
    // ---- simulation ----
    tick() {
        if (this.done)
            return;
        this.clock++;
        if (--this.phaseT > 0)
            return;
        switch (this.phase) {
            case 'deal':
                this.startClues();
                break;
            case 'clue': {
                const p = this.current();
                if (p)
                    this.giveClue(p, PASS);
                else
                    this.nextTurn();
                break;
            }
            case 'vote':
                this.count();
                break;
            case 'reveal':
                this.nextStep();
                break;
            case 'guess':
                this.settle();
                break;
            default:
                break;
        }
    }
    input(slot, data) {
        const p = this.seatOf(slot);
        const o = data;
        if (!p || p.out || this.done || !o || typeof o !== 'object' || Array.isArray(o))
            return;
        switch (o.a) {
            case 'say':
                if (typeof o.t === 'string')
                    this.chat(p, o.t);
                break;
            case 'clue':
                if (typeof o.t === 'string')
                    this.tryClue(p, o.t);
                break;
            case 'vote':
                this.castVote(p, o.s);
                break;
            case 'guess':
                if (typeof o.t === 'string')
                    this.takeGuess(p, o.t);
                break;
            default:
                break;
        }
    }
    // ---- views ----
    view(slot) {
        const me = slot === null ? undefined : this.seatOf(slot);
        const playing = !!me && me.playing && !me.out;
        const isImp = playing && me.slot === this.imposter;
        const knows = isImp && this.blank;
        const shown = this.phase === 'reveal' || this.phase === 'guess' || this.phase === 'over';
        const who = shown && (this.step >= 1 || this.phase !== 'reveal' || !!this.voidWhy);
        const words = !this.secret();
        const n = this.order.length;
        const rows = [];
        const listed = [...this.order.map((s) => this.seatOf(s)), ...this.seats.filter((p) => !p.out && !this.order.includes(p.slot))];
        for (const p of listed) {
            let f = 0;
            if (p.out)
                f |= F_LEFT;
            if (!p.playing && !p.out)
                f |= F_WAIT;
            if (this.phase === 'vote' && p.vote >= 0 && p.playing)
                f |= F_VOTED;
            if (shown && p.slot === this.outSlot)
                f |= F_OUT;
            if (who && p.slot === this.imposter)
                f |= F_IMP;
            const row = { s: p.slot, sc: p.score, f, c: p.playing ? [...p.clues] : [] };
            if (shown && p.playing && !this.voidWhy) {
                // the ballot, once it has been counted
                row.v = p.vote;
                row.n = this.tally.get(p.slot) ?? 0;
            }
            if (words && p.gain)
                row.g = p.gain;
            if (p.out)
                row.nk = p.nick;
            rows.push(row);
        }
        const note = slot === null ? undefined : this.notes.get(slot);
        const view = {
            ph: this.phase,
            t: this.phase === 'over' ? 0 : Math.max(0, Math.ceil(this.phaseT / SEC)),
            T: this.phaseLen,
            r: this.round,
            R: this.rounds,
            cr: this.phase === 'clue' && n ? Math.floor(this.turn / n) + 1 : 0,
            CR: this.clueRounds,
            cur: this.current()?.slot ?? -1,
            w: playing ? (isImp ? (this.impw[0] ?? '') : (this.civ[0] ?? '')) : '',
            ro: !me || me.out ? 3 : !playing ? 2 : knows ? 1 : 0,
            m: this.blank ? 1 : 0,
            pk: this.pack.label,
            ps: rows,
            log: this.log.slice(-12).map((e) => [e.slot, e.text]),
        };
        if (knows || words)
            view.cat = this.cat;
        if (note && note.until > this.clock)
            view.nt = note.text;
        if (this.phase === 'vote' && playing && me.vote >= 0)
            view.mv = me.vote;
        if (shown) {
            view.rv = {
                st: this.phase === 'over' ? 2 : this.phase === 'guess' ? 1 : this.step,
                out: this.outSlot,
                imp: who ? this.imposter : -1,
                cw: words ? (this.civ[0] ?? '') : '',
                iw: words ? (this.impw[0] ?? '') : '',
                gs: words ? this.guess : '',
                ok: words && this.stolen ? 1 : 0,
                vd: this.voidWhy,
            };
        }
        return view;
    }
    standings() {
        return [...this.seats]
            .sort((a, b) => Number(a.out) - Number(b.out) || b.score - a.score || b.escaped + b.stole - (a.escaped + a.stole) || b.right - a.right)
            .map((p) => ({
            slot: p.slot,
            nick: p.nick,
            score: p.score,
            detail: `${p.right} right vote${p.right === 1 ? '' : 's'} · imposter ${p.imp ? `${p.escaped + p.stole}/${p.imp} won` : 'never'}${p.out ? ' · left' : ''}`,
        }));
    }
    summary() {
        const r = this.results;
        const played = r.caught + r.escaped + r.stolen;
        const lines = [`${played} round${played === 1 ? '' : 's'} · imposters caught ${r.caught} · got away ${r.escaped}${this.blank ? ` · stole it back ${r.stolen}` : ''}${r.void ? ` · ${r.void} called off` : ''}`];
        const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
        const best = [...this.seats].sort((a, b) => b.escaped + b.stole - (a.escaped + a.stole) || a.imp - b.imp)[0];
        if (best && best.escaped + best.stole > 0)
            lines.push(`best imposter: ${best.nick} (won ${best.escaped + best.stole} of ${best.imp} as the imposter)`);
        const sharp = [...this.seats].sort((a, b) => b.right - a.right || a.cast - b.cast)[0];
        if (sharp && sharp.right > 0)
            lines.push(`sharpest detective: ${sharp.nick} (${sharp.right} of ${sharp.cast} votes on the imposter)`);
        const sus = [...this.seats].sort((a, b) => b.ousted - a.ousted)[0];
        if (sus && sus.ousted > 0)
            lines.push(`most suspicious civilian: ${sus.nick} (voted out ${times(sus.ousted)}, innocent every time)`);
        const quiet = [...this.seats].sort((a, b) => b.passes - a.passes)[0];
        if (quiet && quiet.passes > 1)
            lines.push(`lost for words: ${quiet.nick} (passed ${times(quiet.passes)})`);
        return lines;
    }
}
// ---- client ----
/** A frame from the host, checked field by field; every string comes out clean()ed. */
function readView(f) {
    const o = f;
    if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.ph !== 'string' || !PHASES.has(o.ph) || !Array.isArray(o.ps))
        return null;
    const txt = (x, max) => clean(str(x, max), max);
    const ps = [];
    for (const x of o.ps.slice(0, 16)) {
        const r = x;
        if (!r || typeof r !== 'object')
            continue;
        const row = { s: int(r.s, 0, 63, 0), sc: int(r.sc, -999999, 999999, 0), f: int(r.f, 0, 255, 0), c: Array.isArray(r.c) ? r.c.slice(0, 3).map((c) => txt(c, 40)) : [] };
        if (r.g !== undefined)
            row.g = int(r.g, -9999, 9999, 0);
        if (r.v !== undefined)
            row.v = int(r.v, -1, 63, -1);
        if (r.n !== undefined)
            row.n = int(r.n, 0, 99, 0);
        if (typeof r.nk === 'string')
            row.nk = txt(r.nk, 32);
        if (!ps.some((p) => p.s === row.s))
            ps.push(row); // one row per seat
    }
    const log = [];
    if (Array.isArray(o.log))
        for (const e of o.log.slice(-20))
            if (Array.isArray(e))
                log.push([int(e[0], -1, 63, -1), txt(e[1], 120)]);
    const rr = o.rv;
    const view = {
        ph: o.ph,
        t: int(o.t, 0, 999, 0),
        T: int(o.T, 1, 999, 1),
        r: int(o.r, 0, 99, 0),
        R: int(o.R, 1, 99, 1),
        cr: int(o.cr, 0, 3, 0),
        CR: int(o.CR, 1, 3, 1),
        cur: int(o.cur, -1, 63, -1),
        w: txt(o.w, 40),
        ro: int(o.ro, 0, 3, 3),
        m: o.m === 1 ? 1 : 0,
        pk: txt(o.pk, 16),
        ps,
        log,
    };
    if (typeof o.cat === 'string')
        view.cat = txt(o.cat, 40);
    if (typeof o.nt === 'string')
        view.nt = txt(o.nt, 80);
    if (o.mv !== undefined)
        view.mv = int(o.mv, -1, 63, -1);
    if (rr && typeof rr === 'object' && !Array.isArray(rr))
        view.rv = { st: int(rr.st, 0, 2, 0), out: int(rr.out, -1, 63, -1), imp: int(rr.imp, -1, 63, -1), cw: txt(rr.cw, 40), iw: txt(rr.iw, 40), gs: txt(rr.gs, 40), ok: rr.ok === 1 ? 1 : 0, vd: txt(rr.vd, 80) };
    return view;
}
const NO_REVEAL = { st: 0, out: -1, imp: -1, cw: '', iw: '', gs: '', ok: 0, vd: '' };
/** The headline as the big font can draw it ('' when it can't). */
function bigForm(s) {
    const up = s.toUpperCase().replace(/['’.,?]/g, '').replace(/\s+/g, ' ').trim();
    return /^[A-Z0-9 !:-]+$/.test(up) ? up : '';
}
class ImposterClient {
    cursor = -1; // seat under the vote cursor
    ballot = -1; // the round that cursor belongs to
    measure(frame, aw, ah) {
        if (!readView(frame))
            return null;
        const need = this.need(frame);
        if (aw < need.w || ah < need.h)
            return null;
        return { w: Math.min(aw, 112), h: Math.min(ah, 40) };
    }
    need(frame) {
        const v = readView(frame);
        return { w: 60, h: Math.max(14, 6 + (v ? v.ps.length : MAX_PLAYERS)) };
    }
    // ---- who is who ----
    name(v, ctx, slot) {
        const row = v.ps.find((r) => r.s === slot);
        return clean(row?.nk ?? ctx.nick(slot), 32);
    }
    mine(v, ctx) {
        return ctx.me === null ? undefined : v.ps.find((r) => r.s === ctx.me);
    }
    canVote(v, ctx) {
        const me = this.mine(v, ctx);
        return v.ph === 'vote' && !!me && !(me.f & (F_LEFT | F_WAIT));
    }
    /** Seats I may vote for, top to bottom. */
    suspects(v, ctx) {
        return v.ps.filter((r) => r.s !== ctx.me && !(r.f & (F_LEFT | F_WAIT))).map((r) => r.s);
    }
    /** Keep the cursor on someone votable; a new round starts it afresh. */
    syncCursor(v, ctx) {
        const opts = this.suspects(v, ctx);
        if (this.ballot !== v.r) {
            this.ballot = v.r;
            this.cursor = -1;
        }
        if (!opts.includes(this.cursor))
            this.cursor = v.mv !== undefined && opts.includes(v.mv) ? v.mv : opts[0] ?? -1;
        return opts;
    }
    // ---- input ----
    prompt(frame, ctx) {
        const v = readView(frame);
        const me = v && this.mine(v, ctx);
        if (!v || !me || me.f & F_LEFT || v.ph === 'over')
            return null;
        if (v.ph === 'clue' && v.cur === ctx.me)
            return 'clue';
        if (v.ph === 'guess' && v.rv?.imp === ctx.me)
            return 'guess the word';
        return 'say';
    }
    promptMax(frame, ctx) {
        const label = this.prompt(frame, ctx);
        return label === 'clue' ? CLUE_MAX : label === 'guess the word' ? 40 : SAY_MAX;
    }
    submit(text, frame, ctx) {
        const t = text.slice(0, SAY_MAX);
        const label = this.prompt(frame, ctx);
        if (label === 'clue')
            return { a: 'clue', t };
        if (label === 'guess the word')
            return { a: 'guess', t };
        return label ? { a: 'say', t } : undefined;
    }
    key(k, frame, ctx) {
        const v = readView(frame);
        if (!v || k.ctrl || k.meta || !this.canVote(v, ctx))
            return undefined;
        const opts = this.syncCursor(v, ctx);
        if (!opts.length)
            return undefined;
        const i = Math.max(0, opts.indexOf(this.cursor));
        if (k.name === 'up') {
            this.cursor = opts[(i - 1 + opts.length) % opts.length];
            return null;
        }
        if (k.name === 'down') {
            this.cursor = opts[(i + 1) % opts.length];
            return null;
        }
        // Enter (with an empty input box) or → locks a vote.
        if (k.name === 'enter' || k.name === 'right')
            return { a: 'vote', s: this.cursor };
        return undefined;
    }
    // ---- text ----
    help(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return '';
        const me = this.mine(v, ctx);
        const rv = v.rv ?? NO_REVEAL;
        if (!me)
            return v.ph === 'over' ? 'match over' : 'watching — you can play from the next match';
        if (me.f & F_WAIT)
            return "you're dealt in next round · type to chat";
        switch (v.ph) {
            case 'deal':
                return v.ro === 1 ? `no word for you — just the category · clues start in ${v.t}s` : `memorise your word · clues start in ${v.t}s · type to chat`;
            case 'clue':
                if (v.cur === ctx.me)
                    return `YOUR TURN · type one clue (1-3 words, ${CLUE_MAX} letters, not your word) · Enter`;
                return `${this.name(v, ctx, v.cur)} is giving a clue · type to chat`;
            case 'vote':
                return '↑↓ choose a suspect · Enter or → lock your vote (change any time) · type to talk';
            case 'guess':
                return rv.imp === ctx.me ? "one guess: type the civilians' word and press Enter" : `${this.name(v, ctx, rv.imp)} is guessing the word — don't say it!`;
            case 'reveal':
                if (rv.st < 2)
                    return 'and the imposter was…';
                return v.r >= v.R ? `last round — final scores in ${v.t}s` : `next round in ${v.t}s · type to chat`;
            default:
                return 'match over';
        }
    }
    status(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return '';
        const what = v.ph === 'deal' ? 'dealing' : v.ph === 'clue' ? (v.cur === ctx.me ? 'your clue' : `clues ${v.cr}/${v.CR}`) : v.ph === 'vote' ? 'vote' : v.ph === 'guess' ? 'last chance' : v.ph === 'over' ? 'over' : 'reveal';
        return `round ${v.r}/${v.R} · ${what}${v.ph === 'over' ? '' : ` · ${v.t}s`}${v.pk === PACKS.adult.label ? ' · 18+' : ''}`;
    }
    scoreboard(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return [];
        const lines = [];
        for (const r of [...v.ps].sort((a, b) => b.sc - a.sc)) {
            // 24 cells beside the color swatch: name, score, this round's points, a tag
            const tag = r.f & F_LEFT ? ' left' : r.f & F_WAIT ? ' next' : r.f & F_IMP ? ' imp' : '';
            lines.push({
                slot: r.s,
                text: `${pad(fit(this.name(v, ctx, r.s), 9), 9)}${pad(String(r.sc), 6, 'right')}${r.g ? ` +${r.g}` : ''}${tag}`,
                fg: r.s === ctx.me ? C.bwhite : r.f & (F_LEFT | F_WAIT) ? C.gray : -1,
                at: r.s === ctx.me ? BOLD : 0,
            });
        }
        // Kept within the side panel's 27 cells.
        lines.push({ text: '' });
        lines.push({ text: `words: ${v.pk}`, fg: C.gray });
        lines.push({ text: `imposter gets: ${v.m ? 'no word' : 'similar word'}`, fg: C.gray });
        lines.push({ text: `+${PTS_VOTE} each vote on imposter`, fg: C.gray });
        lines.push({ text: `+${PTS_ESCAPE} imposter gets away`, fg: C.gray });
        if (v.m)
            lines.push({ text: `+${PTS_STEAL} caught one names it`, fg: C.gray });
        return lines;
    }
    // ---- drawing ----
    draw(s, frame, ctx) {
        const v = readView(frame);
        if (!v)
            return;
        if (this.canVote(v, ctx))
            this.syncCursor(v, ctx);
        const blink = Math.floor(ctx.now / 400) % 2 === 0;
        const W = s.w;
        const H = s.h;
        this.header(s, v, ctx, blink);
        const card = this.card(v, ctx);
        const tableH = v.ps.length + 1;
        // With the input box up, the chat screen's footer is taken, so the board
        // keeps its own help line; otherwise the screen's footer shows help().
        const boxed = this.prompt(frame, ctx) !== null;
        const rest = H - 2; // between the header and the help line
        const big = bigForm(card.big);
        let cardH = 3;
        if (big && bigWidth(big, 'big') <= W - 4 && rest - 7 - tableH >= 5)
            cardH = 7;
        else if (big && bigWidth(big, 'half') <= W - 4 && rest - 5 - tableH >= 3)
            cardH = 5;
        const spare = rest - cardH - tableH;
        const gapTop = spare >= 7 ? 1 : 0;
        const gapMid = spare >= 6 ? 1 : 0;
        let y = 1 + gapTop;
        this.drawCard(s, y, cardH, card, big, blink);
        y += cardH + gapMid;
        this.table(s, y, v, ctx, blink);
        y += tableH;
        const end = boxed ? H - 1 : H;
        if (end - y >= 2)
            this.talk(s, y, end - y, v, ctx);
        if (boxed)
            this.footer(s, H - 1, v, ctx, blink);
    }
    header(s, v, ctx, blink) {
        const rv = v.rv ?? NO_REVEAL;
        const myTurn = v.ph === 'clue' && v.cur === ctx.me;
        const pills = {
            deal: [' YOUR WORD ', C.bcyan],
            clue: [myTurn ? ' YOUR TURN ' : ` CLUES ${v.cr}/${v.CR} `, C.byellow],
            vote: [' VOTE ', C.bmagenta],
            reveal: [rv.vd ? ' CALLED OFF ' : rv.st === 2 ? ' RESULT ' : ' REVEAL ', rv.vd ? C.white : C.bwhite],
            guess: [' LAST CHANCE ', C.bred],
            over: [' MATCH OVER ', C.bblue],
        };
        const [label, col] = pills[v.ph];
        let x = s.text(0, 0, label, C.black, myTurn && !blink ? C.yellow : col, BOLD);
        x += s.text(x, 0, ` round ${v.r} of ${v.R} `, C.bwhite, -1, BOLD);
        // the clock, right-aligned: a draining bar and the seconds
        let bx = s.w;
        if (v.ph !== 'over') {
            const secs = `${v.t}s`;
            const bw = Math.max(5, Math.min(20, Math.floor(s.w / 6)));
            const full = Math.max(0, Math.min(bw, Math.round((bw * v.t) / v.T)));
            const tc = v.t * 4 <= v.T ? C.bred : v.t * 2 <= v.T ? C.byellow : C.bgreen;
            bx = s.w - bw - cells(secs) - 1;
            s.text(bx, 0, '█'.repeat(full), tc);
            s.text(bx + full, 0, '░'.repeat(bw - full), C.gray);
            const urgent = v.t <= 5 && (myTurn || v.ph === 'vote' || (v.ph === 'guess' && rv.imp === ctx.me));
            s.text(s.w - cells(secs), 0, secs, urgent && blink ? C.bred : C.bwhite, -1, BOLD);
        }
        // what is going on, in the middle
        const room = bx - x - 2;
        if (room < 6)
            return;
        let what = '';
        let fg = C.gray;
        if (v.ph === 'deal')
            what = v.ro === 1 ? 'you are the imposter — blend in' : 'remember your word';
        else if (v.ph === 'clue') {
            if (myTurn) {
                what = 'give a clue for your word!';
                fg = C.byellow;
            }
            else {
                // next in clue order, wrapping round to the top for the next clue round
                const live = v.ps.filter((r) => !(r.f & (F_LEFT | F_WAIT)));
                const at = live.findIndex((r) => r.s === v.cur);
                const next = at >= 0 && at + 1 < live.length ? live[at + 1] : v.cr < v.CR ? live[0] : undefined;
                what = `▶ ${this.name(v, ctx, v.cur)}'s turn${next && next.s !== v.cur ? ` · next ${this.name(v, ctx, next.s)}` : ''}`;
                fg = seatColor(v.cur);
            }
        }
        else if (v.ph === 'vote') {
            const voters = v.ps.filter((r) => !(r.f & (F_LEFT | F_WAIT)));
            what = `${voters.filter((r) => r.f & F_VOTED).length} of ${voters.length} have voted`;
        }
        else if (v.ph === 'guess')
            what = `${this.name(v, ctx, rv.imp)} is guessing the word`;
        else if (v.ph === 'reveal')
            what = rv.vd ? 'round called off' : rv.st === 0 ? 'the votes are in' : rv.st === 1 ? 'who was it?' : rv.iw ? `the words were ${rv.cw} and ${rv.iw}` : `the word was ${rv.cw}`;
        else
            what = 'final scores next';
        s.text(x + 1, 0, fit(what, room), fg, -1, BOLD);
    }
    /** The big box: your word while playing, the drama at the reveal. */
    card(v, ctx) {
        if (v.ph === 'reveal' || v.ph === 'guess' || v.ph === 'over')
            return this.revealCard(v, ctx);
        if (v.ro === 3)
            return { title: 'WATCHING', color: C.gray, big: 'IMPOSTER', bigFg: C.gray, sub: 'spectating — you can play from the next match', subFg: C.gray };
        if (v.ro === 2)
            return { title: 'SITTING THIS ONE OUT', color: C.gray, big: 'NEXT ROUND', bigFg: C.gray, sub: "you're dealt in when the next round starts", subFg: C.gray };
        if (v.ro === 1)
            return { title: 'YOU ARE THE IMPOSTER', color: C.bred, big: clean(v.cat ?? '?', 30), bigFg: C.bred, sub: 'no word for you — only its category · blend in', subFg: C.byellow };
        const myTurn = v.ph === 'clue' && v.cur === ctx.me;
        return {
            title: myTurn ? 'YOUR TURN — YOUR WORD IS' : 'YOUR WORD',
            color: myTurn ? C.byellow : C.bcyan,
            big: clean(v.w, 30) || '?',
            bigFg: C.bwhite,
            sub: v.m ? "one player has no word — don't hand it to them" : 'one player has a different word… it could be you',
            subFg: myTurn ? C.byellow : C.gray,
        };
    }
    revealCard(v, ctx) {
        const rv = v.rv ?? NO_REVEAL;
        const nick = (slot) => this.name(v, ctx, slot);
        const votes = (slot) => v.ps.find((r) => r.s === slot)?.n ?? 0;
        const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
        if (v.ph === 'guess') {
            const mine = ctx.me !== null && rv.imp === ctx.me;
            return mine
                ? { title: 'CAUGHT — LAST CHANCE', color: C.bred, big: 'NAME THE WORD', bigFg: C.bred, sub: `one guess steals the round · the category is ${clean(v.cat ?? '?', 24)}`, subFg: C.byellow }
                : { title: 'LAST CHANCE', color: C.bred, big: `${nick(rv.imp)} guesses`, bigFg: C.bred, sub: `${nick(rv.imp)} has one guess at your word — don't give it away`, subFg: C.byellow };
        }
        const words = rv.iw ? `${rv.cw} vs ${rv.iw}` : rv.cw;
        if (rv.vd)
            return { title: v.ph === 'over' ? 'MATCH OVER · LAST ROUND CALLED OFF' : 'ROUND CALLED OFF', color: C.gray, big: words || 'NO POINTS', bigFg: C.bwhite, sub: `${rv.vd} · no points this round`, subFg: C.gray };
        if (rv.st === 0) {
            if (rv.out >= 0)
                return { title: 'THE VOTES ARE IN', color: C.bwhite, big: nick(rv.out), bigFg: seatColor(rv.out), sub: `voted out with ${plural(votes(rv.out), 'vote')}`, subFg: C.bwhite };
            const any = v.ps.some((r) => (r.n ?? 0) > 0);
            return { title: 'THE VOTES ARE IN', color: C.bwhite, big: any ? 'tie vote' : 'no votes', bigFg: C.byellow, sub: 'nobody is voted out', subFg: C.bwhite };
        }
        const caught = rv.out >= 0 && rv.out === rv.imp;
        if (rv.st === 1) {
            if (caught)
                return { title: `${nick(rv.out)} was…`, color: C.bred, big: 'the imposter!', bigFg: C.bred, sub: 'caught red-handed', subFg: C.bgreen, flash: true };
            if (rv.out >= 0)
                return { title: `${nick(rv.out)} was…`, color: C.bgreen, big: 'innocent', bigFg: C.bgreen, sub: `the real imposter was ${nick(rv.imp)}`, subFg: C.bred };
            return { title: 'THE IMPOSTER WAS…', color: C.bred, big: nick(rv.imp), bigFg: C.bred, sub: 'and nobody caught them', subFg: C.bred, flash: true };
        }
        const imp = nick(rv.imp);
        let sub;
        if (caught && rv.ok)
            sub = `${imp} named the word — round stolen! +${PTS_STEAL}`;
        else if (caught && rv.gs)
            sub = `${imp} guessed "${clean(rv.gs, 24)}" — wrong! +${PTS_VOTE} per vote on them`;
        else if (caught)
            sub = `caught! +${PTS_VOTE} for every vote on ${imp}`;
        else
            sub = `${imp} got away · +${PTS_ESCAPE}`;
        return {
            title: `${v.ph === 'over' ? 'MATCH OVER' : `ROUND ${v.r}`} · THE WORD WAS ${rv.cw} · ${imp} HAD ${rv.iw || 'NO WORD'}`,
            color: caught && !rv.ok ? C.bgreen : C.bred,
            big: words || '?',
            bigFg: C.bwhite,
            sub,
            subFg: caught && !rv.ok ? C.bgreen : C.bred,
        };
    }
    drawCard(s, y, h, c, big, blink) {
        const w = s.w;
        s.box(0, y, w, h, c.color, -1, h >= 5 ? 'double' : 'single', c.title.toUpperCase(), c.color);
        const flash = !!c.flash && blink && h >= 5;
        if (h >= 7 && big && bigWidth(big, 'big') <= w - 4)
            bigText(s, (w - bigWidth(big, 'big')) >> 1, y + 1, big, flash ? C.red : c.bigFg, 'big');
        else if (h >= 5 && big && bigWidth(big, 'half') <= w - 4)
            bigText(s, (w - bigWidth(big, 'half')) >> 1, y + 1, big, flash ? C.red : c.bigFg, 'half');
        else
            s.center(y + 1, fit(c.big.toUpperCase(), w - 4), c.bigFg, -1, BOLD, 1, w - 2);
        if (c.sub && w > 8) {
            const t = ` ${fit(c.sub, w - 6)} `;
            s.text((w - cells(t)) >> 1, y + h - 1, t, c.subFg, -1, BOLD);
        }
    }
    /** Everyone, in clue order: seat colors, scores, clues, the turn and the ballot. */
    table(s, y0, v, ctx, blink) {
        const W = s.w;
        const rv = v.rv ?? NO_REVEAL;
        const revealed = v.ph === 'reveal' || v.ph === 'guess' || v.ph === 'over';
        const shown = revealed && v.ps.some((r) => r.v !== undefined); // a counted ballot
        const voting = this.canVote(v, ctx);
        const widest = Math.max(0, ...v.ps.map((r) => cells(this.name(v, ctx, r.s)) + (r.s === ctx.me ? 6 : 0)));
        const nameW = Math.max(6, Math.min(16, widest));
        const gains = v.ps.some((r) => r.g);
        const scoreW = gains ? 10 : 5;
        const statW = shown ? 18 : v.ph === 'vote' ? 6 : 0;
        // The newest clue is lit up while the clues go round.
        let fresh = '';
        if (v.ph === 'clue') {
            const order = v.ps.filter((r) => !(r.f & F_WAIT));
            const at = order.findIndex((r) => r.s === v.cur);
            for (let t = (v.cr - 1) * order.length + at - 1; at >= 0 && t >= 0; t--) {
                const r = order[t % order.length];
                const c = r.c[Math.floor(t / order.length)] ?? '';
                if (!c)
                    continue;
                if (c !== PASS)
                    fresh = `${r.s}:${Math.floor(t / order.length)}`;
                break;
            }
        }
        const xs = 2 + nameW + 1;
        const xt = xs + scoreW + 1;
        const xc = xt + statW;
        const cw = Math.max(4, Math.floor((W - xc) / v.CR));
        s.text(2, y0, 'PLAYER', C.gray);
        s.text(xs, y0, pad('PTS', 5, 'right'), C.gray);
        if (v.ph === 'vote')
            s.text(xt, y0, 'VOTED', C.gray);
        if (shown)
            s.text(xt, y0, 'VOTES  VOTED FOR', C.gray);
        for (let k = 0; k < v.CR; k++) {
            const on = v.ph === 'clue' && k + 1 === v.cr;
            s.text(xc + k * cw, y0, fit(`CLUE ${k + 1}`, cw - 1), on ? C.byellow : C.gray, -1, on ? BOLD : 0);
        }
        v.ps.forEach((r, i) => {
            const y = y0 + 1 + i;
            if (y >= s.h - 1)
                return;
            const left = !!(r.f & F_LEFT);
            const wait = !!(r.f & F_WAIT);
            const me = r.s === ctx.me;
            const imp = revealed && !!(r.f & F_IMP);
            // marker: whose turn, the vote cursor, my vote, who got voted out
            if (v.ph === 'clue' && r.s === v.cur)
                s.text(0, y, '▶', C.byellow, -1, BOLD);
            else if (voting && r.s === this.cursor)
                s.text(0, y, '▸', v.mv === r.s ? C.bmagenta : C.bwhite, -1, BOLD);
            else if (voting && v.mv === r.s)
                s.text(0, y, '◆', C.bmagenta, -1, BOLD);
            else if (revealed && r.f & F_OUT)
                s.text(0, y, '×', C.bred, -1, BOLD);
            const label = fit(`${this.name(v, ctx, r.s)}${me ? ' (you)' : ''}`, nameW);
            const cursorRow = voting && r.s === this.cursor;
            const fg = left || wait ? C.gray : imp ? C.black : cursorRow ? C.black : seatColor(r.s);
            const bg = imp ? C.bred : cursorRow ? (v.mv === r.s ? C.bmagenta : C.bwhite) : -1;
            s.text(2, y, imp || cursorRow ? pad(label, nameW) : label, fg, bg, me || imp || cursorRow ? BOLD : 0);
            s.text(xs, y, pad(String(r.sc), 5, 'right'), left ? C.gray : C.bwhite, -1, me ? BOLD : 0);
            if (r.g)
                s.text(xs + 6, y, `+${r.g}`, C.bgreen, -1, BOLD);
            if (left || wait) {
                s.text(xc, y, left ? 'left the table' : 'joins next round', C.gray);
                if (left)
                    this.clues(s, y, xc + 15, Math.max(4, Math.floor((W - xc - 15) / v.CR)), r, v, blink, true, '');
                return;
            }
            if (v.ph === 'vote')
                s.text(xt + 2, y, r.f & F_VOTED ? '√' : '·', r.f & F_VOTED ? C.bgreen : C.gray, -1, BOLD);
            if (shown) {
                const n = r.n ?? 0;
                s.text(xt, y, n > 5 ? `●×${n}` : '●'.repeat(n) || '·', n ? C.byellow : C.gray, -1, BOLD);
                const to = r.v ?? -1;
                s.text(xt + 7, y, to >= 0 ? fit(`→ ${this.name(v, ctx, to)}`, statW - 8) : '—', to >= 0 ? (to === rv.imp ? C.bgreen : seatColor(to)) : C.gray);
            }
            this.clues(s, y, xc, cw, r, v, blink, false, fresh);
        });
    }
    clues(s, y, x0, cw, r, v, blink, gone, fresh) {
        for (let k = 0; k < v.CR; k++) {
            const x = x0 + k * cw;
            if (x >= s.w)
                break;
            const c = r.c[k] ?? '';
            const live = !gone && v.ph === 'clue' && r.s === v.cur && k + 1 === v.cr;
            if (live)
                s.text(x, y, blink ? '▌' : ' ', C.byellow, -1, BOLD);
            else if (!c) {
                if (!gone)
                    s.text(x, y, '·', C.gray);
            }
            else if (c === PASS)
                s.text(x, y, '… passed', C.gray);
            else
                s.text(x, y, fit(clean(c, 40), Math.min(cw - 1, s.w - x)), gone ? C.gray : fresh === `${r.s}:${k}` ? C.byellow : C.bwhite, -1, gone ? 0 : BOLD);
        }
    }
    /** The discussion log: newest at the bottom, names in seat colors. */
    talk(s, y0, h, v, ctx) {
        s.hline(0, y0, s.w, '─', C.gray);
        s.text(2, y0, ' table talk ', C.gray);
        const rows = [];
        for (let i = v.log.length - 1; i >= 0 && rows.length < h - 1; i--) {
            const [slot, raw] = v.log[i];
            const head = slot >= 0 ? `${fit(this.name(v, ctx, slot), 16)}: ` : '· ';
            const lines = wrap(head + clean(raw, 120), s.w - 1);
            for (let j = lines.length - 1; j >= 0 && rows.length < h - 1; j--)
                rows.push({ text: lines[j], head: j === 0 ? cells(head) : 0, slot });
        }
        rows.reverse();
        const top = y0 + h - rows.length;
        // While the talk is still quiet, the space above it explains the game.
        const how = wrap(v.m
            ? 'How it works: everyone shares one secret word except the imposter, who only knows its category. On your turn give one short clue that proves you know the word without handing it over. Then vote the imposter out — a caught imposter can still steal the round by naming the word.'
            : "How it works: everyone shares one secret word except the imposter, whose word is only similar — and they don't know it. On your turn give one short clue that proves you know your word without giving it away. Then vote out the odd one.", s.w - 2).concat(wrap(`+${PTS_VOTE} for each vote on the imposter · +${PTS_ESCAPE} to an imposter who gets away${v.m ? ` · +${PTS_STEAL} to a caught one who names the word` : ''}`, s.w - 2));
        if (top - y0 - 1 >= how.length + 1 && v.ph !== 'over')
            how.forEach((l, i) => s.text(1, y0 + 1 + i, l, C.gray));
        rows.forEach((row, i) => {
            const y = top + i;
            if (row.slot < 0) {
                s.text(0, y, row.text, C.gray);
                return;
            }
            const chars = [...row.text];
            const n = Math.min(row.head, chars.length);
            const x = s.text(0, y, chars.slice(0, n).join(''), seatColor(row.slot), -1, BOLD);
            s.text(x, y, chars.slice(n).join(''), -1);
        });
    }
    /** The help line, or a private note for a few seconds. */
    footer(s, y, v, ctx, blink) {
        s.fill(0, y, s.w, 1, ' ');
        if (v.nt) {
            s.center(y, ` ${fit(clean(v.nt, 80), s.w - 4)} `, C.black, C.byellow, BOLD);
            return;
        }
        const text = fit(this.help(v, ctx), s.w - 2);
        const loud = (v.ph === 'clue' && v.cur === ctx.me) || (v.ph === 'guess' && v.rv?.imp === ctx.me);
        if (loud)
            s.text(0, y, ` ${text} `, C.black, blink ? C.byellow : C.yellow, BOLD);
        else
            s.text(1, y, text, v.ph === 'vote' && this.canVote(v, ctx) ? C.bcyan : C.gray);
    }
}
export const imposterGame = {
    id: 'imposter',
    title: 'Imposter',
    tag: 'one of you has a different word',
    genre: 'party',
    min: MIN_PLAYERS,
    max: MAX_PLAYERS,
    bots: false,
    accent: C.bblue,
    about: "Everyone gets the same secret word except the imposter. Take turns giving one short clue, talk it over, then vote someone out. With Similar word the imposter gets a close cousin (chai instead of coffee) and doesn't know it; with No word they know, see only the category, and if caught can steal the round by naming the word. +100 for each vote on the imposter, +250 to an imposter who gets away. Words: Everyday, Desi or 18+ (explicit, host's choice).",
    controls: ['your turn: type one short clue (never your word) · Enter', 'vote: ↑↓ pick a suspect · Enter locks it in, change until time is up', 'type any time to talk · Tab room chat · Esc leave'],
    art: ['   ●       ●       ●   ?   ●   ', '  ▀█▀     ▀█▀     ▀█▀     ▀█▀  ', '  ▐ ▌     ▐ ▌     ▐ ▌     ▐ ▌  ', ' "chai"  "chai" "coffee" "chai"'],
    settings: [
        { key: 'rounds', label: 'Rounds', choices: [{ v: 3, label: '3' }, { v: 5, label: '5' }, { v: 7, label: '7' }], def: 1 },
        { key: 'clues', label: 'Clue rounds', choices: [{ v: 1, label: '1' }, { v: 2, label: '2' }, { v: 3, label: '3' }], def: 1 },
        // Choice labels stay within the 80-column lobby's 17 cells, arrows included.
        { key: 'mode', label: 'Imposter gets', choices: [{ v: 'similar', label: 'Similar word' }, { v: 'blank', label: 'No word' }] },
        { key: 'words', label: 'Words', choices: [{ v: 'everyday', label: 'Everyday' }, { v: 'desi', label: 'Desi' }, { v: 'adult', label: '18+ explicit' }] },
    ],
    create: (ctx) => new ImposterGame(ctx),
    client: () => new ImposterClient(),
};
