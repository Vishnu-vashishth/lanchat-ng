import { BOLD, C, REVERSE, clean, fit, seatColor } from './term/canvas.js';
import { bigText } from './term/font.js';
// BLOCK BATTLE — a falling-block versus battle. Everyone plays their own
// 10x20 well at the same time, with the same run of pieces (seven-piece bags
// dealt from the table's seed). Clearing two, three or four lines at once, or
// clearing with several pieces in a row, throws junk at a rival: grey rows
// with one gap that push their stack up from below. Your own clears cancel
// junk that is still on its way to you. Top out and you are knocked out; the
// last stack standing takes the round, first to N rounds takes the match.
// Gravity speeds up as a round goes on, and after a couple of minutes the
// floor starts rising under everyone, so no round can last forever.
//
// The host runs everything. An input moves the piece the moment it arrives
// and the next frame goes out at once, so a move never waits for a gravity
// step. A frame carries each stack as a short digit string (the empty rows at
// the top are left out) and each falling piece as four numbers; the client
// works out the ghost itself from the same collision code.
const TICK = 50;
const SEC = 1000 / TICK;
const W = 10; // columns
const VIS = 20; // visible rows
const HID = 3; // hidden rows above the visible well (spawn room and overflow)
const H = VIS + HID;
const LOCK = Math.round(0.5 * SEC); // a piece resting on something locks after this long
const MAX_RESETS = 15; // moves and turns that may restart the lock delay
const JUNK_DELAY = Math.round(0.5 * SEC); // time to cancel junk before it can land
const JUNK_CAP = 8; // junk rows that land per piece; the rest keeps waiting
const MAX_PENDING = 60;
const NEXT = 5; // pieces in the preview queue
const EV_T = Math.round(1.6 * SEC); // how long a clear or a knockout stays in the view
const LEVEL_EVERY = 20 * SEC;
const MAX_LEVEL = 15;
const ALL_CLEAR = 5; // bonus junk for emptying the well
const MAX_INPUTS = 40; // per seat per tick: far beyond any human, cheap to honour
const MAX_DROPS = 3;
const BASE = [0, 0, 1, 2, 4]; // junk for 0..4 lines
// cell kinds: 0 empty, 1-7 pieces, then junk and the rising floor
const I = 1;
const O = 4;
const JUNK = 8;
const FLOOR = 9;
// The seven pieces in spawn orientation, inside the box they turn in.
const SHAPES = [
    [0, []],
    [4, [[0, 1], [1, 1], [2, 1], [3, 1]]], // I
    [3, [[0, 0], [0, 1], [1, 1], [2, 1]]], // J
    [3, [[2, 0], [0, 1], [1, 1], [2, 1]]], // L
    [2, [[0, 0], [1, 0], [0, 1], [1, 1]]], // O
    [3, [[1, 0], [2, 0], [0, 1], [1, 1]]], // S
    [3, [[1, 0], [0, 1], [1, 1], [2, 1]]], // T
    [3, [[0, 0], [1, 0], [1, 1], [2, 1]]], // Z
];
/** CELLS[kind][turn] = x0, y0, x1, y1, ... offsets in the box (y grows downward). */
const CELLS = SHAPES.map(([n, base]) => {
    const out = [];
    let cur = base.map(([x, y]) => [x, y]);
    for (let r = 0; r < 4; r++) {
        out.push(Int8Array.from(cur.flat()));
        cur = cur.map(([x, y]) => [n - 1 - y, x]); // a quarter turn clockwise
    }
    return out;
});
const K3_CW = [
    [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
];
const K3_CCW = [
    [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
];
const K4_CW = [
    [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
];
const K4_CCW = [
    [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
];
/** Does piece `k` in turn `r` with its box at (x, y) sit inside the well on empty cells? */
function fits(b, k, r, x, y) {
    const c = CELLS[k]?.[r];
    if (!c || c.length !== 8)
        return false;
    for (let i = 0; i < 8; i += 2) {
        const cx = x + c[i];
        const cy = y + c[i + 1];
        if (cx < 0 || cx >= W || cy < 0 || cy >= H || b[cy * W + cx])
            return false;
    }
    return true;
}
/** A turn with wall kicks: the new [turn, x, y], or null when every kick is blocked. */
function turned(b, k, r, x, y, dir) {
    if (k === O || k < 1 || k > 7)
        return null;
    const table = k === I ? (dir > 0 ? K4_CW : K4_CCW) : dir > 0 ? K3_CW : K3_CCW;
    const nr = (r + dir + 4) & 3;
    for (const [dx, dy] of table[r & 3])
        if (fits(b, k, nr, x + dx, y + dy))
            return [nr, x + dx, y + dy];
    return null;
}
/** Where a piece comes to rest if dropped straight down. */
function landing(b, k, r, x, y) {
    while (fits(b, k, r, x, y + 1))
        y++;
    return y;
}
/** Spawn box position: centered, with the piece in the top visible rows. */
function spawnAt(k) {
    return [k === O ? 4 : 3, k === I ? HID - 1 : HID];
}
/** Remove full rows (the rising floor never clears); returns the rows removed, before the drop. */
function clearRows(b) {
    const full = [];
    for (let y = 0; y < H; y++) {
        if (b[y * W] === FLOOR)
            continue;
        let n = 0;
        for (let x = 0; x < W; x++)
            if (b[y * W + x])
                n++;
        if (n === W)
            full.push(y);
    }
    if (!full.length)
        return full;
    let dst = H - 1;
    for (let y = H - 1; y >= 0; y--) {
        if (full.includes(y))
            continue;
        if (dst !== y)
            b.copyWithin(dst * W, y * W, y * W + W);
        dst--;
    }
    b.fill(0, 0, (dst + 1) * W);
    return full;
}
/** Junk for a clear: lines, the combo chain (2 = second clear in a row), back-to-back, all clear. */
function attackFor(lines, combo, b2b, allClear) {
    const chain = combo < 2 ? 0 : combo < 4 ? 1 : combo < 6 ? 2 : combo < 8 ? 3 : combo < 10 ? 4 : 5;
    return (BASE[lines] ?? 0) + (lines ? chain : 0) + (b2b ? 1 : 0) + (allClear ? ALL_CLEAR : 0);
}
/** Seconds per row at a speed level: one second at level 1, a blur by level 15. */
function secondsPerRow(level) {
    return Math.pow(0.8 - (level - 1) * 0.007, level - 1);
}
// Row layout of BlocksView.p
const P_SLOT = 0;
const P_ST = 1; // 0 playing, 1 knocked out, 2 left
const P_WINS = 2;
const P_KOS = 3;
const P_LINES = 4;
const P_SENT = 5;
const P_PEND = 6;
const P_READY = 7;
const P_TGT = 8;
const P_COMBO = 9;
const P_B2B = 10;
const P_PC = 11;
const P_PR = 12;
const P_PX = 13;
const P_PY = 14;
const P_HOLD = 15;
const P_HELD = 16;
const P_EID = 17;
const P_ELN = 18;
const P_ECB = 19;
const P_EFL = 20;
const P_ESN = 21;
const P_ETG = 22;
const P_EBK = 23;
const P_ERM = 24;
const P_KID = 25;
const P_KVC = 26;
const P_KBY = 27;
const P_PLACE = 28;
const BOT_PPS = [0.8, 1.5, 2.5]; // pieces per second by skill
const MISPLAY = [0.12, 0.06, 0.02]; // how often a bot picks a worse spot on purpose
const MISPICK = [3, 3, 2]; // a misplay takes one of the next best this many
const TURNS = [[], [5], [6], [5, 5]];
class BlocksGame {
    ctx;
    tickMs = TICK;
    done = false;
    seats;
    rng;
    target;
    aim; // 0 random, 1 leader, 2 payback
    skill;
    sdTicks;
    phase = 'count';
    phaseT = 3 * SEC;
    round = 1;
    roundT = 0;
    seq = [];
    sdAt = 0;
    sd = false;
    sdNext = 0;
    sdRows = 0;
    fast = false;
    ending = false;
    banner = '';
    bannerT = 0;
    evSeq = 0;
    scratch = new Uint8Array(W * H);
    hs = new Int8Array(W);
    constructor(ctx) {
        this.ctx = ctx;
        const st = ctx.settings;
        this.rng = ctx.rng;
        this.target = st.wins === 1 || st.wins === 5 ? st.wins : 3;
        this.aim = st.target === 'leader' ? 1 : st.target === 'payback' ? 2 : 0;
        this.skill = st.bots === 'easy' ? 0 : st.bots === 'hard' ? 2 : 1;
        this.sdTicks = (st.sudden === 90 || st.sudden === 180 ? st.sudden : 120) * SEC;
        this.seats = ctx.players.map((p) => ({
            slot: p.slot,
            nick: p.nick,
            bot: p.bot,
            out: false,
            alive: false,
            board: new Uint8Array(W * H),
            piece: 0,
            rot: 0,
            x: 0,
            y: 0,
            lowest: 0,
            lockT: 0,
            resets: 0,
            acc: 0,
            hold: 0,
            held: false,
            idx: 0,
            combo: 0,
            b2b: false,
            incoming: [],
            target: -1,
            lastHit: -1,
            payback: -1,
            koBy: -1,
            place: 0,
            pop: { id: 0, lines: 0, combo: 0, flags: 0, sent: 0, to: -1, blocked: 0, rows: 0, t: 0 },
            ko: { id: 0, victim: -1, t: 0 },
            plan: null,
            inputs: 0,
            drops: 0,
            enc: '',
            dirty: true,
            wins: 0,
            kos: 0,
            lines: 0,
            sent: 0,
            got: 0,
            blocked: 0,
            quads: 0,
            bestCombo: 0,
            allClears: 0,
            pieces: 0,
            liveT: 0,
        }));
        this.newRound();
    }
    // ---- rounds ----
    newRound() {
        this.seq = [];
        this.roundT = 0;
        this.sdAt = this.sdTicks;
        this.sd = false;
        this.sdNext = 0;
        this.sdRows = 0;
        this.fast = false;
        for (const s of this.seats) {
            s.board.fill(0);
            Object.assign(s, {
                alive: !s.out,
                piece: 0,
                hold: 0,
                held: false,
                idx: 0,
                combo: 0,
                b2b: false,
                incoming: [],
                lastHit: -1,
                payback: -1,
                koBy: -1,
                place: 0,
                plan: null,
                acc: 0,
                dirty: true,
            });
            s.pop.t = 0;
            s.ko.t = 0;
        }
        for (const s of this.seats)
            s.target = s.alive ? this.randomTarget(s) : -1;
        this.banner = `ROUND ${this.round}`;
        this.ensure(NEXT + 1);
    }
    startPlay() {
        this.phase = 'play';
        this.banner = 'GO!';
        this.bannerT = SEC;
        for (const s of this.seats)
            if (s.alive)
                this.spawn(s, this.deal(s));
    }
    endRound(w) {
        if (w) {
            w.wins++;
            w.place = 1;
            this.banner = `${w.nick.toUpperCase()} WINS ROUND ${this.round}`;
            this.ctx.feed(`${w.nick} wins round ${this.round} (${w.wins}/${this.target})`, w.slot);
        }
        else {
            this.banner = `ROUND ${this.round} IS A DRAW`;
            this.ctx.feed(`round ${this.round}: nobody is left standing`);
        }
        this.bannerT = 0;
        this.phase = 'round';
        this.phaseT = Math.round(3.5 * SEC);
    }
    afterRound() {
        if (this.ending || this.seats.some((s) => s.wins >= this.target) || this.round >= this.target * 3) {
            const best = this.standings()[0];
            if (best && !this.ending)
                this.banner = `${best.nick.toUpperCase()} TAKES THE MATCH`;
            this.phase = 'over';
            this.done = true;
            return;
        }
        this.round++;
        this.newRound();
        this.phase = 'count';
        this.phaseT = 3 * SEC;
    }
    // ---- the piece sequence ----
    /** The round's shared run of pieces: shuffled bags of all seven, as long as anyone needs. */
    ensure(n) {
        while (this.seq.length < n)
            this.seq.push(...this.rng.shuffle([1, 2, 3, 4, 5, 6, 7]));
    }
    deal(s) {
        this.ensure(s.idx + NEXT + 1);
        return this.seq[s.idx++];
    }
    /** The next pieces a seat will get. Read-only: dealing keeps NEXT pieces ready, so a view never draws from the seed. */
    queue(s) {
        return this.seq.slice(s.idx, s.idx + NEXT);
    }
    // ---- inputs ----
    input(slot, data) {
        const s = this.seats.find((x) => x.slot === slot);
        if (!s || s.bot || s.out || !s.alive || this.phase !== 'play' || !s.piece)
            return;
        if (!data || typeof data !== 'object' || Array.isArray(data))
            return;
        const k = data.k;
        if (typeof k !== 'number' || !Number.isInteger(k) || k < 1 || k > 7)
            return;
        if (++s.inputs > MAX_INPUTS)
            return;
        if (k === 4 && ++s.drops > MAX_DROPS)
            return;
        this.act(s, k);
    }
    drop(slot) {
        const s = this.seats.find((x) => x.slot === slot);
        if (!s || s.out)
            return;
        const wasIn = s.alive && this.phase === 'play';
        s.out = true;
        s.plan = null;
        if (wasIn) {
            this.knockOut(s, false);
            this.ctx.feed(`${s.nick} left — knocked out`, s.slot);
        }
        else {
            s.alive = false;
            s.piece = 0;
        }
        for (const o of this.seats)
            if (o.target === s.slot)
                o.target = this.randomTarget(o);
    }
    /** One move by a player or a bot; true when it did something. */
    act(s, a) {
        if (!s.piece)
            return false;
        switch (a) {
            case 1:
            case 2: {
                const dx = a === 1 ? -1 : 1;
                if (!fits(s.board, s.piece, s.rot, s.x + dx, s.y))
                    return false;
                s.x += dx;
                this.moved(s);
                return true;
            }
            case 3:
                if (!fits(s.board, s.piece, s.rot, s.x, s.y + 1))
                    return false;
                s.y++;
                s.acc = 0;
                this.lowered(s);
                return true;
            case 4:
                s.y = landing(s.board, s.piece, s.rot, s.x, s.y);
                this.lock(s);
                return true;
            case 5:
            case 6: {
                const t = turned(s.board, s.piece, s.rot, s.x, s.y, a === 5 ? 1 : -1);
                if (!t)
                    return false;
                [s.rot, s.x, s.y] = t;
                this.moved(s);
                return true;
            }
            case 7:
                return this.holdPiece(s);
            default:
                return false;
        }
    }
    /** A move or turn that worked: it can buy more time on the ground, up to a point. */
    moved(s) {
        this.lowered(s);
        if (s.lockT > 0 || !fits(s.board, s.piece, s.rot, s.x, s.y + 1)) {
            if (s.resets < MAX_RESETS) {
                s.lockT = 0;
                s.resets++;
            }
        }
    }
    /** Reaching a new deepest row refills the lock delay and its resets. */
    lowered(s) {
        if (s.y > s.lowest) {
            s.lowest = s.y;
            s.lockT = 0;
            s.resets = 0;
        }
    }
    holdPiece(s) {
        if (!s.piece || s.held)
            return false;
        const cur = s.piece;
        const next = s.hold || this.deal(s);
        s.hold = cur;
        this.spawn(s, next);
        s.held = true;
        return true;
    }
    spawn(s, k) {
        const [x, y0] = spawnAt(k);
        for (let dy = 0; dy <= 2; dy++) {
            if (!fits(s.board, k, 0, x, y0 - dy))
                continue;
            Object.assign(s, { piece: k, rot: 0, x, y: y0 - dy, lowest: y0 - dy, lockT: 0, resets: 0, acc: 0 });
            return;
        }
        s.piece = 0;
        this.knockOut(s, true); // nowhere to put the next piece
    }
    // ---- locking, clears and junk ----
    lock(s) {
        const k = s.piece;
        const c = CELLS[k][s.rot];
        let hidden = true;
        for (let i = 0; i < 8; i += 2) {
            const y = s.y + c[i + 1];
            s.board[y * W + s.x + c[i]] = k;
            if (y >= HID)
                hidden = false;
        }
        s.piece = 0;
        s.plan = null;
        s.held = false;
        s.pieces++;
        s.dirty = true;
        const rows = clearRows(s.board);
        if (!rows.length && hidden) {
            this.knockOut(s, true); // locked entirely above the well
            return;
        }
        if (rows.length)
            this.cleared(s, rows);
        else {
            s.combo = 0;
            this.takeJunk(s);
            if (!s.alive)
                return;
        }
        this.spawn(s, this.deal(s));
    }
    cleared(s, rows) {
        const n = rows.length;
        s.combo++;
        const b2b = n === 4 && s.b2b;
        s.b2b = n === 4;
        const allClear = s.board.every((v) => v === 0);
        let atk = attackFor(n, s.combo, b2b, allClear);
        s.lines += n;
        if (n === 4)
            s.quads++;
        if (allClear)
            s.allClears++;
        s.bestCombo = Math.max(s.bestCombo, s.combo);
        // Your own clears cancel junk on its way to you first.
        let blocked = 0;
        while (atk > 0 && s.incoming.length) {
            const j = s.incoming[0];
            const k = Math.min(j.n, atk);
            j.n -= k;
            atk -= k;
            blocked += k;
            if (j.n <= 0)
                s.incoming.shift();
        }
        s.blocked += blocked;
        let to = -1;
        if (atk > 0)
            to = this.send(s, atk);
        let mask = 0;
        for (const y of rows)
            if (y >= HID)
                mask |= 1 << (y - HID);
        s.pop = { id: ++this.evSeq, lines: n, combo: s.combo, flags: (b2b ? 1 : 0) | (allClear ? 2 : 0), sent: to >= 0 ? atk : 0, to, blocked, rows: mask, t: EV_T };
        if (allClear)
            this.ctx.feed(`${s.nick} cleared the whole well!`, s.slot);
        else if (b2b)
            this.ctx.feed(`${s.nick}: back-to-back quads`, s.slot);
        else if (s.combo === 6)
            this.ctx.feed(`${s.nick} is on a ×6 combo`, s.slot);
    }
    /** Throw junk at this seat's target; returns who got it (-1 nobody). */
    send(s, n) {
        if (this.aim === 0 && !this.living(s.target, s))
            s.target = this.randomTarget(s);
        const t = this.seats.find((o) => o.slot === s.target && o !== s && o.alive && !o.out);
        if (!t)
            return -1;
        const pending = t.incoming.reduce((a, j) => a + j.n, 0);
        const k = Math.min(n, MAX_PENDING - pending);
        if (k > 0)
            t.incoming.push({ n: k, hole: this.rng.int(W), from: s.slot, t: JUNK_DELAY });
        t.lastHit = s.slot;
        t.payback = s.slot;
        t.got += n;
        s.sent += n;
        if (this.aim === 0)
            s.target = this.randomTarget(s); // the next attack goes somewhere new
        return t.slot;
    }
    /** Junk whose delay is up lands under the stack, up to a cap per piece. */
    takeJunk(s) {
        let room = JUNK_CAP;
        while (room > 0 && s.incoming.length && s.incoming[0].t <= 0) {
            const j = s.incoming[0];
            const k = Math.min(j.n, room);
            if (!this.raise(s, k, j.hole, JUNK))
                return;
            j.n -= k;
            room -= k;
            if (j.n <= 0)
                s.incoming.shift();
        }
    }
    /** Push the stack up `k` rows from the bottom; false if that pushed it out of the well. */
    raise(s, k, hole, kind) {
        const b = s.board;
        let over = false;
        for (let i = 0; i < k * W; i++)
            if (b[i])
                over = true;
        b.copyWithin(0, k * W);
        for (let y = H - k; y < H; y++)
            for (let x = 0; x < W; x++)
                b[y * W + x] = x === hole ? 0 : kind;
        s.dirty = true;
        if (over) {
            this.knockOut(s, true);
            return false;
        }
        return true;
    }
    knockOut(s, credit) {
        if (!s.alive)
            return;
        s.alive = false;
        s.piece = 0;
        s.plan = null;
        s.incoming = [];
        s.place = this.seats.filter((o) => o.alive && !o.out).length + 1;
        s.dirty = true;
        const by = credit && s.lastHit >= 0 ? this.seats.find((o) => o.slot === s.lastHit && o !== s) : undefined;
        if (by) {
            by.kos++;
            by.ko = { id: ++this.evSeq, victim: s.slot, t: EV_T };
            s.koBy = by.slot;
            this.ctx.feed(`${by.nick} knocked out ${s.nick}`, by.slot);
        }
        else if (credit)
            this.ctx.feed(`${s.nick} topped out`, s.slot);
        for (const o of this.seats)
            if (o.target === s.slot && o.alive)
                o.target = this.randomTarget(o);
    }
    // ---- targets ----
    living(slot, not) {
        return this.seats.some((o) => o.slot === slot && o !== not && o.alive && !o.out);
    }
    randomTarget(s) {
        const rivals = this.seats.filter((o) => o !== s && o.alive && !o.out);
        return rivals.length ? this.rng.pick(rivals).slot : -1;
    }
    /** Leader and Payback follow the game as it goes; Random only changes after an attack. */
    retarget(s) {
        if (this.aim === 2) {
            if (this.living(s.payback, s))
                s.target = s.payback;
            else if (!this.living(s.target, s))
                s.target = this.randomTarget(s);
            return;
        }
        if (this.aim !== 1)
            return;
        const rivals = this.seats.filter((o) => o !== s && o.alive && !o.out);
        if (!rivals.length) {
            s.target = -1;
            return;
        }
        const key = (o) => o.wins * 1e6 + o.kos * 1e3 + Math.min(999, o.sent);
        const best = Math.max(...rivals.map(key));
        const top = rivals.filter((o) => key(o) === best);
        if (!top.some((o) => o.slot === s.target))
            s.target = this.rng.pick(top).slot;
    }
    // ---- simulation ----
    tick() {
        if (this.done)
            return;
        const live = this.seats.filter((s) => !s.out);
        if (live.length < 2 && !this.ending) {
            // Everyone else left: whoever is still here takes it, and the match ends.
            this.ending = true;
            if (this.phase !== 'round') {
                this.endRound(live[0]);
                return;
            }
        }
        if (this.phase === 'count') {
            if (--this.phaseT <= 0)
                this.startPlay();
            return;
        }
        if (this.phase === 'round') {
            if (--this.phaseT <= 0)
                this.afterRound();
            return;
        }
        if (this.phase === 'over') {
            this.done = true;
            return;
        }
        this.playTick();
    }
    playTick() {
        this.roundT++;
        if (this.bannerT > 0 && --this.bannerT === 0)
            this.banner = '';
        // Nobody wants to watch bots stack for minutes: once every human is out of
        // the round, the floor starts rising right away and the bots speed up.
        this.fast = this.humansOut();
        if (this.fast && this.sdAt > this.roundT)
            this.sdAt = this.roundT;
        const g = 1 / (secondsPerRow(this.level()) * SEC);
        for (const s of this.seats) {
            if (s.pop.t > 0)
                s.pop.t--;
            if (s.ko.t > 0)
                s.ko.t--;
            if (!s.alive)
                continue;
            s.inputs = 0;
            s.drops = 0;
            s.liveT++;
            for (const j of s.incoming)
                if (j.t > 0)
                    j.t--;
            this.retarget(s);
            if (s.bot)
                this.botTick(s);
            if (s.alive && s.piece)
                this.fall(s, g);
        }
        this.suddenDeath();
        const alive = this.seats.filter((s) => s.alive && !s.out);
        if (alive.length <= 1)
            this.endRound(alive[0]);
    }
    level() {
        return Math.min(MAX_LEVEL, 1 + Math.floor(this.roundT / LEVEL_EVERY));
    }
    fall(s, g) {
        s.acc += g;
        while (s.acc >= 1) {
            if (!fits(s.board, s.piece, s.rot, s.x, s.y + 1)) {
                s.acc = 0;
                break;
            }
            s.y++;
            s.acc -= 1;
            this.lowered(s);
        }
        if (!fits(s.board, s.piece, s.rot, s.x, s.y + 1) && ++s.lockT >= LOCK)
            this.lock(s);
    }
    suddenDeath() {
        if (this.roundT < this.sdAt)
            return;
        if (!this.sd) {
            this.sd = true;
            this.sdNext = this.roundT;
            this.banner = 'SUDDEN DEATH';
            this.bannerT = 2 * SEC;
            this.ctx.feed('sudden death — the floor is rising!');
        }
        if (this.roundT < this.sdNext)
            return;
        for (const s of this.seats) {
            if (!s.alive || s.out)
                continue;
            if (!this.raise(s, 1, -1, FLOOR))
                continue;
            // The falling piece rides up with the stack; with no room above, it is over.
            if (s.piece && !fits(s.board, s.piece, s.rot, s.x, s.y)) {
                if (fits(s.board, s.piece, s.rot, s.x, s.y - 1)) {
                    s.y--;
                    s.lowest--;
                }
                else
                    this.knockOut(s, true);
            }
        }
        this.sdRows++;
        const every = this.fast ? Math.round(0.4 * SEC) : Math.max(SEC, Math.round((3 - 0.2 * this.sdRows) * SEC));
        this.sdNext = this.roundT + every;
    }
    /** True when people are playing but none is still in the round. */
    humansOut() {
        const humans = this.seats.filter((s) => !s.bot && !s.out);
        return humans.length > 0 && humans.every((s) => !s.alive);
    }
    // ---- bots ----
    botTick(s) {
        if (!s.piece)
            return;
        let p = s.plan;
        if (!p)
            s.plan = p = this.makePlan(s, false);
        if (p.wait > 0) {
            p.wait--;
            return;
        }
        for (let n = 0; n < p.burst && p.acts.length; n++) {
            const a = p.acts.shift();
            const ok = this.act(s, a);
            if (s.plan !== p || !s.alive || !s.piece)
                return; // locked: a new piece gets a new plan
            if (!ok) {
                // The piece fell into something on the way: think again from here.
                if (p.replans >= 2) {
                    this.act(s, 4);
                    return;
                }
                const np = this.makePlan(s, true);
                np.replans = p.replans + 1;
                s.plan = np;
                return;
            }
        }
        p.wait = p.gap;
    }
    /** Every turn and column for this piece (and the hold piece), scored; the plan plays the pick. */
    makePlan(s, quick) {
        const cands = [];
        this.search(s, s.piece, s.rot, s.x, s.y, false, cands);
        if (this.skill > 0 && !s.held) {
            this.ensure(s.idx + 1);
            const alt = s.hold || this.seq[s.idx];
            const [x, y] = spawnAt(alt);
            if (alt !== s.piece && fits(s.board, alt, 0, x, y))
                this.search(s, alt, 0, x, y, true, cands);
        }
        cands.sort((a, b) => b.score - a.score);
        let pick = cands[0];
        if (cands.length > 1 && this.rng.chance(MISPLAY[this.skill]))
            pick = cands[1 + this.rng.int(Math.min(MISPICK[this.skill], cands.length - 1))];
        const acts = pick ? [...pick.acts] : [4];
        // Pace: think for about a third of the piece's time, then play the inputs
        // evenly over the rest, so the piece visibly turns and slides into place.
        let per = (SEC / BOT_PPS[this.skill]) * (0.8 + 0.4 * this.rng.next());
        if (this.fast)
            per /= 3;
        const total = Math.max(1, Math.round(per));
        const span = Math.max(1, total - (quick ? 0 : Math.round(total * 0.35)));
        const burst = Math.max(1, Math.ceil(acts.length / span));
        const steps = Math.ceil(acts.length / burst);
        const gap = Math.max(0, Math.floor(span / steps) - 1);
        let wait = quick ? 0 : Math.max(0, total - 1 - (steps - 1) * (gap + 1));
        if (secondsPerRow(this.level()) * SEC < 3)
            wait = Math.min(wait, 4); // it will be on the ground soon
        return { acts, wait, gap, burst, replans: 0 };
    }
    search(s, k, r0, x0, y0, viaHold, out) {
        const b = s.board;
        const seen = new Set();
        for (const turns of TURNS) {
            if (k === O && turns.length)
                continue;
            let r = r0;
            let x = x0;
            let y = y0;
            let ok = true;
            for (const a of turns) {
                const t = turned(b, k, r, x, y, a === 5 ? 1 : -1);
                if (!t) {
                    ok = false;
                    break;
                }
                [r, x, y] = t;
            }
            if (!ok)
                continue;
            const tryAt = (cx) => {
                const ly = landing(b, k, r, cx, y);
                const c = CELLS[k][r];
                // the same four cells reached by a different turn are the same placement
                const at = [];
                for (let i = 0; i < 8; i += 2)
                    at.push((ly + c[i + 1]) * W + cx + c[i]);
                at.sort((p, q) => p - q);
                const key = ((at[0] * 256 + at[1]) * 256 + at[2]) * 256 + at[3];
                if (seen.has(key))
                    return;
                seen.add(key);
                const moves = [];
                for (let m = 0; m < Math.abs(cx - x); m++)
                    moves.push(cx < x ? 1 : 2);
                out.push({ score: this.rate(s, k, r, cx, ly), acts: [...(viaHold ? [7] : []), ...turns, ...moves, 4] });
            };
            tryAt(x);
            for (let cx = x - 1; fits(b, k, r, cx, y); cx--)
                tryAt(cx);
            for (let cx = x + 1; fits(b, k, r, cx, y); cx++)
                tryAt(cx);
        }
    }
    /** How a bot likes the well after dropping piece `k` at (x, y): height, holes, bumps and lines. */
    rate(s, k, r, x, y) {
        const b = this.scratch;
        b.set(s.board);
        const c = CELLS[k][r];
        let land = H;
        for (let i = 0; i < 8; i += 2) {
            const cy = y + c[i + 1];
            b[cy * W + x + c[i]] = k;
            land = Math.min(land, cy);
        }
        const lines = clearRows(b).length;
        const hs = this.hs;
        let agg = 0;
        let top = 0;
        let holes = 0;
        let bump = 0;
        for (let cx = 0; cx < W; cx++) {
            let cy = 0;
            while (cy < H && !b[cy * W + cx])
                cy++;
            const ht = H - cy;
            hs[cx] = ht;
            agg += ht;
            top = Math.max(top, ht);
            for (cy++; cy < H; cy++)
                if (!b[cy * W + cx])
                    holes++;
        }
        for (let cx = 0; cx + 1 < W; cx++)
            bump += Math.abs(hs[cx] - hs[cx + 1]);
        let score = -0.51 * agg + 0.76 * lines - 0.36 * holes - 0.18 * bump;
        if (lines) {
            const atk = attackFor(lines, s.combo + 1, lines === 4 && s.b2b, false);
            score += [0.4, 0.8, 1.2][this.skill] * atk;
        }
        if (top > 14)
            score -= 1.5 * (top - 14);
        if (H - land > 18)
            score -= 4; // locking up in the spawn rows is how you top out
        return score;
    }
    // ---- views ----
    encode(s) {
        if (!s.dirty)
            return s.enc;
        s.dirty = false;
        let top = 0;
        while (top < H && s.board.subarray(top * W, top * W + W).every((v) => v === 0))
            top++;
        let out = '';
        for (let i = top * W; i < W * H; i++)
            out += s.board[i];
        return (s.enc = out);
    }
    row(s) {
        let pend = 0;
        let ready = 0;
        for (const j of s.incoming) {
            pend += j.n;
            if (j.t <= 0)
                ready += j.n;
        }
        const e = s.pop.t > 0 ? s.pop : null;
        const k = s.ko.t > 0 ? s.ko : null;
        const r = [];
        r[P_SLOT] = s.slot;
        r[P_ST] = s.out ? 2 : s.alive ? 0 : 1;
        r[P_WINS] = s.wins;
        r[P_KOS] = s.kos;
        r[P_LINES] = s.lines;
        r[P_SENT] = s.sent;
        r[P_PEND] = pend;
        r[P_READY] = ready;
        r[P_TGT] = s.alive ? s.target : -1;
        r[P_COMBO] = s.combo;
        r[P_B2B] = s.b2b ? 1 : 0;
        r[P_PC] = s.piece;
        r[P_PR] = s.rot;
        r[P_PX] = s.x;
        r[P_PY] = s.y;
        r[P_HOLD] = s.hold;
        r[P_HELD] = s.held ? 1 : 0;
        r[P_EID] = e ? e.id : 0;
        r[P_ELN] = e ? e.lines : 0;
        r[P_ECB] = e ? e.combo : 0;
        r[P_EFL] = e ? e.flags : 0;
        r[P_ESN] = e ? e.sent : 0;
        r[P_ETG] = e ? e.to : -1;
        r[P_EBK] = e ? e.blocked : 0;
        r[P_ERM] = e ? e.rows : 0;
        r[P_KID] = k ? k.id : 0;
        r[P_KVC] = k ? k.victim : -1;
        r[P_KBY] = s.koBy;
        r[P_PLACE] = s.place;
        return r;
    }
    view(slot) {
        const me = slot === null ? undefined : this.seats.find((s) => s.slot === slot);
        return {
            ph: this.phase,
            cd: this.phase === 'count' ? Math.ceil(this.phaseT / SEC) : 0,
            r: this.round,
            T: this.target,
            lv: this.level(),
            sd: this.sd ? 0 : Math.max(1, Math.ceil((this.sdAt - this.roundT) / SEC)),
            tm: this.aim,
            m: this.banner,
            me: me ? me.slot : -1,
            p: this.seats.map((s) => this.row(s)),
            b: this.seats.map((s) => this.encode(s)),
            q: me && !me.out ? this.queue(me) : [],
            in: me ? me.incoming.slice(0, 8).map((j) => [j.from, j.n, j.t <= 0 ? 1 : 0]) : [],
        };
    }
    standings() {
        return [...this.seats]
            .sort((a, b) => Number(a.out) - Number(b.out) || b.wins - a.wins || b.kos - a.kos || b.lines - a.lines || b.sent - a.sent)
            .map((s) => ({
            slot: s.slot,
            nick: s.nick,
            score: s.wins,
            detail: `${s.kos} KO · ${s.lines} line${s.lines === 1 ? '' : 's'} · ${s.sent} junk sent${s.out ? ' · left' : ''}`,
        }));
    }
    summary() {
        const lines = [`${this.round} round${this.round === 1 ? '' : 's'} played · score = rounds won`];
        const top = (f) => [...this.seats].sort((a, b) => f(b) - f(a))[0];
        const sent = top((s) => s.sent);
        if (sent && sent.sent)
            lines.push(`heavy artillery: ${sent.nick} (${sent.sent} junk rows sent)`);
        const combo = top((s) => s.bestCombo);
        if (combo && combo.bestCombo >= 2)
            lines.push(`combo king: ${combo.nick} (×${combo.bestCombo} in a row)`);
        const quads = top((s) => s.quads);
        if (quads && quads.quads)
            lines.push(`quad squad: ${quads.nick} (${quads.quads} four-line clear${quads.quads === 1 ? '' : 's'})`);
        const pps = (s) => (s.liveT > 5 * SEC ? s.pieces / (s.liveT / SEC) : 0);
        const fast = top(pps);
        if (fast && pps(fast) > 0)
            lines.push(`fastest hands: ${fast.nick} (${pps(fast).toFixed(1)} pieces a second)`);
        const wall = top((s) => s.blocked);
        if (wall && wall.blocked >= 4)
            lines.push(`iron wall: ${wall.nick} (${wall.blocked} junk rows blocked)`);
        const bag = top((s) => s.got);
        if (bag && bag.got >= 8 && lines.length < 6)
            lines.push(`punching bag: ${bag.nick} (took ${bag.got} junk rows)`);
        const clean = top((s) => s.allClears);
        if (clean && clean.allClears)
            lines.push(`spotless: ${clean.nick} emptied the well ${clean.allClears}×`);
        return lines;
    }
}
// ---- client ----
const PHASES = new Set(['count', 'play', 'round', 'over']);
const KIND_FG = [-1, C.bcyan, C.bblue, C.yellow, C.byellow, C.bgreen, C.bmagenta, C.bred, C.gray, C.red];
const KEYS = { left: 1, a: 1, h: 1, right: 2, d: 2, l: 2, down: 3, s: 3, j: 3, space: 4, up: 5, x: 5, w: 5, k: 5, z: 6, c: 7 };
const BOX = 22; // a full-size well with its frame
const CLASSIC_W = 44; // hold · well · next queue
const COMPACT_W = 33; // well · hold over next
const MAIN_H = 22;
const MINI = 11; // mini wells share their frames
function num(x, lo, hi, def = 0) {
    return typeof x === 'number' && Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : def;
}
function readBoard(s) {
    const b = new Uint8Array(W * H);
    if (typeof s !== 'string' || s.length > W * H || s.length % W)
        return b;
    const off = W * H - s.length;
    for (let i = 0; i < s.length; i++) {
        const v = s.charCodeAt(i) - 48;
        if (v < 0 || v > 9)
            return new Uint8Array(W * H);
        b[off + i] = v;
    }
    return b;
}
/** Validate a frame from the network; every number is clamped before use. */
function parse(f) {
    const v = f;
    if (!v || typeof v !== 'object' || !Array.isArray(v.p) || !Array.isArray(v.b) || typeof v.ph !== 'string' || !PHASES.has(v.ph))
        return null;
    const rows = [];
    const seen = new Set();
    v.p.slice(0, 16).forEach((r, i) => {
        if (!Array.isArray(r))
            return;
        const slot = num(r[P_SLOT], 0, 63);
        if (seen.has(slot))
            return;
        seen.add(slot);
        const n = (k, lo, hi, def = 0) => num(r[k], lo, hi, def);
        rows.push({
            slot,
            st: n(P_ST, 0, 2),
            wins: n(P_WINS, 0, 99),
            kos: n(P_KOS, 0, 999),
            lines: n(P_LINES, 0, 99999),
            sent: n(P_SENT, 0, 99999),
            pend: n(P_PEND, 0, 999),
            ready: n(P_READY, 0, 999),
            tgt: n(P_TGT, -1, 63, -1),
            combo: n(P_COMBO, 0, 999),
            b2b: r[P_B2B] === 1,
            pc: n(P_PC, 0, 7),
            pr: n(P_PR, 0, 3),
            px: n(P_PX, -4, W + 4),
            py: n(P_PY, -4, H + 4),
            hold: n(P_HOLD, 0, 7),
            held: r[P_HELD] === 1,
            eid: n(P_EID, 0, 1e9),
            eln: n(P_ELN, 0, 4),
            ecb: n(P_ECB, 0, 999),
            efl: n(P_EFL, 0, 3),
            esn: n(P_ESN, 0, 999),
            etg: n(P_ETG, -1, 63, -1),
            ebk: n(P_EBK, 0, 999),
            erm: n(P_ERM, 0, (1 << VIS) - 1),
            kid: n(P_KID, 0, 1e9),
            kvc: n(P_KVC, -1, 63, -1),
            kby: n(P_KBY, -1, 63, -1),
            place: n(P_PLACE, 0, 16),
            b: readBoard(v.b[i]),
        });
    });
    const meSlot = num(v.me, -1, 63, -1);
    const me = rows.find((r) => r.slot === meSlot) ?? null;
    const q = (Array.isArray(v.q) ? v.q : []).slice(0, NEXT).map((k) => num(k, 0, 7)).filter((k) => k > 0);
    const inc = (Array.isArray(v.in) ? v.in : []).slice(0, 8).filter((e) => Array.isArray(e)).map((e) => [num(e[0], 0, 63), num(e[1], 0, 999), e[2] === 1 ? 1 : 0]);
    return {
        v: {
            ...v,
            cd: num(v.cd, 0, 99),
            r: num(v.r, 1, 999, 1),
            T: num(v.T, 1, 99, 3),
            lv: num(v.lv, 1, 99, 1),
            sd: num(v.sd, 0, 9999),
            tm: num(v.tm, 0, 2),
            m: typeof v.m === 'string' ? clean(v.m, 60) : '',
            me: meSlot,
        },
        rows,
        me,
        q,
        inc,
    };
}
/** Rows of a grid of rival wells that fit, and how big it is. */
function gridFit(gw, gh, full, n) {
    if (n <= 0)
        return { cols: 0, rows: 0, w: 0, h: 0, open: false, count: 0 };
    const pitch = full ? BOX : MINI;
    const edge = full ? 0 : 1;
    const maxC = Math.floor((gw - edge) / pitch);
    const maxR = Math.floor(gh / pitch);
    if (maxC < 1 || maxR < 1)
        return null;
    const rows = Math.min(maxR, Math.ceil(n / maxC));
    const cols = Math.min(maxC, Math.ceil(n / rows));
    let h = rows * pitch + edge;
    let open = false;
    if (h > gh) {
        open = true;
        h--;
    }
    return { cols, rows, w: cols * pitch + edge, h, open, count: Math.min(n, rows * cols) };
}
function stackTop(b) {
    for (let i = 0; i < b.length; i++)
        if (b[i])
            return Math.floor(i / W);
    return H;
}
/** A word in the half-height block font; letters touch (in turns of color) when spaced ones would not fit. */
function popWord(s, x0, y, w, word, fgs) {
    const n = word.length;
    const step = n * 4 - 1 <= w ? 4 : 3;
    const width = step === 4 ? n * 4 - 1 : n * 3;
    let x = x0 + Math.max(0, (w - width) >> 1);
    for (let i = 0; i < n; i++) {
        bigText(s, x, y, word[i], fgs[i % fgs.length], 'half');
        x += step;
    }
}
const LINE_WORD = ['', '', 'DOUBLE', 'TRIPLE', 'QUAD'];
class BlocksClient {
    last = null;
    lastParsed = null;
    seen = new Map();
    get(frame) {
        if (frame !== this.last) {
            this.last = frame;
            this.lastParsed = parse(frame);
        }
        return this.lastParsed;
    }
    // ---- layout ----
    layout(aw, ah, p) {
        const me = p.me;
        const rivals = p.rows.filter((r) => r !== me);
        const n = rivals.length;
        const make = (main, mw, full, g) => {
            let shown = rivals;
            if (g.count < n) {
                // Not everyone fits: the ones still playing, our target first.
                const tgt = me?.tgt ?? -1;
                shown = [...rivals].sort((a, b) => Number(a.st !== 0) - Number(b.st !== 0) || Number(a.slot !== tgt) - Number(b.slot !== tgt) || a.slot - b.slot).slice(0, g.count);
                shown.sort((a, b) => a.slot - b.slot);
            }
            const gap = main && g.count ? 1 : 0;
            const h = Math.max(main ? MAIN_H : 0, g.h);
            return {
                w: mw + gap + g.w,
                h,
                main,
                mx: 0,
                my: (h - MAIN_H) >> 1,
                full,
                gx: mw + gap,
                gy: (h - g.h) >> 1,
                cols: g.cols,
                rows: g.rows,
                open: g.open,
                shown,
                more: n - g.count,
            };
        };
        if (me) {
            if (ah < MAIN_H)
                return null;
            const mains = [['classic', CLASSIC_W], ['compact', COMPACT_W]];
            for (const full of [true, false]) {
                for (const [main, mw] of mains) {
                    if (aw < mw)
                        continue;
                    const g = gridFit(aw - mw - 1, ah, full, n);
                    if (g && g.count >= n)
                        return make(main, mw, full, g);
                }
            }
            // Not everyone fits: show as many as we can.
            let best = null;
            for (const [main, mw] of mains) {
                if (aw < mw)
                    continue;
                const g = gridFit(aw - mw - 1, ah, false, n) ?? { cols: 0, rows: 0, w: 0, h: 0, open: false, count: 0 };
                const l = make(main, mw, false, g);
                if (!best || l.more < best.more)
                    best = l;
            }
            return best;
        }
        for (const full of [true, false]) {
            const g = gridFit(aw, ah, full, n);
            if (g && g.count >= n && n > 0)
                return make(null, 0, full, g);
        }
        const g = gridFit(aw, ah, false, n);
        return g && g.count > 0 ? make(null, 0, false, g) : null;
    }
    measure(frame, aw, ah) {
        const p = this.get(frame);
        if (!p)
            return null;
        const l = this.layout(aw, ah, p);
        return l ? { w: l.w, h: l.h } : null;
    }
    need(frame) {
        const p = this.get(frame);
        if (p && !p.me)
            return { w: MINI + 1, h: MINI }; // one mini well, open at the bottom
        return { w: COMPACT_W, h: MAIN_H };
    }
    // ---- keys and text ----
    key(k, frame, ctx) {
        if (k.ctrl || k.meta || ctx.me === null)
            return undefined;
        const a = KEYS[k.name];
        if (a === undefined)
            return undefined;
        const p = this.get(frame);
        if (!p || !p.me || p.me.st === 2)
            return undefined;
        // Game keys are swallowed while we wait, so a stray one does nothing.
        if (p.v.ph !== 'play' || p.me.st !== 0 || !p.me.pc)
            return null;
        return { k: a };
    }
    help(frame) {
        const p = this.get(frame);
        if (!p)
            return '';
        const keys = '←→ move · ↓ soft · Space drop · ↑X/Z turn · C hold';
        if (!p.me)
            return 'watching';
        if (p.v.ph === 'count')
            return `get ready · ${keys}`;
        if (p.v.ph !== 'play')
            return 'round over';
        if (p.me.st !== 0)
            return 'knocked out — watch the rest of the round';
        return keys;
    }
    status(frame) {
        const p = this.get(frame);
        if (!p)
            return '';
        const v = p.v;
        const sd = v.ph !== 'play' ? '' : v.sd === 0 ? ' · FLOOR RISING' : v.sd <= 30 ? ` · floor rises in ${v.sd}s` : '';
        return `round ${v.r} · first to ${v.T} · speed ${v.lv}${sd}`;
    }
    scoreboard(frame, ctx) {
        const p = this.get(frame);
        if (!p)
            return [];
        const rows = [...p.rows].sort((a, b) => Number(a.st === 2) - Number(b.st === 2) || b.wins - a.wins || b.kos - a.kos || b.lines - a.lines);
        const lines = [];
        for (const r of rows) {
            const mark = r.st === 2 ? ' left' : r.st === 1 ? ' KO' : r.slot === p.me?.tgt ? ' ◄' : '';
            lines.push({
                slot: r.slot,
                text: `${fit(ctx.nick(r.slot), 11).padEnd(11)} ${'♦'.repeat(Math.min(r.wins, 6)) || '·'}${mark}`,
                fg: r.slot === ctx.me ? C.bwhite : r.st === 0 ? -1 : C.gray,
                at: r.slot === ctx.me ? BOLD : 0,
            });
            if (r.st !== 2)
                lines.push({ text: `   ${r.kos} KO · ${r.lines} lines · ${r.sent} sent`, fg: C.gray });
        }
        lines.push({ text: '' });
        lines.push({ text: `attacks go to: ${['random rival', 'the leader', 'payback'][p.v.tm]}`, fg: C.gray });
        return lines;
    }
    // ---- drawing ----
    draw(s, frame, ctx) {
        const p = this.get(frame);
        if (!p)
            return;
        for (const r of p.rows) {
            const m = this.seen.get(r.slot) ?? { eid: 0, at: 0, kid: 0, kat: 0 };
            if (r.eid && r.eid !== m.eid)
                Object.assign(m, { eid: r.eid, at: ctx.now });
            if (r.kid && r.kid !== m.kid)
                Object.assign(m, { kid: r.kid, kat: ctx.now });
            this.seen.set(r.slot, m);
        }
        const L = this.layout(s.w, s.h, p);
        if (!L) {
            s.center(s.h >> 1, 'make the window bigger to play', C.byellow);
            return;
        }
        if (L.main && p.me)
            this.main(s, L, p, ctx);
        this.grid(s, L, p, ctx);
        this.overlay(s, L, p, ctx);
    }
    /** ms since a seat's latest clear (or knockout) first showed up, or Infinity. */
    age(slot, now, ko = false) {
        const m = this.seen.get(slot);
        if (!m)
            return Infinity;
        const at = ko ? m.kat : m.at;
        return at && now >= at ? now - at : Infinity;
    }
    main(s, L, p, ctx) {
        const me = p.me;
        const x0 = L.mx;
        const y0 = L.my;
        if (L.main === 'classic') {
            this.holdBox(s, x0, y0, me, ctx);
            this.stats(s.region(x0, y0 + 5, 10, MAIN_H - 5), L, p, ctx, false);
            this.well(s, x0 + 11, y0, me, p, ctx, true);
            this.nextBox(s, x0 + 34, y0, p, NEXT, ctx);
            this.side(s.region(x0 + 34, y0 + 17, 10, MAIN_H - 17), p, ctx);
        }
        else {
            this.well(s, x0, y0, me, p, ctx, true);
            this.holdBox(s, x0 + 23, y0, me, ctx);
            this.nextBox(s, x0 + 23, y0 + 4, p, 3, ctx);
            this.stats(s.region(x0 + 23, y0 + 14, 10, MAIN_H - 14), L, p, ctx, true);
        }
    }
    /** One piece in a 4x2-cell slot, two columns per cell, centered (the long one sits between the rows). */
    piece(s, x, y, k, dim, ctx) {
        const c = CELLS[k]?.[0];
        if (!c || c.length !== 8)
            return;
        const fg = dim ? C.gray : KIND_FG[k];
        if (k === I) {
            const glyph = ctx.color ? ['▄▄▄▄▄▄▄▄', '▀▀▀▀▀▀▀▀'] : ['[][][][]', ''];
            s.text(x, y, glyph[0], fg);
            if (glyph[1])
                s.text(x, y + 1, glyph[1], fg);
            return;
        }
        const wide = k === O ? 2 : 3;
        const ox = x + (8 - wide * 2) / 2;
        for (let i = 0; i < 8; i += 2)
            s.text(ox + c[i] * 2, y + c[i + 1], ctx.color ? '██' : '[]', fg);
    }
    holdBox(s, x, y, me, ctx) {
        s.box(x, y, 10, 4, C.gray, -1, 'single', 'HOLD', me.held ? C.gray : C.bwhite);
        if (me.hold)
            this.piece(s, x + 1, y + 1, me.hold, me.held, ctx);
    }
    nextBox(s, x, y, p, n, ctx) {
        s.box(x, y, 10, n * 3 + 1, C.gray, -1, 'single', 'NEXT', C.bwhite);
        p.q.slice(0, n).forEach((k, i) => this.piece(s, x + 1, y + 1 + i * 3, k, false, ctx));
    }
    stats(s, L, p, ctx, compact) {
        const me = p.me;
        const v = p.v;
        const blink = Math.floor(ctx.now / 300) % 2 === 0;
        let y = 0;
        const line = (label, value, fg = C.bwhite) => {
            if (y >= s.h)
                return;
            s.text(0, y, label, C.gray);
            s.text(s.w - value.length, y, value, fg, -1, BOLD);
            y++;
        };
        const wins = v.T <= 5 ? '♦'.repeat(Math.min(me.wins, v.T)) + '·'.repeat(Math.max(0, v.T - me.wins)) : `${me.wins}/${v.T}`;
        if (compact) {
            line(`R${v.r}`, wins, C.byellow);
            line('LINES', String(me.lines));
            line('KO', String(me.kos));
        }
        else {
            line('ROUND', String(v.r));
            line('WINS', wins, C.byellow);
            y++;
            line('SPEED', String(v.lv));
            line('LINES', String(me.lines));
            line('SENT', String(me.sent));
            line('KO', String(me.kos));
            y++;
        }
        if (compact) {
            const t = p.rows.find((r) => r.slot === me.tgt);
            if (t && me.st === 0 && y < s.h) {
                s.text(0, y, '►', C.bred, -1, BOLD);
                s.text(2, y++, fit(ctx.nick(t.slot), s.w - 2), ctx.color ? seatColor(t.slot) : -1, -1, BOLD);
            }
        }
        if (me.st === 0 && me.combo >= 2 && y < s.h)
            s.text(0, y++, fit(`COMBO ×${me.combo}`, s.w), C.bgreen, -1, BOLD);
        else if (me.st === 0 && me.b2b && y < s.h)
            s.text(0, y++, 'QUAD READY', C.byellow, -1, BOLD);
        else if (!compact)
            y++;
        if (v.ph === 'play' && y < s.h) {
            if (v.sd === 0)
                s.text(0, y++, '▲ FLOOR ▲', blink ? C.bred : C.red, -1, BOLD);
            else if (!compact || v.sd <= 60)
                line('FLOOR', `${Math.floor(v.sd / 60)}:${String(v.sd % 60).padStart(2, '0')}`, v.sd <= 10 ? C.bred : C.white);
        }
        if (L.more > 0) {
            const yy = s.h - 1;
            s.text(0, yy, fit(`+${L.more} more`, s.w), C.gray);
        }
    }
    /** Under the next queue: who we attack and who is attacking us. */
    side(s, p, ctx) {
        const me = p.me;
        let y = 0;
        const t = p.rows.find((r) => r.slot === me.tgt);
        if (me.st === 0 && t) {
            s.text(0, y++, p.v.tm === 1 ? 'LEADER' : p.v.tm === 2 ? 'PAYBACK' : 'TARGET', C.gray);
            s.text(0, y, '►', C.bred, -1, BOLD);
            s.text(2, y++, fit(ctx.nick(t.slot), s.w - 2), ctx.color ? seatColor(t.slot) : -1, -1, BOLD);
        }
        if (!p.inc.length || y >= s.h)
            return;
        if (y)
            y++;
        for (const [from = 0, n = 0, ready = 0] of p.inc) {
            if (y >= s.h)
                break;
            const count = String(n);
            s.text(0, y, '◄', ready ? C.bred : C.byellow, -1, BOLD);
            s.text(2, y, fit(ctx.nick(from), s.w - 3 - count.length), ctx.color ? seatColor(from) : -1);
            s.text(s.w - count.length, y++, count, ready ? C.bred : C.byellow, -1, BOLD);
        }
    }
    /** A full-size well: two columns per cell, a frame with the junk meter on its left side. */
    well(s, x0, y0, r, p, ctx, mine) {
        const color = ctx.color;
        const now = ctx.now;
        const blink = Math.floor(now / 250) % 2 === 0;
        const dead = r.st !== 0;
        const playing = p.v.ph === 'play' && !dead;
        const danger = playing && stackTop(r.b) <= HID + 3;
        const frame = dead ? C.gray : danger ? (blink ? C.bred : C.red) : mine ? C.white : C.gray;
        s.box(x0, y0, BOX, BOX, frame);
        if (mine && playing && p.v.m === 'SUDDEN DEATH')
            s.text(x0 + ((BOX - 14) >> 1), y0, ' SUDDEN DEATH ', C.bwhite, C.red, BOLD | (color ? 0 : REVERSE));
        else {
            const name = ` ${fit(ctx.nick(r.slot), 12)} `;
            const targeted = !mine && p.me && p.me.st === 0 && p.me.tgt === r.slot;
            s.text(x0 + 2, y0, targeted ? `►${name}` : name, targeted ? C.black : color ? seatColor(r.slot) : -1, targeted ? (color ? seatColor(r.slot) : -1) : -1, BOLD | (targeted && !color ? REVERSE : 0));
        }
        if (!mine) {
            const wins = '♦'.repeat(Math.min(r.wins, 6));
            if (wins)
                s.text(x0 + BOX - 2 - wins.length, y0, wins, C.byellow);
        }
        const ix = x0 + 1;
        const iy = y0 + 1;
        for (let vy = 0; vy < VIS; vy++)
            for (let cx = 0; cx < W; cx++)
                if (!r.b[(HID + vy) * W + cx])
                    s.text(ix + cx * 2, iy + vy, color ? ' ·' : ' .', C.gray);
        // Callouts sit behind the stack and the falling piece, so they never hide play.
        if (!dead && (p.v.ph === 'play' || p.v.ph === 'round'))
            this.pops(s, ix, iy, r, p, ctx, mine);
        for (let vy = 0; vy < VIS; vy++) {
            for (let cx = 0; cx < W; cx++) {
                const k = r.b[(HID + vy) * W + cx];
                if (k)
                    this.block(s, ix + cx * 2, iy + vy, k, dead, color, false);
            }
        }
        // the hidden row just above the well peeks through the top frame
        for (let cx = 0; cx < W; cx++) {
            const k = r.b[(HID - 1) * W + cx];
            if (k)
                s.text(ix + cx * 2, y0, '▄▄', dead ? C.gray : KIND_FG[k]);
        }
        if (r.pc && !dead && p.v.ph !== 'count') {
            const c = CELLS[r.pc][r.pr];
            if (mine && playing && fits(r.b, r.pc, r.pr, r.px, r.py)) {
                const gy = landing(r.b, r.pc, r.pr, r.px, r.py);
                if (gy > r.py) {
                    for (let i = 0; i < 8; i += 2) {
                        const vy = gy + c[i + 1] - HID;
                        if (vy >= 0 && vy < VIS)
                            s.text(ix + (r.px + c[i]) * 2, iy + vy, color ? '░░' : '::', KIND_FG[r.pc]);
                    }
                }
            }
            for (let i = 0; i < 8; i += 2) {
                const cx = r.px + c[i];
                const vy = r.py + c[i + 1] - HID;
                if (cx < 0 || cx >= W)
                    continue;
                if (vy >= 0 && vy < VIS)
                    this.block(s, ix + cx * 2, iy + vy, r.pc, false, color, true);
                else if (vy === -1)
                    s.text(ix + cx * 2, y0, '▄▄', KIND_FG[r.pc]);
            }
        }
        // line-clear flash where the rows were
        const age = this.age(r.slot, now);
        if (r.erm && age < 320) {
            for (let vy = 0; vy < VIS; vy++)
                if (r.erm & (1 << vy))
                    s.text(ix, iy + vy, (age < 140 ? '█' : '▓').repeat(20), age < 140 ? C.bwhite : C.white, -1, BOLD);
        }
        // junk meter: the left side of the frame fills up from the bottom
        if (r.pend > 0 && !dead) {
            const n = Math.min(VIS, r.pend);
            for (let i = 0; i < n; i++) {
                const ready = i < r.ready;
                s.text(x0, iy + VIS - 1 - i, ready || color ? '█' : '▒', ready ? C.bred : C.byellow);
            }
            if (r.pend > VIS)
                s.text(x0, iy, '▲', blink ? C.bred : C.byellow, -1, BOLD);
            const label = ` ${r.pend} INCOMING `;
            if (mine)
                s.text(x0 + ((BOX - label.length) >> 1), y0 + BOX - 1, label, r.ready ? C.bred : C.byellow, -1, BOLD);
        }
        if (dead)
            this.knocked(s, ix, iy, r, ctx, mine);
    }
    block(s, x, y, k, dead, color, active) {
        if (!color) {
            s.text(x, y, active ? '██' : k === JUNK ? '▓▓' : k === FLOOR ? '▒▒' : '[]', -1, -1, active ? BOLD : 0);
            return;
        }
        if (dead)
            s.text(x, y, k === FLOOR ? '▒▒' : '▓▓', C.gray);
        else if (k === JUNK)
            s.text(x, y, '▓▓', C.gray);
        else if (k === FLOOR)
            s.text(x, y, '▒▒', C.red);
        else
            s.text(x, y, '██', KIND_FG[k] ?? C.white, -1, active ? BOLD : 0);
    }
    /** The big callouts on a full-size well: clears, knockouts, and GO! on our own. */
    pops(s, ix, iy, r, p, ctx, mine) {
        const now = ctx.now;
        const age = this.age(r.slot, now);
        const kage = this.age(r.slot, now, true);
        const fade = (a, fg) => (a < 110 ? C.bwhite : a > 1150 ? C.gray : fg);
        if (mine && p.v.m === 'GO!') {
            s.fill(ix, iy + 7, 20, 3, ' ');
            popWord(s, ix, iy + 7, 20, 'GO!', [C.bgreen]);
            return;
        }
        // Up in the free space over the stack where there is some.
        const free = Math.max(0, stackTop(r.b) - HID);
        const at = (rows) => iy + Math.max(0, Math.min(3, free - rows - 1));
        if (r.kid && kage < 1500) {
            const y = at(4);
            s.fill(ix, y, 20, 4, ' ');
            popWord(s, ix, y, 20, 'KO!', [fade(kage, C.bred)]);
            s.center(y + 3, fit(ctx.nick(r.kvc), 18), ctx.color ? seatColor(r.kvc) : -1, -1, BOLD, ix, 20);
            return;
        }
        if (!r.eid || age >= 1400)
            return;
        const word = r.eln >= 2 ? LINE_WORD[r.eln] : r.ecb >= 2 ? 'COMBO' : '';
        const sub = [];
        if (r.ecb >= 2)
            sub.push({ text: word === 'COMBO' ? `×${r.ecb}` : `COMBO ×${r.ecb}`, fg: C.bgreen });
        if (r.efl & 1)
            sub.push({ text: 'BACK-TO-BACK', fg: C.byellow });
        if (r.efl & 2)
            sub.push({ text: 'ALL CLEAR!', fg: C.bcyan });
        if (r.esn > 0 && r.etg >= 0)
            sub.push({ text: `+${r.esn} junk → ${fit(ctx.nick(r.etg), 9)}`, fg: ctx.color ? seatColor(r.etg) : -1 });
        if (r.ebk > 0)
            sub.push({ text: `${r.ebk} blocked`, fg: C.bcyan });
        if (!word && !sub.length)
            return;
        let y = at((word ? 4 : 0) + Math.min(3, sub.length));
        if (word) {
            const fgs = r.eln === 4
                ? [C.bred, C.byellow, C.bgreen, C.bcyan, C.bmagenta].slice(Math.floor(now / 120) % 5).concat([C.bred, C.byellow, C.bgreen, C.bcyan, C.bmagenta])
                : r.eln === 3
                    ? [C.bmagenta, C.bwhite]
                    : r.eln === 2
                        ? [C.bcyan, C.bwhite]
                        : [C.bgreen, C.bwhite];
            s.fill(ix, y, 20, 4, ' ');
            popWord(s, ix, y + 1, 20, word, fgs.map((f) => fade(age, f)));
            y += 4;
        }
        for (const l of sub.slice(0, 3)) {
            s.fill(ix, y, 20, 1, ' ');
            s.center(y++, l.text, fade(age, l.fg), -1, BOLD, ix, 20);
        }
    }
    knocked(s, ix, iy, r, ctx, mine) {
        const left = r.st === 2;
        s.fill(ix, iy + 6, 20, 6, ' ', -1, C.black);
        popWord(s, ix, iy + 7, 20, left ? 'LEFT' : 'KO', [left ? C.gray : C.bred]);
        const by = r.kby >= 0 && !left ? `by ${fit(ctx.nick(r.kby), 14)}` : left ? 'left the table' : mine ? 'you topped out' : 'topped out';
        s.center(iy + 10, by, r.kby >= 0 && ctx.color && !left ? seatColor(r.kby) : C.gray, C.black, BOLD, ix, 20);
        if (r.place > 1)
            s.center(iy + 11, `${ordinal(r.place)} place`, C.gray, C.black, 0, ix, 20);
    }
    // ---- rivals ----
    grid(s, L, p, ctx) {
        if (!L.shown.length)
            return;
        if (L.full) {
            L.shown.forEach((r, i) => this.well(s, L.gx + (i % L.cols) * BOX, L.gy + Math.floor(i / L.cols) * BOX, r, p, ctx, false));
        }
        else {
            this.frames(s, L);
            L.shown.forEach((r, i) => this.mini(s, L.gx + (i % L.cols) * MINI, L.gy + Math.floor(i / L.cols) * MINI, r, p, ctx));
        }
        if (L.more > 0 && !L.main) {
            const label = `+${L.more}`;
            s.text(L.gx + L.cols * MINI + 1 - label.length - 1, L.gy, label, C.bwhite, -1, BOLD);
        }
    }
    /** Shared frame lines around the mini wells. */
    frames(s, L) {
        const gw = L.cols * MINI + 1;
        const gh = L.rows * MINI + 1;
        const bits = new Uint8Array(gw * gh); // 1 up, 2 right, 4 down, 8 left
        const mark = (x, y, b) => {
            if (x >= 0 && y >= 0 && x < gw && y < gh)
                bits[y * gw + x] |= b;
        };
        L.shown.forEach((_, i) => {
            const cx = (i % L.cols) * MINI;
            const cy = Math.floor(i / L.cols) * MINI;
            for (let k = 0; k < MINI; k++) {
                mark(cx + k, cy, 2);
                mark(cx + k + 1, cy, 8);
                mark(cx + k, cy + MINI, 2);
                mark(cx + k + 1, cy + MINI, 8);
                mark(cx, cy + k, 4);
                mark(cx, cy + k + 1, 1);
                mark(cx + MINI, cy + k, 4);
                mark(cx + MINI, cy + k + 1, 1);
            }
        });
        const GLYPH = { 3: '└', 5: '│', 6: '┌', 7: '├', 9: '┘', 10: '─', 11: '┴', 12: '┐', 13: '┤', 14: '┬', 15: '┼', 1: '│', 4: '│', 2: '─', 8: '─' };
        const maxY = L.open ? gh - 2 : gh - 1;
        for (let y = 0; y <= maxY; y++) {
            for (let x = 0; x < gw; x++) {
                const b = bits[y * gw + x];
                if (b)
                    s.put(L.gx + x, L.gy + y, GLYPH[b] ?? '┼', C.gray, -1, 0);
            }
        }
    }
    /** A rival's well at one column per cell, two rows per character. */
    mini(s, x0, y0, r, p, ctx) {
        const color = ctx.color;
        const dead = r.st !== 0;
        const cells = r.b.slice(HID * W);
        if (r.pc && !dead && p.v.ph !== 'count') {
            const c = CELLS[r.pc][r.pr];
            for (let i = 0; i < 8; i += 2) {
                const cx = r.px + c[i];
                const vy = r.py + c[i + 1] - HID;
                if (cx >= 0 && cx < W && vy >= 0 && vy < VIS)
                    cells[vy * W + cx] = r.pc;
            }
        }
        const fg = (k) => (!color ? -1 : dead ? C.gray : KIND_FG[k] ?? C.white);
        const age = this.age(r.slot, ctx.now);
        const flash = r.erm && age < 320 ? r.erm : 0;
        // a short callout for their clears and knockouts, behind their stack
        if (!dead && p.v.ph === 'play') {
            const kage = this.age(r.slot, ctx.now, true);
            if (r.kid && kage < 1500)
                s.text(x0 + 1, y0 + 1, fit(`KO ${ctx.nick(r.kvc)}`, W).padEnd(W), C.bwhite, C.red, BOLD | (color ? 0 : REVERSE));
            else if (r.eid && age < 1400) {
                const word = r.eln >= 2 ? LINE_WORD[r.eln] : r.ecb >= 2 ? `COMBO×${r.ecb}` : '';
                if (word)
                    s.center(y0 + 1, word, r.eln === 4 ? C.byellow : C.bwhite, -1, BOLD, x0 + 1, W);
                if (r.esn > 0 && r.etg >= 0)
                    s.center(y0 + 2, fit(`+${r.esn}→${ctx.nick(r.etg)}`, W), color ? seatColor(r.etg) : -1, -1, BOLD, x0 + 1, W);
            }
        }
        for (let row = 0; row < VIS / 2; row++) {
            for (let cx = 0; cx < W; cx++) {
                let t = cells[row * 2 * W + cx];
                let b = cells[(row * 2 + 1) * W + cx];
                let tf = fg(t);
                let bf = fg(b);
                if (flash & (1 << (row * 2)))
                    [t, tf] = [1, C.bwhite];
                if (flash & (1 << (row * 2 + 1)))
                    [b, bf] = [1, C.bwhite];
                const x = x0 + 1 + cx;
                const y = y0 + 1 + row;
                if (t && b)
                    s.put(x, y, tf === bf || !color ? '█' : '▀', tf, tf === bf || !color ? -1 : bf, 0);
                else if (t)
                    s.put(x, y, '▀', tf, -1, 0);
                else if (b)
                    s.put(x, y, '▄', bf, -1, 0);
            }
        }
        // name on the top frame: inverted when we are attacking them
        const targeted = p.me && p.me.st === 0 && p.me.tgt === r.slot;
        const wins = r.wins > 3 ? `${r.wins}♦` : '♦'.repeat(r.wins);
        const room = W - (wins ? wins.length : 0);
        const name = fit(ctx.nick(r.slot), Math.max(3, room - (targeted ? 1 : 0)));
        const label = targeted ? `►${name}` : name;
        const nameFg = color ? (dead ? C.gray : seatColor(r.slot)) : -1;
        s.text(x0 + 1, y0, label, targeted ? C.black : nameFg, targeted ? (color ? seatColor(r.slot) : -1) : -1, BOLD | (targeted && !color ? REVERSE : 0));
        if (wins && label.length + wins.length <= W)
            s.text(x0 + 1 + W - wins.length, y0, wins, C.byellow);
        if (dead) {
            s.text(x0 + 1 + ((W - 4) >> 1), y0 + 5, r.st === 2 ? 'LEFT' : ' KO ', r.st === 2 ? C.gray : C.bwhite, r.st === 2 ? C.black : C.red, BOLD | (color ? 0 : REVERSE));
            if (r.kby >= 0 && r.st === 1)
                s.center(y0 + 6, fit(ctx.nick(r.kby), W), color ? seatColor(r.kby) : -1, C.black, 0, x0 + 1, W);
        }
    }
    // ---- banners ----
    overlay(s, L, p, ctx) {
        const v = p.v;
        const me = p.me;
        // Over our own well's interior when we have one, otherwise over everything;
        // clipped, so a tiny layout never spills.
        const B = L.main && me ? s.region(L.mx + (L.main === 'classic' ? 12 : 1), L.my + 1, 20, VIS) : s.region(0, 0, L.w, L.h);
        const top = B.h >= 16 ? 4 : 0;
        if (v.ph === 'count') {
            B.fill(0, top, B.w, 10, ' ', -1, C.black);
            B.center(top + 1, fit(v.m, B.w), C.byellow, C.black, BOLD);
            bigText(B, (B.w - 6) >> 1, top + 3, String(v.cd), C.bwhite, 'big', C.black);
            if (me)
                B.center(top + 9, 'get ready', C.gray, C.black);
            return;
        }
        if (v.ph === 'round' || v.ph === 'over') {
            s.center(L.h >> 1, ` ${fit(v.m, L.w - 4)} `, C.black, C.byellow, BOLD | (ctx.color ? 0 : REVERSE), 0, L.w);
            return;
        }
        // (our own well shows GO! and SUDDEN DEATH itself, behind the falling piece;
        // watchers are told they are watching by the header and the footer)
        if (!me && v.m === 'SUDDEN DEATH')
            s.center(0, ' SUDDEN DEATH — the floor is rising ', C.bwhite, C.red, BOLD | (ctx.color ? 0 : REVERSE), 0, L.w);
    }
}
function ordinal(n) {
    return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
}
export const blocksGame = {
    id: 'blocks',
    title: 'Block Battle',
    tag: 'clear lines, bury your rivals in junk',
    genre: 'real-time',
    min: 2,
    max: 8,
    bots: true,
    accent: C.bred,
    about: 'A falling-block versus battle. Everyone plays their own well at once, with the same run of pieces. Clear two, three or four lines at a time, or clear with several pieces in a row, to throw junk rows at a rival; your own clears cancel junk that is still on its way. Top out and you are knocked out: the last stack standing takes the round. The pieces fall faster as a round goes on, and after a couple of minutes the floor starts rising.',
    controls: ['←→ or A D  move (hold to slide) · ↓ or S  soft drop', 'Space  hard drop · ↑ or X  turn right · Z  turn left', 'C  hold a piece for later · T chat · Esc leave'],
    art: [
        '┌──────────┐   ┌──────────┐',
        '│ ▄▄      █│   │   ▄█▄    │',
        '│ ▀▀      █│ ► │          │',
        '│▄ ▄▄▄▄▄▄  │ ► │▓▓▓▓▓ ▓▓▓▓│',
        '│█████████ │   │▓▓ ▓▓▓▓▓▓▓│',
        '└──────────┘   └──────────┘',
    ],
    settings: [
        { key: 'wins', label: 'Win at', choices: [{ v: 3, label: '3 rounds' }, { v: 1, label: '1 round' }, { v: 5, label: '5 rounds' }] },
        { key: 'target', label: 'Target', choices: [{ v: 'random', label: 'Random rival' }, { v: 'leader', label: 'The leader' }, { v: 'payback', label: 'Payback' }] },
        { key: 'bots', label: 'Bots', choices: [{ v: 'normal', label: 'Normal' }, { v: 'easy', label: 'Easy' }, { v: 'hard', label: 'Hard' }] },
        { key: 'sudden', label: 'Rising floor', choices: [{ v: 120, label: 'after 2:00' }, { v: 90, label: 'after 1:30' }, { v: 180, label: 'after 3:00' }] },
    ],
    create: (ctx) => new BlocksGame(ctx),
    client: () => new BlocksClient(),
};
