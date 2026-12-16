import { BOLD, C, DIM, REVERSE, UNDERLINE, cells, clean, fit, pad, seatColor } from './term/canvas.js';
import { bigText, bigWidth } from './term/font.js';
import { int, str } from './proto.js';
import { lev, norm } from './words.js';
import { LEVELS, POS_NAME, byLevel, lexicon } from './lexicon-words.js';
// LEXICON — a vocabulary game. Each round shows what a secret word means and
// a sentence with a gap where it belongs, and everyone races to find it. Three
// ways to play: type the word, pick it from four, or see a word and pick what
// it means. Hints unlock as the clock runs (the other clue, the first letter,
// a word that means the same, more letters), and anyone can take the next one
// early for a few points. Every round ends on a word card: the meaning, the
// example and similar words, because the point is to come away knowing it.
//
// Host-authoritative like every game here: the word, the right option and
// every guess stay on the host. A seat gets only the clues it has unlocked,
// its own guesses and notes, and how its rivals are doing (found it, how many
// tries). In the pick modes nobody learns who was right until the reveal.
const TICK = 100;
const SEC = 1000 / TICK;
const MIN_PLAYERS = 1; // solo practice against bots, or alone
const MAX_PLAYERS = 12;
const COUNT_T = 2;
const FIRST_COUNT_T = 4;
const DONE_T = 1.5; // everyone is done: a beat before the word card
const REVEAL_T = 15; // time to read the word card; Enter from everyone skips it
const REVEAL_MIN_T = 1.5;
const MAX_TRIES = 40; // guesses a seat may make on one word
const TRIES_SHOWN = 8;
const MAX_GUESS = 30;
/** The scoring table, shared with the side panel and the tests. */
export const PTS = {
    find: 100, // type the word
    pick: 50, // pick the right one
    speed: 60, // all of it at the start, none at the buzzer (half in the pick modes)
    first: 25, // the first to get it
    streak: 10, // each word in a row after the first, up to +50
    hint: 20, // each hint you take early
};
const STREAK_CAP = 5;
const MIN_WORTH = 10;
/** When the automatic hints arrive, as fractions of the round. */
export const AUTO = [0.25, 0.45, 0.62, 0.78];
const PHASES = new Set(['count', 'play', 'reveal', 'over']);
const MODES = new Set(['type', 'pick', 'meaning']);
const STEPS = new Set(['def', 'ex', 'first', 'syn', 'ant', 'last', 'mid', 'cut']);
const LEVEL_IDS = ['everyday', 'intermediate', 'advanced', 'expert'];
// Row flags in the view.
const F_DONE = 1; // found it, or picked right (pick modes: shown at the reveal)
const F_MISS = 2; // didn't get it (shown at the reveal)
const F_LEFT = 4;
const F_WAIT = 8; // arrived mid-round: plays from the next word
const F_FIRST = 16; // first to get this word
const F_READY = 32; // on the word card: ready for the next word
const F_PICKED = 64; // pick modes: answered (right or wrong stays secret)
const F_PASS = 128; // gave up on this word
// Note kinds for a seat's private feedback line.
const N_INFO = 0;
const N_CLOSE = 1;
const N_SAME = 2;
const N_MISS = 3;
// ---- the rules ----
/** The word as the example sentence uses it (the text in braces), or ''. */
export function marked(ex) {
    const m = /\{([^{}]*)\}/.exec(ex);
    return m ? m[1] : '';
}
/** The example with the word hidden behind a gap the same size. */
export function blanked(ex) {
    return ex.replace(/\{([^{}]*)\}/, (_, w) => `{${'_'.repeat(Math.max(4, w.length))}}`);
}
/**
 * The clues a round opens with and the hints that follow, in order (at most
 * four). Typing: the other clue, the first letter, a word that means the same
 * (or the opposite), the last letter, a middle letter. Picking: the other
 * clue, then two wrong answers dropped. Picking the meaning starts from the
 * word itself; its sentence and a similar word come before the drops.
 */
export function ladder(mode, clue, e) {
    const start = [];
    const steps = [];
    const ex = e.ex.length > 0;
    const kin = () => {
        if (e.syn.length)
            steps.push('syn');
        else if (e.ant.length)
            steps.push('ant');
    };
    if (mode === 'meaning') {
        if (ex)
            (clue === 'meaning' ? steps : start).push('ex');
        kin();
        steps.push('cut', 'cut');
    }
    else {
        if (clue === 'sentence' && ex) {
            start.push('ex');
            steps.push('def');
        }
        else {
            start.push('def');
            if (ex)
                (clue === 'both' ? start : steps).push('ex');
        }
        if (mode === 'type') {
            steps.push('first');
            kin();
            if (e.word.length >= 4)
                steps.push('last');
            if (e.word.length >= 7)
                steps.push('mid');
        }
        else
            steps.push('cut', 'cut');
    }
    return { start, steps: steps.slice(0, AUTO.length) };
}
/** The word with only the hinted letters showing, '_' for the rest. */
export function pattern(word, open) {
    const show = new Set();
    if (open.includes('first'))
        show.add(0);
    if (open.includes('last'))
        show.add(word.length - 1);
    if (open.includes('mid'))
        show.add(word.length >> 1);
    return [...word].map((ch, i) => (show.has(i) ? ch : '_')).join('');
}
/** What getting it is worth `secs` seconds into a `total`-second round, after taking `bought` hints. */
export function worth(mode, secs, total, bought) {
    const left = Math.max(0, Math.min(1, 1 - secs / Math.max(1, total)));
    const base = mode === 'type' ? PTS.find + Math.round(PTS.speed * left) : PTS.pick + Math.round((PTS.speed / 2) * left);
    return Math.max(MIN_WORTH, base - PTS.hint * Math.max(0, bought));
}
/** The bonus for the `n`th word in a row (the first of a run earns none). */
export function streakBonus(n) {
    return PTS.streak * Math.max(0, Math.min(STREAK_CAP, n - 1));
}
/**
 * British and American spellings meet in the middle (colour/color,
 * realise/realize, analyse/analyze, centre/center, defence/defense,
 * dialogue/dialog, travelled/traveled), so either is accepted.
 */
export function canon(s) {
    let w = s.toLowerCase().replace(/[^a-z]/g, '');
    if (w.length >= 6)
        w = w.replace(/our(s|ed|ing|ful|less|able|ably|ite|ites|er|ers)?$/, 'or$1');
    if (w.length >= 7)
        w = w.replace(/is(e|es|ed|ing|er|ers|ation|ations)$/, 'iz$1');
    return w
        .replace(/ys(e|es|ed|ing)$/, 'yz$1')
        .replace(/([bcdfgkpt])re(s|d)?$/, '$1er$2')
        .replace(/ence(s)?$/, 'ense$1')
        .replace(/ogue(s)?$/, 'og$1')
        .replace(/ell(ed|ing|er|ers|ous|ously)$/, 'el$1');
}
/** The forms of a word that count as finding it: plurals and verb endings, and the sentence's own form. */
function inflect(word, pos) {
    const out = [word];
    const ys = /[^aeiou]y$/.test(word);
    if (pos === 'n' || pos === 'v')
        out.push(ys ? `${word.slice(0, -1)}ies` : /(s|x|z|ch|sh)$/.test(word) ? `${word}es` : `${word}s`);
    if (pos === 'v') {
        const e = word.endsWith('e');
        out.push(e ? `${word}d` : ys ? `${word.slice(0, -1)}ied` : `${word}ed`);
        out.push(word.endsWith('ie') ? `${word.slice(0, -2)}ying` : e && !word.endsWith('ee') ? `${word.slice(0, -1)}ing` : `${word}ing`);
        if (/[^aeiou][aeiou][bdgklmnprt]$/.test(word))
            out.push(`${word}${word.at(-1)}ed`, `${word}${word.at(-1)}ing`);
    }
    return out;
}
/** Every spelling that counts as getting this word, in canon() form. */
export function answers(e) {
    const forms = inflect(e.word, e.pos);
    const own = marked(e.ex);
    if (own)
        forms.push(own);
    return new Set(forms.map(canon).filter(Boolean));
}
let canonIndex = null;
/** A word from the lexicon, whatever the spelling. */
function lookupAny(g) {
    if (!canonIndex) {
        canonIndex = new Map();
        for (const e of lexicon())
            if (!canonIndex.has(canon(e.word)))
                canonIndex.set(canon(e.word), e);
    }
    return canonIndex.get(canon(g));
}
/** How a typed guess stands against the word: got it, a letter or two off, a word that means the same, or not it. */
export function judge(e, guess) {
    const g = canon(guess);
    if (!g)
        return 'no';
    const ok = answers(e);
    if (ok.has(g))
        return 'right';
    const other = lookupAny(g);
    if (e.syn.some((s) => canon(s) === g) || (other && other.syn.includes(e.word)))
        return 'same';
    for (const f of ok)
        if (f.length >= 4 && Math.abs(f.length - g.length) <= 2 && lev(g, f) <= (f.length >= 8 ? 2 : 1))
            return 'close';
    return 'no';
}
const mmss = (secs) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
// ---- bots ----
// A bot either knows the word at once or doesn't; if not, each hint gives it a
// fresh chance to work it out, and harder words are less likely to be known.
// So even a sharp bot misses some expert words. In the pick modes a bot that
// doesn't know still guesses, so it lands one time in four by luck.
const KNOW = {
    easy: [0.55, 0.3, 0.15, 0.06],
    normal: [0.8, 0.55, 0.35, 0.18],
    hard: [0.95, 0.8, 0.6, 0.4],
};
const HINT_HELP = 0.15; // the chance a hint brings the word to mind, plus a quarter of what the bot knows
const REACT = { easy: [6, 14], normal: [4, 10], hard: [2, 6] };
function newSeat(p) {
    return {
        slot: p.slot,
        nick: String(p.nick).slice(0, 32),
        bot: !!p.bot,
        score: 0,
        gain: 0,
        out: false,
        playing: false,
        solved: false,
        missed: false,
        passed: false,
        solveT: -1,
        tries: [],
        pick: -1,
        base: 0,
        wasFirst: false,
        bought: 0,
        ready: false,
        noteN: 0,
        note: '',
        noteK: 0,
        streak: 0,
        act: -1,
        right: false,
        played: 0,
        finds: 0,
        hints: 0,
        firsts: 0,
        best: 0,
        bare: 0,
        fastest: -1,
        fastWord: '',
    };
}
const NONE = { word: 'word', pos: 'n', def: '', ex: '', syn: [], ant: [], level: 0 };
class LexiconGame {
    ctx;
    tickMs = TICK;
    done = false;
    rng;
    rounds;
    secs;
    setMode;
    setLevel; // -1: rising, everyday to expert
    clue;
    skill;
    seats;
    decks = new Map();
    used = new Set();
    phase = 'count';
    phaseT = 0;
    phaseLen = 1;
    clock = 0;
    round = 0;
    mode = 'type';
    entry = NONE;
    start = [];
    steps = [];
    opts = [];
    ans = -1;
    cutOrder = [];
    auto = 0; // automatic hints given so far this round
    playStart = 0;
    firstSolver = -1;
    early = false; // ended because everyone left
    history = [];
    constructor(ctx) {
        this.ctx = ctx;
        const st = ctx.settings;
        this.rng = ctx.rng;
        this.rounds = st.rounds === 15 || st.rounds === 20 ? st.rounds : 10;
        this.secs = st.time === 30 || st.time === 60 || st.time === 90 ? st.time : 45;
        this.setMode = st.mode === 'pick' || st.mode === 'meaning' || st.mode === 'mix' ? st.mode : 'type';
        this.setLevel = LEVEL_IDS.indexOf(st.level);
        this.clue = st.clue === 'meaning' || st.clue === 'sentence' ? st.clue : 'both';
        this.skill = st.bots === 'easy' || st.bots === 'hard' ? st.bots : 'normal';
        this.seats = ctx.players.map(newSeat);
        this.newRound();
    }
    // ---- seats ----
    seatOf(slot) {
        return this.seats.find((p) => p.slot === slot);
    }
    here() {
        return this.seats.filter((p) => !p.out);
    }
    /** In this round and still at the table. */
    live() {
        return this.seats.filter((p) => p.playing && !p.out);
    }
    setPhase(ph, secs) {
        this.phase = ph;
        this.phaseT = Math.round(secs * SEC);
        this.phaseLen = secs;
    }
    /** Hints a seat can see: the automatic ones plus any it took early. */
    level(p) {
        return Math.min(this.steps.length, this.auto + (p && p.playing ? p.bought : 0));
    }
    /** Options dropped for a seat at this hint level (pick modes). */
    cutsAt(level) {
        const n = this.steps.slice(0, level).filter((s) => s === 'cut').length;
        return this.cutOrder.slice(0, n);
    }
    note(p, text, kind) {
        p.noteN++;
        p.note = text.slice(0, 90);
        p.noteK = kind;
    }
    // ---- rounds ----
    levelFor(round) {
        if (this.setLevel >= 0)
            return this.setLevel;
        return Math.min(3, Math.floor(((round - 1) * 4) / this.rounds));
    }
    modeFor(round) {
        if (this.setMode !== 'mix')
            return this.setMode;
        return ['type', 'pick', 'meaning'][(round - 1) % 3];
    }
    /** The next word of a level, never one already used this match. */
    draw(level) {
        let deck = this.decks.get(level);
        if (!deck || !deck.length) {
            const all = byLevel(level).length ? byLevel(level) : lexicon();
            const fresh = all.filter((e) => !this.used.has(e.word) && (this.clue !== 'sentence' || e.ex));
            deck = this.rng.shuffle([...(fresh.length ? fresh : all)]);
            this.decks.set(level, deck);
        }
        // From the front: rot's generator starts small for small seeds, which would bias the back.
        const e = deck.shift() ?? NONE;
        this.used.add(e.word);
        return e;
    }
    /** Three wrong answers that can't be mistaken for the right one: same part of speech, similar difficulty. */
    makeOptions(e) {
        this.opts = [];
        this.ans = -1;
        this.cutOrder = [];
        if (this.mode === 'type')
            return;
        const clash = (a, b) => a.word === b.word || canon(a.word) === canon(b.word) || a.def === b.def || a.syn.includes(b.word) || b.syn.includes(a.word) || a.syn.some((s) => b.syn.includes(s));
        const fits = (x) => x.pos === e.pos && !clash(x, e);
        const near = byLevel(e.level).filter(fits);
        const alike = near.filter((x) => Math.abs(x.word.length - e.word.length) <= 3);
        const wide = lexicon().filter(fits);
        const pool = alike.length >= 6 ? alike : near.length >= 3 ? near : wide.length >= 3 ? wide : lexicon().filter((x) => !clash(x, e));
        const wrong = [];
        for (let k = 0; k < 300 && wrong.length < 3 && pool.length; k++) {
            const x = this.rng.pick(pool);
            if (!wrong.some((w) => clash(w, x)))
                wrong.push(x);
        }
        this.ans = this.rng.int(wrong.length + 1);
        this.opts = [...wrong];
        this.opts.splice(this.ans, 0, e);
        this.cutOrder = this.rng.shuffle(this.opts.map((_, i) => i).filter((i) => i !== this.ans));
    }
    dealIn(p) {
        p.playing = !p.out;
        p.gain = 0;
        p.solved = false;
        p.missed = false;
        p.passed = false;
        p.solveT = -1;
        p.tries = [];
        p.pick = -1;
        p.base = 0;
        p.wasFirst = false;
        p.bought = 0;
        p.ready = false;
        p.act = -1;
        p.right = false;
    }
    newRound() {
        if (this.round >= this.rounds || this.here().length < MIN_PLAYERS) {
            this.finish();
            return;
        }
        this.round++;
        this.mode = this.modeFor(this.round);
        this.entry = this.draw(this.levelFor(this.round));
        const lad = ladder(this.mode, this.clue, this.entry);
        this.start = lad.start;
        this.steps = lad.steps;
        this.makeOptions(this.entry);
        this.auto = 0;
        this.firstSolver = -1;
        for (const p of this.seats)
            this.dealIn(p);
        this.setPhase('count', this.round === 1 ? FIRST_COUNT_T : COUNT_T);
    }
    startPlay() {
        this.setPhase('play', this.secs);
        this.playStart = this.clock;
        for (const p of this.live()) {
            p.played++;
            if (p.bot)
                this.plan(p);
        }
    }
    /** Everyone still in the round has got it, passed or answered: wrap up shortly. */
    checkDone() {
        if (this.phase !== 'play')
            return;
        if (this.live().every((p) => p.solved || p.missed || p.pick >= 0) && this.phaseT > DONE_T * SEC)
            this.phaseT = Math.round(DONE_T * SEC);
    }
    endRound() {
        const live = this.live();
        for (const p of live) {
            // Pick modes: the points for a right pick land now, when everyone sees the answer.
            if (this.mode !== 'type' && p.solved) {
                p.streak++;
                this.award(p, p.base + (p.wasFirst ? PTS.first : 0) + streakBonus(p.streak));
                this.tally(p);
            }
            if (!p.solved) {
                p.missed = true;
                p.streak = 0;
            }
        }
        const got = live.filter((p) => p.solved).length;
        this.history.push({ word: this.entry.word, got, of: live.length });
        this.ctx.feed(`word ${this.round}: ${this.entry.word.toUpperCase()} — ${got ? `${got} of ${live.length} got it` : 'nobody got it'}`);
        for (const p of this.seats)
            p.ready = p.bot;
        this.setPhase('reveal', REVEAL_T);
    }
    finish() {
        this.phase = 'over';
        this.phaseT = 0;
        this.done = true;
    }
    award(p, pts) {
        p.score += pts;
        p.gain += pts;
    }
    /** Records for a word got right. */
    tally(p) {
        p.finds++;
        p.best = Math.max(p.best, p.streak);
        if (p.wasFirst)
            p.firsts++;
        if (p.bought === 0 && p.solveT >= 0 && p.solveT < Math.round(AUTO[0] * this.secs * SEC))
            p.bare++;
        if (p.fastest < 0 || p.solveT < p.fastest) {
            p.fastest = p.solveT;
            p.fastWord = this.entry.word;
        }
    }
    // ---- moves ----
    secsIn() {
        return Math.floor((this.clock - this.playStart) / SEC);
    }
    playable(p) {
        return this.phase === 'play' && p.playing && !p.out && !p.solved && !p.missed && p.pick < 0;
    }
    guess(p, raw) {
        if (this.mode !== 'type' || !this.playable(p))
            return;
        // Accents fold away, so naïve counts as naive.
        const g = norm(raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).replace(/ /g, '');
        if (!g || g.length > MAX_GUESS || !/^[a-z]+$/.test(g)) {
            if (raw.trim())
                this.note(p, 'letters only, please', N_INFO);
            return;
        }
        if (p.tries.some((t) => t.w === g)) {
            this.note(p, `you already tried ${g.toUpperCase()}`, N_INFO);
            return;
        }
        if (p.tries.length >= MAX_TRIES) {
            this.note(p, 'that is enough tries for this word', N_INFO);
            return;
        }
        const v = judge(this.entry, g);
        const G = g.toUpperCase();
        if (v === 'right') {
            p.tries.push({ w: g, r: 3 });
            this.solve(p);
            return;
        }
        if (v === 'close') {
            p.tries.push({ w: g, r: 1 });
            this.note(p, `${G} is close — check the spelling`, N_CLOSE);
        }
        else if (v === 'same') {
            p.tries.push({ w: g, r: 2 });
            this.note(p, `${G} means much the same, but it is not the word`, N_SAME);
        }
        else {
            p.tries.push({ w: g, r: 0 });
            const other = lookupAny(g);
            const len = this.entry.word.length;
            if (other)
                this.note(p, `${G} means "${other.def}" — not this one`, N_MISS);
            else
                this.note(p, `${G} is not it${g.length !== len ? ` — the word has ${len} letters` : ''}`, N_MISS);
        }
    }
    solve(p) {
        p.solved = true;
        p.solveT = this.clock - this.playStart;
        const secs = this.secsIn();
        p.wasFirst = this.firstSolver < 0;
        if (p.wasFirst)
            this.firstSolver = p.slot;
        p.streak++;
        this.award(p, worth(this.mode, secs, this.secs, p.bought) + (p.wasFirst ? PTS.first : 0) + streakBonus(p.streak));
        this.tally(p);
        this.ctx.feed(`${p.nick} found it in ${mmss(secs)}${p.wasFirst ? ' — first!' : ''}`, p.slot);
        this.checkDone();
    }
    pick(p, i) {
        if (this.mode === 'type' || !this.playable(p))
            return;
        if (!Number.isInteger(i) || i < 0 || i >= this.opts.length || this.cutsAt(this.level(p)).includes(i))
            return;
        p.pick = i;
        p.solveT = this.clock - this.playStart;
        if (i === this.ans) {
            p.solved = true;
            p.base = worth(this.mode, this.secsIn(), this.secs, p.bought);
            p.wasFirst = this.firstSolver < 0;
            if (p.wasFirst)
                this.firstSolver = p.slot;
        }
        else
            p.missed = true;
        this.checkDone();
    }
    hint(p) {
        if (!this.playable(p))
            return;
        if (this.level(p) >= this.steps.length) {
            this.note(p, 'no more hints for this word', N_INFO);
            return;
        }
        p.bought++;
        p.hints++;
        const step = this.steps[this.level(p) - 1];
        this.note(p, `hint: ${step ? STEP_TEXT[step] : 'one more clue'} (−${PTS.hint})`, N_INFO);
    }
    pass(p) {
        if (this.mode !== 'type' || !this.playable(p))
            return;
        p.passed = true;
        p.missed = true;
        this.checkDone();
    }
    ready(p) {
        if (this.phase === 'reveal')
            p.ready = true;
    }
    /** A bot decides at the start of the round when (and whether) it gets the word. */
    plan(p) {
        const know = KNOW[this.skill][this.entry.level] ?? 0.3;
        const total = this.secs * SEC;
        const pace = Math.min(1, this.secs / 45);
        const [lo, hi] = REACT[this.skill];
        const react = () => Math.max(1, Math.round((lo + this.rng.next() * (hi - lo)) * pace * SEC));
        p.act = -1;
        p.right = false;
        if (this.mode === 'type') {
            for (let k = 0; k <= this.steps.length; k++) {
                if (!this.rng.chance(k === 0 ? know : HINT_HELP + know / 4))
                    continue;
                const at = (k === 0 ? 0 : Math.round(AUTO[k - 1] * total)) + react();
                if (at < total) {
                    p.act = this.clock + at;
                    p.right = true;
                }
                return;
            }
            return;
        }
        p.act = this.clock + Math.min(total - 1, react());
        p.right = this.rng.chance(know + (1 - know) / 4);
    }
    botMove(p) {
        p.act = -1;
        if (this.mode === 'type') {
            if (p.right)
                this.solve(p);
            return;
        }
        const cut = this.cutsAt(this.level(p));
        const wrong = this.opts.map((_, i) => i).filter((i) => i !== this.ans && !cut.includes(i));
        this.pick(p, p.right || !wrong.length ? this.ans : this.rng.pick(wrong));
    }
    // ---- players coming and going ----
    addPlayer(p) {
        if (this.done || !Number.isInteger(p.slot) || p.slot < 0 || p.slot > 63 || this.seats.some((x) => x.slot === p.slot))
            return false;
        if (this.here().length >= MAX_PLAYERS)
            return false;
        const s = newSeat(p);
        this.seats.push(s);
        // Nobody has seen the clue during the countdown, so they're in; otherwise next word.
        if (this.phase === 'count')
            this.dealIn(s);
        return true;
    }
    drop(slot) {
        const p = this.seatOf(slot);
        if (!p || p.out)
            return;
        p.out = true;
        if (this.done)
            return;
        if (this.here().length < MIN_PLAYERS) {
            this.early = true;
            this.finish();
            return;
        }
        this.checkDone();
    }
    // ---- simulation ----
    tick() {
        if (this.done)
            return;
        this.clock++;
        if (this.phase === 'play') {
            const total = this.secs * SEC;
            const el = this.clock - this.playStart;
            while (this.auto < this.steps.length && el >= Math.round(AUTO[this.auto] * total))
                this.auto++;
            for (const p of this.seats)
                if (p.bot && p.act >= 0 && this.clock >= p.act && this.playable(p))
                    this.botMove(p);
        }
        if (this.phase === 'reveal' && Math.round(this.phaseLen * SEC) - this.phaseT >= REVEAL_MIN_T * SEC && this.here().every((p) => p.bot || p.ready))
            this.phaseT = 0;
        if (--this.phaseT > 0)
            return;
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
    input(slot, data) {
        const p = this.seatOf(slot);
        const o = data;
        if (!p || p.out || this.done || !o || typeof o !== 'object' || Array.isArray(o))
            return;
        switch (o.a) {
            case 'g':
                if (typeof o.w === 'string' && o.w.length <= 60)
                    this.guess(p, o.w);
                break;
            case 'p':
                if (typeof o.i === 'number')
                    this.pick(p, o.i);
                break;
            case 'h':
                this.hint(p);
                break;
            case 'x':
                this.pass(p);
                break;
            case 'n':
                this.ready(p);
                break;
            default:
                break;
        }
    }
    // ---- views ----
    view(slot) {
        const me = slot === null ? undefined : this.seatOf(slot);
        const shown = this.phase === 'reveal' || this.phase === 'over';
        const e = this.entry;
        const ps = [];
        for (const p of this.seats) {
            // Someone who left before playing a word has nothing to show.
            if (p.out && !p.played && !p.score)
                continue;
            let f = 0;
            if (p.out)
                f |= F_LEFT;
            if (!p.playing && !p.out)
                f |= F_WAIT;
            if (p.passed)
                f |= F_PASS;
            if (this.mode === 'type' || shown) {
                if (p.solved)
                    f |= F_DONE;
                if (p.slot === this.firstSolver)
                    f |= F_FIRST;
            }
            if (shown && p.playing && !p.solved)
                f |= F_MISS;
            if (this.phase === 'play' && this.mode !== 'type' && p.pick >= 0)
                f |= F_PICKED;
            if (this.phase === 'reveal' && p.ready && !p.bot)
                f |= F_READY;
            const row = { s: p.slot, sc: p.score, f };
            if (p.tries.length)
                row.n = p.tries.length;
            if (p.gain)
                row.g = p.gain;
            if (p.solved && (this.mode === 'type' || shown))
                row.tm = Math.floor(p.solveT / SEC);
            if (shown && p.pick >= 0)
                row.pk = p.pick;
            if (p.out)
                row.nk = p.nick;
            ps.push(row);
        }
        const v = {
            ph: this.phase,
            t: this.phase === 'over' ? 0 : Math.max(0, Math.ceil(this.phaseT / SEC)),
            T: this.phaseLen,
            r: this.round,
            R: this.rounds,
            md: this.mode,
            lv: e.level,
            rl: this.setLevel < 0 ? 1 : 0,
            ps,
        };
        if (this.early)
            v.x = 1;
        if (this.phase === 'play' || shown)
            this.clues(v, me, shown);
        if (me) {
            const mine = { wv: 0, hb: me.bought, st: me.streak, tr: me.tries.slice(-TRIES_SHOWN).map((t) => [t.w, t.r]) };
            if (this.phase === 'count' && me.playing)
                mine.wv = worth(this.mode, 0, this.secs, 0);
            else if (this.playable(me))
                mine.wv = worth(this.mode, this.secsIn(), this.secs, me.bought);
            if (me.noteN)
                mine.nt = [me.noteN, me.note, me.noteK];
            if (me.pick >= 0)
                mine.pk = me.pick;
            v.me = mine;
        }
        return v;
    }
    /** The clues a seat has unlocked; at the reveal, the whole word card. */
    clues(v, me, shown) {
        const e = this.entry;
        const level = shown ? this.steps.length : this.level(me);
        const open = [...this.start, ...this.steps.slice(0, level)];
        v.pos = POS_NAME[e.pos];
        v.hk = this.steps;
        v.hl = level;
        if (shown || (this.mode !== 'meaning' && open.includes('def')))
            v.df = e.def;
        if (e.ex && (shown || open.includes('ex')))
            v.ex = shown || this.mode === 'meaning' ? e.ex : blanked(e.ex);
        const found = !!me && me.solved && this.mode === 'type';
        if (shown || this.mode === 'meaning' || found)
            v.wd = e.word;
        if (this.mode === 'type' && !shown) {
            v.pt = found ? e.word : pattern(e.word, open);
            v.ln = e.word.length;
        }
        if (shown) {
            if (e.syn.length)
                v.sy = e.syn.join(', ');
            if (e.ant.length)
                v.an = e.ant.join(', ');
        }
        else {
            if (open.includes('syn') && e.syn[0])
                v.sy = e.syn[0];
            if (open.includes('ant') && e.ant[0])
                v.an = e.ant[0];
        }
        if (this.mode !== 'type') {
            v.op = this.opts.map((x) => (this.mode === 'meaning' ? x.def : x.word));
            if (shown)
                v.ans = this.ans;
            else {
                const cut = this.cutsAt(level);
                if (cut.length)
                    v.cut = cut;
            }
        }
        if (this.phase === 'play' && this.auto < this.steps.length && level < this.steps.length) {
            const due = Math.round(AUTO[this.auto] * this.secs * SEC) - (this.clock - this.playStart);
            v.nx = Math.max(0, Math.ceil(due / SEC));
        }
    }
    standings() {
        return [...this.seats]
            .sort((a, b) => Number(a.out) - Number(b.out) || b.score - a.score || b.finds - a.finds || a.slot - b.slot)
            .map((p) => ({
            slot: p.slot,
            nick: p.nick,
            score: p.score,
            // Most important first: the results screen may only have room for the start.
            detail: `${p.finds}/${p.played} words${p.best > 1 ? ` · best streak ${p.best}` : ''}${p.hints ? ` · ${p.hints} hint${p.hints === 1 ? '' : 's'}` : ''}${p.out ? ' · left' : ''}`,
        }));
    }
    summary() {
        const played = this.history.length;
        if (!played)
            return ['the match ended before the first word was over'];
        const chances = this.history.reduce((n, h) => n + h.of, 0);
        const got = this.history.reduce((n, h) => n + h.got, 0);
        const bare = this.seats.reduce((n, p) => n + p.bare, 0);
        const lines = [`${played} word${played === 1 ? '' : 's'} · ${got} of ${chances} answers right${bare ? ` · ${bare} with no hint at all` : ''}`];
        const by = (pick, better) => {
            let best;
            for (const p of this.seats)
                if (pick(p) > 0 && (!best || better(pick(p), pick(best))))
                    best = p;
            return best;
        };
        const top = by((p) => p.finds, (a, b) => a > b);
        if (top && this.seats.length > 1)
            lines.push(`word wizard: ${top.nick} got ${top.finds} of ${top.played}`);
        const fast = by((p) => p.fastest + 1, (a, b) => a < b);
        if (fast)
            lines.push(`quickest: ${fast.nick} got ${fast.fastWord.toUpperCase()} in ${mmss(Math.floor(fast.fastest / SEC))}`);
        const roll = by((p) => p.best, (a, b) => a > b);
        if (roll && roll.best >= 3)
            lines.push(`on a roll: ${roll.nick} got ${roll.best} in a row`);
        const keen = by((p) => p.bare, (a, b) => a > b);
        if (keen && keen.bare >= 2)
            lines.push(`no help needed: ${keen.nick} got ${keen.bare} before any hint`);
        const lost = this.history.find((h) => h.of > 0 && h.got === 0);
        if (lost)
            lines.push(`the one that got away: nobody got ${lost.word.toUpperCase()}`);
        lines.push(fit(`words to remember: ${this.history.map((h) => h.word).join(', ')}`, 120));
        return lines;
    }
}
const txt = (x, max) => clean(str(x, max * 2), max).trim();
/** A frame from the host, checked field by field; every string comes out clean. */
function readView(f) {
    const o = f;
    if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.ph !== 'string' || !PHASES.has(o.ph) || !Array.isArray(o.ps))
        return null;
    const ps = [];
    for (const x of o.ps.slice(0, MAX_PLAYERS + 4)) {
        const r = x;
        if (!r || typeof r !== 'object' || Array.isArray(r))
            continue;
        const row = { s: int(r.s, 0, 63, 0), sc: int(r.sc, -999999, 999999, 0), f: int(r.f, 0, 255, 0) };
        if (r.n !== undefined)
            row.n = int(r.n, 0, 999, 0);
        if (r.g !== undefined)
            row.g = int(r.g, -9999, 9999, 0);
        if (r.tm !== undefined)
            row.tm = int(r.tm, 0, 999, 0);
        if (r.pk !== undefined)
            row.pk = int(r.pk, 0, 3, 0);
        if (typeof r.nk === 'string')
            row.nk = clean(str(r.nk, 32), 32);
        if (!ps.some((p) => p.s === row.s))
            ps.push(row);
    }
    const md = typeof o.md === 'string' && MODES.has(o.md) ? o.md : 'type';
    const v = {
        ph: o.ph,
        t: int(o.t, 0, 999, 0),
        T: int(o.T, 1, 999, 1),
        r: int(o.r, 0, 99, 0),
        R: int(o.R, 1, 99, 1),
        md,
        lv: int(o.lv, 0, 3, 0),
        rl: o.rl === 1 ? 1 : 0,
        ps,
    };
    if (typeof o.pos === 'string')
        v.pos = txt(o.pos, 12);
    if (typeof o.df === 'string')
        v.df = txt(o.df, 160);
    if (typeof o.ex === 'string')
        v.ex = txt(o.ex, 200);
    if (typeof o.wd === 'string' && /^[a-z]{1,30}$/.test(o.wd))
        v.wd = o.wd;
    if (typeof o.pt === 'string' && /^[a-z_]{1,30}$/.test(o.pt))
        v.pt = o.pt;
    if (o.ln !== undefined)
        v.ln = int(o.ln, 1, 30, 1);
    if (typeof o.sy === 'string')
        v.sy = txt(o.sy, 120);
    if (typeof o.an === 'string')
        v.an = txt(o.an, 120);
    if (Array.isArray(o.op))
        v.op = o.op.slice(0, 4).map((x) => txt(x, 160));
    if (Array.isArray(o.cut))
        v.cut = [...new Set(o.cut.slice(0, 4).map((x) => int(x, 0, 3, 0)))];
    if (o.ans !== undefined)
        v.ans = int(o.ans, 0, 3, 0);
    if (Array.isArray(o.hk))
        v.hk = o.hk.slice(0, 6).filter((x) => typeof x === 'string' && STEPS.has(x));
    if (o.hl !== undefined)
        v.hl = int(o.hl, 0, 6, 0);
    if (o.nx !== undefined)
        v.nx = int(o.nx, 0, 999, 0);
    const m = o.me;
    if (m && typeof m === 'object' && !Array.isArray(m)) {
        const tr = [];
        if (Array.isArray(m.tr))
            for (const t of m.tr.slice(-12))
                if (Array.isArray(t) && typeof t[0] === 'string')
                    tr.push([txt(t[0], MAX_GUESS), int(t[1], 0, 3, 0)]);
        v.me = { wv: int(m.wv, 0, 9999, 0), hb: int(m.hb, 0, 9, 0), st: int(m.st, 0, 999, 0), tr };
        if (Array.isArray(m.nt))
            v.me.nt = [int(m.nt[0], 0, 1e9, 0), txt(m.nt[1], 90), int(m.nt[2], 0, 3, 0)];
        if (m.pk !== undefined)
            v.me.pk = int(m.pk, 0, 3, 0);
    }
    if (o.x === 1)
        v.x = 1;
    return v;
}
// ---- client: text helpers ----
const ACCENT = C.byellow;
const LEVEL_FG = [C.bgreen, C.bcyan, C.bmagenta, C.bred];
const MODE_TEXT = { type: 'type the word', pick: 'pick the word', meaning: 'pick the meaning' };
const STEP_TEXT = {
    def: 'the meaning',
    ex: 'a sentence',
    first: 'first letter',
    syn: 'similar word',
    ant: 'opposite',
    last: 'last letter',
    mid: 'a middle letter',
    cut: 'drop a wrong one',
};
const TRY_MARK = ['×', '~', '≈', '√'];
const TRY_FG = [C.gray, C.byellow, C.bcyan, C.bgreen];
const NOTE_FG = [C.bwhite, C.byellow, C.bcyan, C.bred];
const NOTE_MS = 6000;
const MAX_W = 76;
const MAX_H = 24;
const MIN_W = 50;
const MIN_H = 14;
/** Text runs, split into words (glued pieces stay together, so "{gap}." wraps as one). */
function units(spans) {
    const out = [];
    let cur = [];
    for (const sp of spans) {
        for (const part of sp.t.split(/(\s+)/)) {
            if (!part)
                continue;
            if (/^\s+$/.test(part)) {
                if (cur.length)
                    out.push(cur);
                cur = [];
            }
            else
                cur.push({ t: part, fg: sp.fg, at: sp.at });
        }
    }
    if (cur.length)
        out.push(cur);
    return out;
}
/** Word-wrap styled text into lines of at most `w` cells, then keep at most `max` lines (the last cut with an ellipsis). */
function wrapRich(spans, w, max = 99) {
    if (w < 1 || max < 1)
        return [];
    const lines = [];
    let line = [];
    let len = 0;
    for (const u of units(spans)) {
        const uw = u.reduce((n, p) => n + cells(p.t), 0);
        if (len && len + 1 + uw > w) {
            lines.push(line);
            line = [];
            len = 0;
        }
        if (len) {
            line.push({ t: ' ', fg: -1, at: 0 });
            len++;
        }
        if (uw <= w - len) {
            line.push(...u);
            len += uw;
            continue;
        }
        for (const p of u)
            for (const ch of p.t) {
                if (len >= w) {
                    lines.push(line);
                    line = [];
                    len = 0;
                }
                line.push({ t: ch, fg: p.fg, at: p.at });
                len++;
            }
    }
    if (line.length)
        lines.push(line);
    if (lines.length > max) {
        const keep = lines.slice(0, max);
        const last = keep[max - 1];
        const total = last.reduce((n, p) => n + cells(p.t), 0);
        if (total >= w) {
            // make room for the ellipsis
            const lp = last[last.length - 1];
            lp.t = [...lp.t].slice(0, -1).join('');
        }
        last.push({ t: '…', fg: C.gray, at: 0 });
        return keep;
    }
    return lines;
}
function lineW(l) {
    return l.reduce((n, p) => n + cells(p.t), 0);
}
function drawLine(s, x, y, l, maxW = Infinity) {
    let cx = 0;
    for (const p of l) {
        if (cx >= maxW)
            break;
        cx += s.text(x + cx, y, p.t, p.fg, -1, p.at, maxW - cx);
    }
    return cx;
}
/** A sentence with the part in braces styled apart (the gap, or the word itself). */
function sentence(ex, base, hi, hiAt) {
    const i = ex.indexOf('{');
    const j = i >= 0 ? ex.indexOf('}', i + 1) : -1;
    const plain = (t) => t.replace(/[{}]/g, '');
    if (i < 0 || j < 0)
        return [{ t: plain(ex), fg: base, at: 0 }];
    return [
        { t: plain(ex.slice(0, i)), fg: base, at: 0 },
        { t: plain(ex.slice(i + 1, j)), fg: hi, at: hiAt },
        { t: plain(ex.slice(j + 1)), fg: base, at: 0 },
    ].filter((sp) => sp.t);
}
/** A label in a column of its own, the text wrapped beside it. */
function labeled(label, body, w, max, lw = 10) {
    return wrapRich(body, w - lw, max).map((l, i) => [{ t: pad(i ? '' : label, lw), fg: ACCENT, at: BOLD }, ...l]);
}
/** Items laid out left to right, wrapping, at most `max` lines; what doesn't fit becomes "+N more". */
function flow(items, w, max, gap = 3) {
    const lines = [];
    let line = [];
    let len = 0;
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const iw = lineW(it);
        if (len && len + gap + iw > w) {
            if (lines.length + 1 >= max) {
                const more = ` +${items.length - i} more`;
                if (len + cells(more) <= w)
                    line.push({ t: more, fg: C.gray, at: 0 });
                lines.push(line);
                return lines;
            }
            lines.push(line);
            line = [];
            len = 0;
        }
        if (len) {
            line.push({ t: ' '.repeat(gap), fg: -1, at: 0 });
            len += gap;
        }
        line.push(...it);
        len += iw;
    }
    if (line.length)
        lines.push(line);
    return lines.slice(0, max);
}
const DENSITY = [
    { boxed: true, gaps: true, defLines: 3, exLines: 3, optLines: 2, hints: true, rivals: 2, tries: 2 },
    { boxed: true, gaps: false, defLines: 3, exLines: 3, optLines: 2, hints: true, rivals: 2, tries: 2 },
    { boxed: false, gaps: false, defLines: 3, exLines: 2, optLines: 2, hints: true, rivals: 1, tries: 1 },
    { boxed: false, gaps: false, defLines: 2, exLines: 2, optLines: 1, hints: false, rivals: 1, tries: 1 },
    { boxed: false, gaps: false, defLines: 2, exLines: 1, optLines: 1, hints: false, rivals: 0, tries: 1 },
    { boxed: false, gaps: false, defLines: 1, exLines: 1, optLines: 1, hints: false, rivals: 0, tries: 1 },
];
const GAP = { h: 1, draw: () => undefined };
function stack(blks, gaps) {
    const out = [];
    for (const b of blks) {
        if (!b)
            continue;
        if (gaps && out.length)
            out.push(GAP);
        out.push(b);
    }
    return out;
}
const height = (blks) => blks.reduce((n, b) => n + b.h, 0);
/** Draw blocks top to bottom from row `y0`, centred in the `room` rows below it. */
function place(blks, y0, room) {
    let y = y0 + Math.max(0, (room - height(blks)) >> 1);
    for (const b of blks) {
        b.draw(y);
        y += b.h;
    }
}
// ---- client ----
class LexiconClient {
    sel = 0; // pick modes: the highlighted answer
    round = -1;
    noteN = -1;
    noteAt = -1e9;
    // ---- who is who ----
    mine(v, ctx) {
        return ctx.me === null ? undefined : v.ps.find((r) => r.s === ctx.me);
    }
    name(v, ctx, slot) {
        const row = v.ps.find((r) => r.s === slot);
        return clean(row?.nk ?? ctx.nick(slot), 32);
    }
    /** Still working on this word: in the round, not done, passed or answered. */
    playing(v, me) {
        return !!me && v.ph === 'play' && !(me.f & (F_DONE | F_MISS | F_PASS | F_PICKED | F_LEFT | F_WAIT)) && v.me?.pk === undefined;
    }
    sync(v, ctx) {
        if (v.r !== this.round) {
            this.round = v.r;
            this.sel = 0;
        }
        const n = v.me?.nt?.[0] ?? 0;
        if (n !== this.noteN) {
            if (this.noteN >= 0 && n > this.noteN)
                this.noteAt = ctx.now;
            this.noteN = n;
        }
        // Keep the highlight off answers a hint dropped.
        const cut = new Set(v.cut ?? []);
        const n4 = v.op?.length ?? 0;
        for (let k = 0; k < n4 && cut.has(this.sel); k++)
            this.sel = (this.sel + 1) % n4;
    }
    // ---- input ----
    prompt(frame, ctx) {
        const v = readView(frame);
        if (!v || v.md !== 'type' || !this.playing(v, this.mine(v, ctx)))
            return null;
        return 'find the word';
    }
    promptMax() {
        return MAX_GUESS;
    }
    submit(text, frame, ctx) {
        const t = text.trim().toLowerCase();
        if (t === '?' || t === '/hint')
            return { a: 'h' };
        if (t === '/pass' || t === '/skip') {
            const v = readView(frame);
            return v && this.playing(v, this.mine(v, ctx)) ? { a: 'x' } : undefined;
        }
        return { a: 'g', w: text.slice(0, MAX_GUESS * 2) };
    }
    key(k, frame, ctx) {
        const v = readView(frame);
        if (!v)
            return undefined;
        this.sync(v, ctx);
        if (k.ctrl || k.meta)
            return undefined;
        const me = this.mine(v, ctx);
        if (v.ph === 'reveal') {
            if ((k.name === 'enter' || k.name === 'space') && me && !(me.f & (F_READY | F_LEFT)))
                return { a: 'n' };
            return undefined;
        }
        // Typing goes through the prompt box; everything else (Tab, Esc) is the screen's.
        if (v.md === 'type' || !this.playing(v, me))
            return undefined;
        const n = v.op?.length ?? 0;
        if (!n)
            return undefined;
        const cut = new Set(v.cut ?? []);
        if (k.name === '?' || k.name === 'h')
            return { a: 'h' };
        if (/^[1-4]$/.test(k.name)) {
            const i = Number(k.name) - 1;
            return i < n && !cut.has(i) ? { a: 'p', i } : null;
        }
        const step = (d) => {
            for (let t = 0; t < n; t++) {
                this.sel = (this.sel + d + n) % n;
                if (!cut.has(this.sel))
                    break;
            }
            return null;
        };
        const grid = v.md === 'pick';
        switch (k.name) {
            case 'up':
            case 'w':
            case 'k':
                return step(grid ? -2 : -1);
            case 'down':
            case 's':
            case 'j':
                return step(grid ? 2 : 1);
            case 'left':
            case 'a':
                return step(-1);
            case 'right':
            case 'd':
            case 'l':
                return step(1);
            case 'enter':
            case 'space':
                return cut.has(this.sel) ? null : { a: 'p', i: this.sel };
            default:
                return undefined;
        }
    }
    // ---- size ----
    measure(frame, aw, ah) {
        const v = readView(frame);
        if (!v || aw < MIN_W || ah < MIN_H)
            return null;
        // Compact on big screens, so the header stays close to the clue.
        return { w: Math.min(aw, MAX_W), h: Math.min(ah, MAX_H) };
    }
    need(_frame) {
        return { w: MIN_W, h: MIN_H };
    }
    // ---- text ----
    help(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return '';
        const me = this.mine(v, ctx);
        if (v.ph === 'over')
            return 'match over';
        if (v.ph === 'reveal') {
            if (me && me.f & F_READY)
                return 'ready — waiting for the others';
            return me ? `Enter ${v.r >= v.R ? 'see the results' : 'next word'}` : v.r >= v.R ? `results in ${v.t}s` : `next word in ${v.t}s`;
        }
        if (!me)
            return 'watching — you can play from the next word';
        if (me.f & F_WAIT)
            return "you're in from the next word";
        if (v.ph === 'count')
            return 'get ready — the clue is coming';
        if (me.f & F_DONE)
            return 'you found it! the others are still looking';
        if (me.f & F_PASS)
            return 'passed — the word comes at the reveal';
        if (v.me?.pk !== undefined || me.f & F_PICKED)
            return 'answer locked in — the reveal shows who was right';
        if (v.md === 'type')
            return 'type the word · Enter submit · ? hint · /pass give up';
        return '1-4 or arrows + Enter to answer · ? drops a wrong answer';
    }
    status(frame, _ctx) {
        const v = readView(frame);
        if (!v)
            return '';
        return `${v.rl ? 'rising words' : `${LEVELS[v.lv] ?? ''} words`} · ${MODE_TEXT[v.md]}`;
    }
    scoreboard(frame, ctx) {
        const v = readView(frame);
        if (!v)
            return [];
        const lines = [];
        // 24 cells beside the colour swatch: name, score, this round's points, a tag
        for (const r of [...v.ps].sort((a, b) => b.sc - a.sc || a.s - b.s)) {
            const tag = r.f & F_LEFT ? ' left' : r.f & F_WAIT ? ' next' : r.f & F_DONE ? ' √' : r.f & F_PASS ? ' pass' : r.f & F_MISS ? ' ×' : r.f & F_PICKED ? ' ·' : '';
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
        lines.push({ text: `${v.rl ? 'Rising' : (LEVELS[v.lv] ?? '')} · ${MODE_TEXT[v.md]}`.slice(0, 27), fg: C.gray });
        if (v.md === 'type')
            lines.push({ text: `+${PTS.find} find · +${PTS.speed} speed`, fg: C.gray });
        else
            lines.push({ text: `+${PTS.pick} right · +${PTS.speed / 2} speed`, fg: C.gray });
        lines.push({ text: `+${PTS.first} first · +${PTS.streak} a streak`, fg: C.gray });
        lines.push({ text: `? a hint now: −${PTS.hint}`, fg: C.gray });
        return lines;
    }
    // ---- drawing ----
    draw(s, frame, ctx) {
        const v = readView(frame);
        if (!v)
            return;
        this.sync(v, ctx);
        const blink = Math.floor(ctx.now / 400) % 2 === 0;
        this.header(s, v, ctx, blink);
        if (s.h < 3 || s.w < 12)
            return;
        const cw = Math.min(s.w, MAX_W);
        const x0 = Math.max(0, (s.w - cw) >> 1);
        const room = s.h - 1;
        for (const d of DENSITY) {
            const blks = v.ph === 'count' ? this.countBlocks(s, v, ctx, x0, cw, d, room) : v.ph === 'play' ? this.playBlocks(s, v, ctx, x0, cw, d) : this.revealBlocks(s, v, ctx, x0, cw, d);
            if (height(blks) <= room || d === DENSITY[DENSITY.length - 1]) {
                place(blks, 1, room);
                return;
            }
        }
    }
    header(s, v, ctx, blink) {
        const label = v.ph === 'over' ? ' MATCH OVER ' : v.ph === 'count' ? ` WORD ${v.r} OF ${v.R} · GET READY ` : ` WORD ${v.r} OF ${v.R} `;
        let x = s.text(0, 0, label, C.black, v.ph === 'count' ? C.byellow : ACCENT, BOLD) + 1;
        const lvName = (LEVELS[v.lv] ?? '').toUpperCase();
        if (s.w - x > 30)
            x += s.text(x, 0, lvName, LEVEL_FG[v.lv] ?? C.bwhite, -1, BOLD) + 1;
        // the clock, right-aligned
        let right = s.w;
        if (v.ph === 'play') {
            const secs = mmss(v.t);
            const bw = Math.max(4, Math.min(16, Math.floor(s.w / 6)));
            const full = Math.max(0, Math.min(bw, Math.round((bw * v.t) / v.T)));
            const tc = v.t <= 5 ? C.bred : v.t * 3 <= v.T ? C.byellow : C.bgreen;
            right = s.w - bw - cells(secs) - 1;
            s.text(right, 0, '█'.repeat(full), tc);
            s.text(right + full, 0, '░'.repeat(bw - full), C.gray);
            s.text(s.w - cells(secs), 0, secs, v.t <= 5 && blink ? C.bred : C.bwhite, -1, BOLD);
            const me = this.mine(v, ctx);
            const wv = v.me?.wv ?? 0;
            if (wv && this.playing(v, me)) {
                const w = `worth ${wv}`;
                if (right - cells(w) - 2 > x) {
                    right -= cells(w) + 2;
                    s.text(right, 0, w, C.bwhite, -1, BOLD);
                }
            }
        }
        else if (v.ph !== 'over') {
            const t = v.ph === 'count' ? `go in ${v.t}` : v.r >= v.R ? `results in ${v.t}s` : `next word in ${v.t}s`;
            right = s.w - cells(t);
            s.text(right, 0, t, v.ph === 'count' ? C.byellow : C.gray, -1, BOLD);
        }
        // the way this word is played, in the middle
        const what = v.ph === 'reveal' || v.ph === 'over' ? '' : MODE_TEXT[v.md];
        const roomW = right - x - 2;
        if (what && roomW >= cells(what))
            s.text(x + ((roomW - cells(what)) >> 1), 0, what, C.gray);
    }
    // ---- the countdown ----
    countBlocks(s, v, ctx, x0, cw, d, room) {
        const n = String(Math.max(1, v.t));
        const big = room >= 16 && d.gaps;
        const bh = big ? 5 : 3;
        const lv = LEVELS[v.lv] ?? '';
        const lvFg = LEVEL_FG[v.lv] ?? C.bwhite;
        const how = {
            type: 'read the meaning and the sentence, then type the word they describe',
            pick: 'read the meaning and the sentence, then pick the word from four',
            meaning: 'read the word and how it is used, then pick what it means',
        };
        const tips = {
            type: 'Enter submits · ? + Enter takes a hint (−20) · /pass gives up',
            pick: '1-4, or arrows and Enter, to answer · ? drops a wrong one (−20)',
            meaning: '1-4, or arrows and Enter, to answer · ? gives a hint (−20)',
        };
        const me = this.mine(v, ctx);
        const blks = [
            { h: 1, draw: (y) => s.center(y, `WORD ${v.r} OF ${v.R}`, C.bwhite, -1, BOLD, x0, cw) },
            { h: bh, draw: (y) => bigText(s, x0 + ((cw - bigWidth(n, big ? 'big' : 'half')) >> 1), y, n, C.byellow, big ? 'big' : 'half') },
            {
                h: 1,
                draw: (y) => {
                    const parts = v.rl
                        ? [{ t: 'rising words · this one is ', fg: C.gray, at: 0 }, { t: lv.toUpperCase(), fg: lvFg, at: BOLD }]
                        : [{ t: `${lv.toUpperCase()} WORDS`, fg: lvFg, at: BOLD }];
                    drawLine(s, x0 + Math.max(0, (cw - lineW(parts)) >> 1), y, parts, cw);
                },
            },
        ];
        for (const l of wrapRich([{ t: how[v.md], fg: C.bwhite, at: 0 }], cw, 2))
            blks.push({ h: 1, draw: (y) => drawLine(s, x0 + Math.max(0, (cw - lineW(l)) >> 1), y, l) });
        if (me && !(me.f & F_WAIT))
            blks.push({ h: 1, draw: (y) => s.center(y, fit(tips[v.md], cw), C.gray, -1, 0, x0, cw) });
        else
            blks.push({ h: 1, draw: (y) => s.center(y, me ? "you're in from the next word" : 'watching — you can play from the next match', C.byellow, -1, 0, x0, cw) });
        return stack(blks, d.gaps);
    }
    // ---- playing ----
    card(s, title, body, wait, x0, cw, boxed) {
        const lines = body ?? [[{ t: wait, fg: C.gray, at: 0 }]];
        const h = lines.length + (boxed ? 2 : 1);
        return {
            h,
            draw: (y) => {
                if (boxed) {
                    s.box(x0, y, cw, h, C.gray, -1, 'single');
                    drawLine(s, x0 + 2, y, [{ t: ' ', fg: -1, at: 0 }, ...title, { t: ' ', fg: -1, at: 0 }], cw - 4);
                    lines.forEach((l, i) => drawLine(s, x0 + 2, y + 1 + i, l, cw - 4));
                }
                else {
                    drawLine(s, x0, y, title, cw);
                    lines.forEach((l, i) => drawLine(s, x0 + 2, y + 1 + i, l, cw - 2));
                }
            },
        };
    }
    /** When a clue still to come arrives, for a placeholder. */
    comes(v, step) {
        const at = (v.hk ?? []).indexOf(step);
        const hl = v.hl ?? 0;
        if (at < 0)
            return '';
        if (at === hl && v.nx !== undefined)
            return `comes as a hint in ${v.nx}s`;
        return 'comes as a hint';
    }
    playBlocks(s, v, ctx, x0, cw, d) {
        const me = this.mine(v, ctx);
        const inner = cw - (d.boxed ? 4 : 2);
        const blks = [];
        const pos = v.pos ?? '';
        if (v.md === 'meaning') {
            blks.push(this.wordBlk(s, v.wd ?? '', pos, x0, cw, d.gaps, C.bwhite));
        }
        else {
            const title = [{ t: 'MEANING', fg: ACCENT, at: BOLD }, { t: pos ? ` · ${pos}` : '', fg: C.gray, at: 0 }];
            const body = v.df ? wrapRich([{ t: v.df, fg: C.bwhite, at: BOLD }], inner, d.defLines) : null;
            blks.push(this.card(s, title, body, this.comes(v, 'def'), x0, cw, d.boxed));
        }
        const exAt = (v.hk ?? []).indexOf('ex');
        if (v.ex || exAt >= 0) {
            const hi = v.md === 'meaning' ? C.bcyan : C.byellow;
            const body = v.ex ? wrapRich(sentence(v.ex, C.white, hi, BOLD | (v.md === 'meaning' ? UNDERLINE : 0)), inner, d.exLines) : null;
            blks.push(this.card(s, [{ t: 'IN A SENTENCE', fg: ACCENT, at: BOLD }], body, this.comes(v, 'ex'), x0, cw, d.boxed));
        }
        if (v.md === 'type')
            blks.push(this.patternBlk(s, v, me, x0, cw, ctx));
        else
            blks.push(this.optionsBlk(s, v, me, x0, cw, d, ctx));
        const extra = this.kinBlk(s, v, x0, cw);
        const hints = d.hints ? this.hintsBlk(s, v, me, x0, cw) : null;
        const mine = this.statusBlk(s, v, me, x0, cw, d.tries, ctx);
        const rivals = d.rivals ? this.rivalsBlk(s, v, ctx, x0, cw, d.rivals) : null;
        const out = stack(blks, d.gaps);
        // The small print sits close together under the clues.
        const tail = [extra, hints, mine, rivals].filter((b) => !!b);
        if (tail.length && d.gaps)
            out.push(GAP);
        out.push(...tail);
        return out;
    }
    /** The word in big letters if it fits, with its part of speech. */
    wordBlk(s, word, pos, x0, cw, big, fg) {
        const W = word.toUpperCase();
        const fits = big && W.length > 0 && bigWidth(W, 'half') <= cw;
        return {
            h: (fits ? 3 : 1) + (pos ? 1 : 0),
            draw: (y) => {
                if (fits)
                    bigText(s, x0 + ((cw - bigWidth(W, 'half')) >> 1), y, W, fg, 'half');
                else
                    s.center(y, fit([...W].join(' '), cw), fg, -1, BOLD, x0, cw);
                if (pos)
                    s.center(y + (fits ? 3 : 1), pos, C.gray, -1, 0, x0, cw);
            },
        };
    }
    /** The letters of the word: hinted ones on tiles, the rest as gaps. Your find shows in full. */
    patternBlk(s, v, me, x0, cw, ctx) {
        const found = !!me && !!(me.f & F_DONE) && !!v.wd;
        const pt = found ? v.wd : (v.pt ?? '');
        const n = pt.length;
        const label = found ? 'you found it!' : `${n} letters`;
        const wide = n * 4 - 1 + 3 + cells(label) <= cw;
        const tilesW = wide ? n * 4 - 1 : n * 2 - 1;
        return {
            h: 1,
            draw: (y) => {
                let x = x0 + Math.max(0, (cw - tilesW - 3 - cells(label)) >> 1);
                for (let i = 0; i < n; i++) {
                    const ch = pt[i];
                    const open = ch !== '_';
                    const L = open ? ch.toUpperCase() : '_';
                    if (wide) {
                        if (open && ctx.color)
                            s.text(x, y, ` ${L} `, C.black, found ? C.bgreen : ACCENT, BOLD);
                        else if (open)
                            s.text(x, y, ` ${L} `, -1, -1, BOLD | REVERSE);
                        else
                            s.text(x, y, ` ${L} `, C.gray);
                        x += 4;
                    }
                    else {
                        s.text(x, y, L, open ? (found ? C.bgreen : ACCENT) : C.gray, -1, open ? BOLD | (ctx.color ? 0 : UNDERLINE) : 0);
                        x += 2;
                    }
                }
                s.text(x + (wide ? 2 : 2), y, label, found ? C.bgreen : C.gray, -1, found ? BOLD : 0);
            },
        };
    }
    /** The four answers: a 2x2 grid of words, or four rows of meanings. */
    optionsBlk(s, v, me, x0, cw, d, ctx) {
        const opts = v.op ?? [];
        const cut = new Set(v.cut ?? []);
        const mine = v.me?.pk;
        const live = this.playing(v, me);
        const style = (i) => {
            if (cut.has(i))
                return { fg: C.gray, bg: -1, at: DIM };
            if (mine === i)
                return ctx.color ? { fg: C.black, bg: C.bcyan, at: BOLD } : { fg: -1, bg: -1, at: BOLD | REVERSE };
            if (live && i === this.sel)
                return ctx.color ? { fg: C.black, bg: ACCENT, at: BOLD } : { fg: -1, bg: -1, at: BOLD | REVERSE };
            return { fg: C.bwhite, bg: -1, at: 0 };
        };
        const tag = (i) => (mine === i ? '  ← your answer' : cut.has(i) ? '  (ruled out)' : '');
        if (v.md === 'pick') {
            const colW = (cw - 2) >> 1;
            const grid = opts.every((o, i) => cells(o) + 4 + cells(tag(i)) <= colW);
            const rows = grid ? Math.ceil(opts.length / 2) : opts.length;
            return {
                h: rows,
                draw: (y) => {
                    opts.forEach((o, i) => {
                        const st = style(i);
                        const w = grid ? colW : cw;
                        const x = x0 + (grid ? (i % 2) * (colW + 2) : 0);
                        const yy = y + (grid ? i >> 1 : i);
                        const text = pad(` ${i + 1}  ${o}${tag(i)}`, w);
                        s.text(x, yy, fit(text, w), st.fg, st.bg, st.at);
                    });
                },
            };
        }
        // meanings: each on its own lines
        const body = opts.map((o, i) => wrapRich([{ t: o + tag(i), fg: 0, at: 0 }], cw - 5, d.optLines));
        return {
            h: body.reduce((n, l) => n + Math.max(1, l.length), 0),
            draw: (y) => {
                let yy = y;
                body.forEach((lines, i) => {
                    const st = style(i);
                    (lines.length ? lines : [[]]).forEach((l, j) => {
                        const text = l.map((p) => p.t).join('');
                        s.text(x0, yy, pad(j === 0 ? ` ${i + 1}   ${text}` : `     ${text}`, cw), st.fg, st.bg, st.at);
                        yy++;
                    });
                });
            },
        };
    }
    /** A hinted similar or opposite word. */
    kinBlk(s, v, x0, cw) {
        const parts = [];
        if (v.sy)
            parts.push({ t: 'similar word: ', fg: C.gray, at: 0 }, { t: v.sy.toUpperCase(), fg: C.bcyan, at: BOLD });
        if (v.an)
            parts.push({ t: `${parts.length ? '   ' : ''}opposite: `, fg: C.gray, at: 0 }, { t: v.an.toUpperCase(), fg: C.bcyan, at: BOLD });
        if (!parts.length)
            return null;
        return { h: 1, draw: (y) => drawLine(s, x0 + Math.max(0, (cw - lineW(parts)) >> 1), y, parts, cw) };
    }
    /** The hint ladder: what you have, what comes next and when, and how to take one now. */
    hintsBlk(s, v, me, x0, cw) {
        const steps = v.hk ?? [];
        if (!steps.length)
            return null;
        const hl = v.hl ?? 0;
        const parts = [{ t: 'HINTS ', fg: C.gray, at: BOLD }];
        steps.forEach((st, i) => {
            const label = STEP_TEXT[st];
            if (i < hl)
                parts.push({ t: ` √ ${label}`, fg: C.bgreen, at: 0 });
            else if (i === hl)
                parts.push({ t: ` ▶ ${label}${v.nx !== undefined ? ` in ${v.nx}s` : ''}`, fg: C.byellow, at: 0 });
            else
                parts.push({ t: ` · ${label}`, fg: C.gray, at: 0 });
        });
        // Too long for the line: the steps already taken shrink to ticks.
        let line = parts;
        if (lineW(line) > cw)
            line = [parts[0], ...steps.map((st, i) => (i < hl ? { t: ' √', fg: C.bgreen, at: 0 } : parts[i + 1]))];
        if (lineW(line) > cw)
            line = [...line.slice(0, -1), { t: fit(line[line.length - 1].t, Math.max(1, cw - lineW(line.slice(0, -1)))), fg: C.gray, at: 0 }];
        return { h: 1, draw: (y) => drawLine(s, x0 + Math.max(0, (cw - lineW(line)) >> 1), y, line, cw) };
    }
    /** Your own line: the latest note, your tries, or what to do. */
    statusBlk(s, v, me, x0, cw, lines, ctx) {
        const out = [];
        const nt = v.me?.nt;
        const fresh = !!nt && ctx.now - this.noteAt < NOTE_MS && ctx.now >= this.noteAt;
        const tries = (v.me?.tr ?? []).filter((t) => t[1] !== 3);
        if (!me)
            out.push([{ t: 'watching — the word comes at the reveal', fg: C.gray, at: 0 }]);
        else if (me.f & F_WAIT)
            out.push([{ t: "you're in from the next word", fg: C.byellow, at: BOLD }]);
        else if (me.f & F_DONE) {
            const st = v.me?.st ?? 0;
            out.push([{ t: `you found it! +${me.g ?? 0}${me.f & F_FIRST ? ' · first!' : ''}${st > 1 ? ` · ${st} in a row` : ''}`, fg: C.bgreen, at: BOLD }]);
        }
        else if (me.f & F_PASS)
            out.push([{ t: 'you passed — the word comes at the reveal', fg: C.byellow, at: BOLD }]);
        else if (v.me?.pk !== undefined)
            out.push([{ t: 'your answer is in — the reveal shows who was right', fg: C.bcyan, at: BOLD }]);
        else if (fresh && nt)
            out.push([{ t: nt[1], fg: NOTE_FG[nt[2]] ?? C.bwhite, at: BOLD }]);
        else {
            const more = (v.hl ?? 0) < (v.hk?.length ?? 0);
            const how = v.md === 'type' ? 'type the word below, then Enter' : `press 1-${v.op?.length ?? 4}, or arrows and Enter`;
            const ask = more ? (v.md === 'type' ? ' · ? + Enter for a hint (−20)' : ' · ? for a hint (−20)') : '';
            out.push([{ t: cells(how + ask) <= cw ? how + ask : how, fg: C.gray, at: 0 }]);
        }
        if (lines > 1 && tries.length && v.md === 'type') {
            const items = tries.map(([w, r]) => [
                { t: w, fg: r === 0 ? C.gray : TRY_FG[r], at: 0 },
                { t: ` ${TRY_MARK[r]}`, fg: TRY_FG[r], at: BOLD },
            ]);
            const l = flow([[{ t: 'tried:', fg: C.gray, at: 0 }], ...items], cw, 1, 2)[0];
            if (l)
                out.push(l);
        }
        const shown = out.slice(0, Math.max(1, lines));
        return {
            h: shown.length,
            draw: (y) => shown.forEach((l, i) => drawLine(s, x0 + Math.max(0, (cw - Math.min(cw, lineW(l))) >> 1), y + i, l, cw)),
        };
    }
    /** How the others are doing: found it (and how fast), tries, answered — never what they typed or picked. */
    rivalsBlk(s, v, ctx, x0, cw, max) {
        const others = v.ps.filter((r) => r.s !== ctx.me && !(r.f & F_LEFT));
        if (!others.length)
            return null;
        const items = others.map((r) => {
            const nm = fit(this.name(v, ctx, r.s), 14);
            const what = r.f & F_WAIT
                ? { t: ' next word', fg: C.gray, at: 0 }
                : r.f & F_DONE
                    ? { t: ` √ ${mmss(r.tm ?? 0)}`, fg: r.f & F_FIRST ? C.byellow : C.bgreen, at: BOLD }
                    : r.f & F_PASS
                        ? { t: ' passed', fg: C.gray, at: 0 }
                        : r.f & F_PICKED
                            ? { t: ' answered', fg: C.bcyan, at: 0 }
                            : v.md === 'type' && r.n
                                ? { t: ` ${r.n} ${r.n === 1 ? 'try' : 'tries'}`, fg: C.gray, at: 0 }
                                : { t: ' thinking…', fg: C.gray, at: 0 };
            return [{ t: nm, fg: seatColor(r.s), at: BOLD }, what];
        });
        const lines = flow(items, cw, max);
        return { h: lines.length, draw: (y) => lines.forEach((l, i) => drawLine(s, x0 + Math.max(0, (cw - lineW(l)) >> 1), y + i, l, cw)) };
    }
    // ---- the word card ----
    revealBlocks(s, v, ctx, x0, cw, d) {
        const rows = v.ps.filter((r) => !(r.f & F_WAIT) && !(r.f & F_LEFT && !r.g && !(r.f & (F_DONE | F_MISS))));
        const played = rows.filter((r) => r.f & (F_DONE | F_MISS));
        const got = played.filter((r) => r.f & F_DONE).length;
        const color = got ? C.bgreen : C.byellow;
        const lv = LEVELS[v.lv] ?? '';
        const blks = [];
        blks.push(this.wordBlk(s, v.wd ?? '', '', x0, cw, d.gaps || d.boxed, color));
        const info = [
            { t: v.pos ?? '', fg: C.bwhite, at: 0 },
            { t: ` · ${lv}`, fg: LEVEL_FG[v.lv] ?? C.gray, at: 0 },
            { t: v.x ? ' · the match ended early' : played.length ? ` · ${got ? `${got} of ${played.length} got it` : 'nobody got it'}` : '', fg: color, at: BOLD },
        ];
        blks.push({ h: 1, draw: (y) => drawLine(s, x0 + Math.max(0, (cw - lineW(info)) >> 1), y, info, cw) });
        const inner = cw - 2;
        const card = [];
        if (v.df)
            card.push(...labeled('meaning', [{ t: v.df, fg: C.bwhite, at: BOLD }], inner, d.defLines));
        if (v.ex)
            card.push(...labeled('example', sentence(v.ex, C.white, C.bgreen, BOLD | UNDERLINE), inner, d.exLines));
        if (d.gaps) {
            if (v.sy)
                card.push(...labeled('similar', [{ t: v.sy, fg: C.bcyan, at: 0 }], inner, 2));
            if (v.an)
                card.push(...labeled('opposite', [{ t: v.an, fg: C.bcyan, at: 0 }], inner, 1));
        }
        else if (v.sy || v.an) {
            const kin = [];
            if (v.sy)
                kin.push({ t: v.sy, fg: C.bcyan, at: 0 });
            if (v.an)
                kin.push({ t: `${v.sy ? ' · ' : ''}opposite: ${v.an}`, fg: C.bcyan, at: 0 });
            card.push(...labeled(v.sy ? 'similar' : 'opposite', v.sy ? kin : [{ t: v.an ?? '', fg: C.bcyan, at: 0 }], inner, 1));
        }
        if (card.length)
            blks.push({ h: card.length, draw: (y) => card.forEach((l, i) => drawLine(s, x0 + 1, y + i, l, inner)) });
        // who got it
        const sorted = [...rows].sort((a, b) => (b.g ?? 0) - (a.g ?? 0) || b.sc - a.sc || a.s - b.s);
        const items = sorted.map((r) => {
            const nm = r.s === ctx.me ? 'you' : fit(this.name(v, ctx, r.s), 14);
            const parts = [{ t: nm, fg: r.f & F_LEFT ? C.gray : seatColor(r.s), at: BOLD }];
            if (r.f & F_DONE)
                parts.push({ t: ` √${v.md === 'type' && r.tm !== undefined ? ` ${mmss(r.tm)}` : ''}`, fg: r.f & F_FIRST ? C.byellow : C.bgreen, at: BOLD });
            else if (r.f & F_PASS)
                parts.push({ t: ' passed', fg: C.gray, at: 0 });
            else if (r.f & F_MISS) {
                const wrong = v.md === 'pick' && r.pk !== undefined ? v.op?.[r.pk] : undefined;
                parts.push({ t: wrong ? ` × ${wrong}` : ' ×', fg: C.bred, at: 0 });
            }
            if (r.g)
                parts.push({ t: ` +${r.g}`, fg: C.bwhite, at: BOLD });
            if (r.f & F_READY)
                parts.push({ t: ' ·ready', fg: C.gray, at: 0 });
            return parts;
        });
        const res = flow(items, cw, d.gaps ? 3 : d.rivals ? 2 : 1);
        if (res.length)
            blks.push({ h: res.length, draw: (y) => res.forEach((l, i) => drawLine(s, x0 + Math.max(0, (cw - lineW(l)) >> 1), y + i, l, cw)) });
        const me = this.mine(v, ctx);
        if (v.ph === 'reveal' && me) {
            const humans = v.ps.filter((r) => !(r.f & F_LEFT) && !ctx.players.find((p) => p.slot === r.s)?.bot);
            const ready = humans.filter((r) => r.f & F_READY).length;
            const txtLine = me.f & F_READY ? `ready · waiting for ${humans.length - ready} more` : `press Enter when you're ready${humans.length > 1 ? ` · ${ready} of ${humans.length} ready` : ''}`;
            blks.push({ h: 1, draw: (y) => s.center(y, fit(txtLine, cw), me.f & F_READY ? C.gray : C.byellow, -1, BOLD, x0, cw) });
        }
        return stack(blks, d.gaps);
    }
}
export const lexiconGame = {
    id: 'lexicon',
    title: 'Lexicon',
    tag: 'read the meaning, find the word — and learn it for keeps',
    genre: 'party',
    min: MIN_PLAYERS,
    max: MAX_PLAYERS,
    bots: true,
    accent: ACCENT,
    about: 'A vocabulary race: read what a secret word means and a sentence with a gap, then type the word, pick it from four, or see a word and pick its meaning. Nearly 3,000 real English words in four levels. Hints unlock as the clock runs, near misses get a nudge, and every round ends on a word card. Play solo with bots or race the room.',
    controls: [
        'type the word · Enter submit · ? + Enter a hint (−20) · /pass give up',
        'pick modes: 1-4, or arrows and Enter · ? drops a wrong answer (−20)',
        'word card: Enter when ready · Tab chat · Esc leave',
    ],
    art: [
        '┌─ MEANING · adjective ────────────┐',
        '│ seeming to be everywhere at once │',
        '└──────────────────────────────────┘',
        ' U  B  I  Q  U  I  T  O  U  S   √',
    ],
    settings: [
        // Choice labels stay within the 80-column lobby's value column, arrows included.
        { key: 'mode', label: 'Play', choices: [{ v: 'type', label: 'Type the word' }, { v: 'pick', label: 'Pick the word' }, { v: 'meaning', label: 'Pick the meaning' }, { v: 'mix', label: 'Mix all three' }] },
        {
            key: 'level',
            label: 'Words',
            choices: [{ v: 'rising', label: 'Rising' }, { v: 'everyday', label: 'Everyday' }, { v: 'intermediate', label: 'Intermediate' }, { v: 'advanced', label: 'Advanced' }, { v: 'expert', label: 'Expert' }],
        },
        { key: 'clue', label: 'Clue', choices: [{ v: 'both', label: 'Both at once' }, { v: 'meaning', label: 'Meaning first' }, { v: 'sentence', label: 'Sentence first' }] },
        { key: 'rounds', label: 'Rounds', choices: [{ v: 10, label: '10 words' }, { v: 15, label: '15 words' }, { v: 20, label: '20 words' }] },
        { key: 'time', label: 'Time', choices: [{ v: 30, label: '30s a word' }, { v: 45, label: '45s a word' }, { v: 60, label: '60s a word' }, { v: 90, label: '90s a word' }], def: 1 },
        { key: 'bots', label: 'Bots', choices: [{ v: 'easy', label: 'Easy' }, { v: 'normal', label: 'Normal' }, { v: 'hard', label: 'Hard' }], def: 1 },
    ],
    create: (ctx) => new LexiconGame(ctx),
    client: () => new LexiconClient(),
};
