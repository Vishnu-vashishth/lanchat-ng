import { BOLD, C, DIM, REVERSE, clean, fit, pad, seatColor } from './term/canvas.js';
import { bigCenter, bigWidth } from './term/font.js';
// TANK HILL — turn-based artillery on a hillside you can blow apart. On your
// turn you set the turret angle and the power, read the wind (it changes every
// turn), maybe drive a few cells, pick a weapon and fire. Shells fly for a few
// seconds under gravity and wind; blasts dig craters, dirt bombs pile up
// mounds, and a tank whose ground is blown away falls and takes damage. The
// last tank standing takes the round; first to N rounds wins. If a round drags
// on, the water starts rising and swallows the low ground.
//
// The ground is a heightmap: one column per terminal cell, two pixels per row
// (drawn with half blocks), so a frame carries it as a short string. Physics
// runs in those pixels: x in columns, y upward from the bottom of the field.
const TICK = 50;
const SEC = 1000 / TICK;
const DT = TICK / 1000;
const HUD = 2; // HUD rows: one above the field, one below
const MAX_HP = 100;
const FUEL = 14; // cells of driving per turn (climbing costs extra)
const BARREL = 3.5; // muzzle distance from the turret pivot
const MAX_FLIGHT = 14 * SEC;
const GRAVITY = 36; // pixels / s²
const ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+/';
const WEAPONS = [
    { name: 'Shell', icon: '•', ammo: -1, crater: 4, blast: 6, dmg: 30, bonus: 10, vr: 5, dur: 10, fg: C.bwhite },
    { name: 'Heavy', icon: '●', ammo: 1, crater: 7, blast: 10, dmg: 50, bonus: 15, vr: 9, dur: 16, fg: C.bred },
    { name: 'Triple', icon: '∴', ammo: 2, crater: 3, blast: 5, dmg: 18, bonus: 6, vr: 4, dur: 9, fg: C.bcyan },
    { name: 'Dirt bomb', icon: '▲', ammo: 2, crater: 6, blast: 0, dmg: 0, bonus: 0, vr: 6, dur: 10, fg: C.byellow },
    { name: 'Roller', icon: '◉', ammo: 2, crater: 4, blast: 6, dmg: 30, bonus: 10, vr: 5, dur: 10, fg: C.bmagenta },
];
const SHELL = 0;
const HEAVY = 1;
const TRIPLE = 2;
const DIRT = 3;
const ROLLER = 4;
const K_DEATH = 5; // blast kinds past the weapon indexes
const K_SPLASH = 6;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function encode(h) {
    let s = '';
    for (const v of h)
        s += ALPHA[clamp(v, 0, ALPHA.length - 1)];
    return s;
}
class TanksGame {
    ctx;
    tickMs = TICK;
    done = false;
    W;
    H;
    PH;
    h;
    o;
    hEnc = '';
    oEnc = '';
    hDirty = true;
    tanks;
    rng;
    target;
    turnTicks;
    skill;
    vmax;
    windK;
    phase = 'count';
    phaseT = 3 * SEC;
    round = 1;
    cur = -1;
    turnNo = 0;
    turnT = 0;
    tc = 0;
    t = 0;
    wind = 0;
    shots = [];
    blasts = [];
    pops = [];
    sd = false;
    sdTurn = 0;
    water = 0;
    waterTo = 0;
    flooded = false;
    settleT = 0;
    calmT = 0;
    banner = '';
    ending = false;
    hits = new Map(); // damage this turn, by tank index
    lastWeapon = SHELL;
    best = null;
    constructor(ctx) {
        this.ctx = ctx;
        const st = ctx.settings;
        this.rng = ctx.rng;
        this.target = st.wins === 1 || st.wins === 5 ? st.wins : 3;
        this.turnTicks = (st.turn === 15 || st.turn === 30 ? st.turn : 20) * SEC;
        this.skill = st.bots === 'hard' ? 2 : st.bots === 'easy' ? 0 : 1;
        const n = ctx.players.length;
        // Fit the smallest terminal at the table, beside the score panel when it has room.
        const side = ctx.arena.cols >= 111;
        const availW = side ? ctx.arena.cols - 31 : ctx.arena.cols;
        this.W = Math.max(48, Math.min(availW, 56 + 6 * n, 104));
        this.H = Math.max(14, Math.min(ctx.arena.rows - 2 - HUD, 30));
        this.PH = this.H * 2;
        // Full power at 45° carries about 1.25 field widths over flat ground.
        this.vmax = Math.sqrt(1.25 * this.W * GRAVITY);
        this.windK = GRAVITY / 60;
        this.h = new Int16Array(this.W);
        this.o = new Int16Array(this.W);
        this.tanks = ctx.players.map((p) => ({
            slot: p.slot,
            nick: p.nick,
            bot: p.bot,
            x: 0,
            y: 0,
            vy: 0,
            fallFrom: -1,
            hp: MAX_HP,
            alive: false,
            out: false,
            angle: 60,
            power: 55,
            weapon: SHELL,
            fuel: FUEL,
            ammo: WEAPONS.map((w) => w.ammo),
            drive: 0,
            driveT: 0,
            driveCool: 0,
            plan: null,
            focus: -1,
            streak: 0,
            wins: 0,
            dealt: 0,
            selfDmg: 0,
            kills: 0,
            deaths: 0,
            direct: 0,
            fell: 0,
        }));
        this.newRound();
    }
    // ---- terrain ----
    hAt(c) {
        return this.h[clamp(c, 0, this.W - 1)] ?? 0;
    }
    /** The tank rests on the highest column under its hull. */
    groundAt(cx) {
        let g = 0;
        for (let c = cx - 2; c <= cx + 2; c++)
            if (c >= 0 && c < this.W)
                g = Math.max(g, this.h[c]);
        return g;
    }
    buried(t) {
        return t.alive && this.hAt(t.x) >= Math.floor(t.y) + 3;
    }
    genTerrain() {
        const { W, PH, rng } = this;
        const lo = Math.max(3, Math.round(PH * 0.15));
        const hi = Math.round(PH * 0.58);
        const style = this.round === 1 ? rng.pick(['rolling', 'hill']) : rng.pick(['rolling', 'hill', 'valley', 'ridges', 'mesa']);
        const waves = Array.from({ length: 4 }, (_, i) => ({
            f: (0.5 + rng.next()) * (i + 1) * (style === 'ridges' ? 1.7 : 1),
            p: rng.next() * Math.PI * 2,
            a: 1 / (i + 1.2),
        }));
        const raw = new Float64Array(W);
        for (let x = 0; x < W; x++) {
            const u = x / (W - 1);
            let v = 0;
            for (const wv of waves)
                v += wv.a * Math.sin(u * Math.PI * 2 * wv.f + wv.p);
            const c = (u - 0.5) / 0.17;
            if (style === 'hill')
                v += 2.6 * Math.exp(-c * c);
            else if (style === 'valley')
                v += 2.4 * (1 - Math.exp(-c * c * 0.6));
            raw[x] = v;
        }
        let mn = Infinity;
        let mx = -Infinity;
        for (const v of raw) {
            mn = Math.min(mn, v);
            mx = Math.max(mx, v);
        }
        const span = mx - mn || 1;
        for (let x = 0; x < W; x++) {
            let v = lo + ((raw[x] - mn) / span) * (hi - lo);
            if (style === 'mesa')
                v = lo + Math.round((v - lo) / 5) * 5;
            this.h[x] = Math.round(v);
        }
        // Soften terraces and stray spikes a little.
        const sm = this.h.slice();
        for (let x = 1; x < W - 1; x++)
            sm[x] = Math.round((this.h[x - 1] + this.h[x] * 2 + this.h[x + 1]) / 4);
        this.h = sm;
    }
    /** A small level pad for a tank to start on. */
    flatten(cx) {
        let sum = 0;
        let n = 0;
        for (let c = cx - 2; c <= cx + 2; c++)
            if (c >= 0 && c < this.W) {
                sum += this.h[c];
                n++;
            }
        const level = Math.round(sum / Math.max(1, n));
        for (let c = cx - 2; c <= cx + 2; c++)
            if (c >= 0 && c < this.W)
                this.h[c] = level;
        for (const c of [cx - 3, cx + 3])
            if (c >= 0 && c < this.W)
                this.h[c] = Math.round((this.h[c] + level) / 2);
    }
    /** Blow a circular hole; dirt above the hole drops into it (no overhangs). */
    carve(x, y, r) {
        for (let c = Math.floor(x - r); c <= Math.ceil(x + r); c++) {
            if (c < 0 || c >= this.W)
                continue;
            const dx = c + 0.5 - x;
            if (Math.abs(dx) > r)
                continue;
            const dy = Math.sqrt(r * r - dx * dx);
            const bottom = y - dy;
            const hc = this.h[c];
            if (hc <= bottom)
                continue;
            const removed = Math.min(hc, y + dy) - bottom;
            this.h[c] = Math.max(1, Math.round(hc - removed));
        }
        this.hDirty = true;
    }
    /** Drop a ball of dirt: it fills the circle, or piles up if it lands short of the ground. */
    addDirt(x, y, r) {
        for (let c = Math.floor(x - r); c <= Math.ceil(x + r); c++) {
            if (c < 0 || c >= this.W)
                continue;
            const dx = c + 0.5 - x;
            if (Math.abs(dx) > r)
                continue;
            const dy = Math.sqrt(r * r - dx * dx);
            const hc = this.h[c];
            const top = y + dy;
            if (hc >= top)
                continue;
            const nh = hc >= y - dy ? top : hc + 2 * dy;
            this.h[c] = Math.min(this.PH - 4, Math.round(nh));
        }
        this.hDirty = true;
    }
    // ---- rounds ----
    spawnXs(n) {
        const margin = 5;
        const step = (this.W - 2 * margin) / Math.max(1, n);
        return Array.from({ length: n }, (_, i) => clamp(Math.round(margin + step * (i + 0.5) + (this.rng.next() - 0.5) * step * 0.35), 3, this.W - 4));
    }
    newRound() {
        this.genTerrain();
        const live = this.tanks.filter((t) => !t.out);
        const xs = this.rng.shuffle(this.spawnXs(live.length));
        for (const x of xs)
            this.flatten(x);
        this.o = this.h.slice();
        this.oEnc = encode(this.o);
        this.hDirty = true;
        live.forEach((t, k) => {
            const x = xs[k];
            Object.assign(t, {
                x,
                y: this.groundAt(x),
                vy: 0,
                fallFrom: -1,
                hp: MAX_HP,
                alive: true,
                angle: x < this.W / 2 ? 60 : 120,
                power: 55,
                weapon: SHELL,
                fuel: FUEL,
                ammo: WEAPONS.map((w) => w.ammo),
                drive: 0,
                driveT: 0,
                driveCool: 0,
                plan: null,
                focus: -1,
                streak: 0,
            });
        });
        for (const t of this.tanks)
            if (t.out)
                t.alive = false;
        this.shots = [];
        this.blasts = [];
        this.pops = [];
        this.sd = false;
        this.water = 0;
        this.waterTo = 0;
        this.turnNo = 0;
        this.sdTurn = 4 + 2 * live.length;
        // Seats take turns opening the rounds.
        this.cur = (this.round - 2 + this.tanks.length) % this.tanks.length;
        this.wind = 0;
        this.banner = `ROUND ${this.round}`;
    }
    /** No human is still in the round: let the bots settle it quickly. */
    get fast() {
        return !this.tanks.some((t) => !t.bot && t.alive && !t.out);
    }
    // ---- turns ----
    nextTurn() {
        const n = this.tanks.length;
        for (let k = 1; k <= n; k++) {
            const i = (((this.cur + k) % n) + n) % n;
            const t = this.tanks[i];
            if (t.alive && !t.out) {
                this.startTurn(i);
                return;
            }
        }
        this.endRound(undefined);
    }
    startTurn(i) {
        const t = this.tanks[i];
        this.cur = i;
        this.turnNo++;
        this.tc++;
        this.phase = 'aim';
        this.turnT = this.turnTicks;
        this.hits.clear();
        this.banner = '';
        t.fuel = FUEL;
        t.drive = 0;
        t.driveT = 0;
        if (t.ammo[t.weapon] === 0)
            t.weapon = SHELL;
        this.wind = clamp(Math.round(this.wind * 0.45 + (this.rng.next() * 2 - 1) * 8), -10, 10);
        if (!this.sd && (this.turnNo > this.sdTurn || this.fast))
            this.suddenDeath();
        t.plan = t.bot ? { stage: 'wait', t: this.fast ? 0 : [16, 12, 9][this.skill] + this.rng.int(10), goalX: t.x, angle: t.angle, power: t.power, weapon: SHELL, stuck: 0, lastX: t.x } : null;
    }
    suddenDeath() {
        this.sd = true;
        let low = this.PH;
        for (const v of this.h)
            low = Math.min(low, v);
        this.water = this.waterTo = Math.max(1, this.water, low - 1);
        this.banner = 'SUDDEN DEATH · THE WATER IS RISING';
        this.ctx.feed('sudden death — the water is rising!');
    }
    toSettle() {
        const t = this.tanks[this.cur];
        if (t)
            t.drive = 0;
        this.phase = 'settle';
        this.settleT = 0;
        this.calmT = 0;
        this.flooded = false;
    }
    endTurn() {
        const shooter = this.tanks[this.cur];
        if (shooter && this.hits.size) {
            let toOthers = 0;
            const parts = [];
            for (const [i, d] of this.hits) {
                const v = this.tanks[i];
                if (v !== shooter)
                    toOthers += d;
                parts.push(`${v === shooter ? 'themselves' : v.nick} -${d}`);
            }
            this.ctx.feed(`${shooter.nick} hit ${parts.join(', ')}`, shooter.slot);
            if (toOthers > (this.best?.dmg ?? 0))
                this.best = { nick: shooter.nick, dmg: toOthers, weapon: this.lastWeapon };
        }
        const alive = this.tanks.filter((t) => t.alive && !t.out);
        if (alive.length <= 1)
            this.endRound(alive[0]);
        else if (this.turnNo >= this.sdTurn + 40)
            this.endRound([...alive].sort((a, b) => b.hp - a.hp)[0]);
        else
            this.nextTurn();
    }
    endRound(winner) {
        this.shots = [];
        if (winner) {
            winner.wins++;
            this.banner = `${winner.nick.toUpperCase()} WINS ROUND ${this.round}`;
            this.ctx.feed(`${winner.nick} takes round ${this.round} (${winner.wins}/${this.target})`, winner.slot);
        }
        else {
            this.banner = `ROUND ${this.round} IS A DRAW`;
            this.ctx.feed(`round ${this.round}: no tank left standing`);
        }
        this.phase = 'round';
        this.phaseT = 3 * SEC;
    }
    // ---- inputs ----
    input(slot, data) {
        if (this.phase !== 'aim')
            return;
        const t = this.tanks[this.cur];
        if (!t || t.slot !== slot || t.bot || !t.alive || t.out)
            return;
        if (!data || typeof data !== 'object' || Array.isArray(data))
            return;
        const o = data;
        const step = (v) => (typeof v === 'number' && Number.isInteger(v) && v !== 0 && Math.abs(v) <= 15 ? v : 0);
        switch (o.k) {
            case 'a': {
                const d = step(o.d);
                if (d)
                    t.angle = clamp(t.angle + d, 0, 180);
                break;
            }
            case 'p': {
                const d = step(o.d);
                if (d)
                    t.power = clamp(t.power + d, 5, 100);
                break;
            }
            case 'm':
                if (o.d === 1 || o.d === -1) {
                    t.drive = o.d;
                    t.driveT = 3;
                }
                break;
            case 'w':
                if (typeof o.i === 'number' && Number.isInteger(o.i) && o.i >= 0 && o.i < WEAPONS.length) {
                    if (t.ammo[o.i] !== 0)
                        t.weapon = o.i;
                }
                else if (o.n === 1 || o.n === -1)
                    this.cycleWeapon(t, o.n);
                break;
            case 'f':
                this.fire(t);
                break;
            default:
                break;
        }
    }
    cycleWeapon(t, dir) {
        for (let k = 1; k <= WEAPONS.length; k++) {
            const w = (((t.weapon + dir * k) % WEAPONS.length) + WEAPONS.length) % WEAPONS.length;
            if (t.ammo[w] !== 0) {
                t.weapon = w;
                return;
            }
        }
    }
    drop(slot) {
        const i = this.tanks.findIndex((t) => t.slot === slot);
        const t = this.tanks[i];
        if (!t || t.out)
            return;
        t.out = true;
        t.alive = false;
        t.plan = null;
        this.ctx.feed(`${t.nick} left — their tank is scrapped`, t.slot);
        if (i === this.cur && this.phase === 'aim')
            this.toSettle();
    }
    // ---- simulation ----
    tick() {
        if (this.done)
            return;
        this.t++;
        for (const p of this.pops)
            p.age++;
        this.pops = this.pops.filter((p) => p.age < 34);
        if (this.phase === 'count') {
            if (--this.phaseT <= 0) {
                this.banner = '';
                this.nextTurn();
            }
            return;
        }
        if (this.phase === 'round') {
            if (--this.phaseT <= 0) {
                if (this.ending || this.tanks.some((t) => t.wins >= this.target) || this.round >= this.target * 3) {
                    this.phase = 'over';
                    this.done = true;
                }
                else {
                    this.round++;
                    this.newRound();
                    this.phase = 'count';
                    this.phaseT = 3 * SEC;
                }
            }
            return;
        }
        if (this.phase === 'over') {
            this.done = true;
            return;
        }
        const live = this.tanks.filter((t) => !t.out);
        if (live.length < 2) {
            // Everyone else left: whoever is still here takes it, and the match ends.
            this.ending = true;
            this.endRound(live[0]);
            return;
        }
        const speed = this.fast ? 2 : 1;
        for (const b of this.blasts)
            b.age += speed;
        this.blasts = this.blasts.filter((b) => b.age < b.dur);
        this.gravity();
        if (this.phase === 'aim')
            this.aimTick();
        else if (this.phase === 'fly')
            this.flyTick();
        else if (this.phase === 'settle')
            this.settleTick();
    }
    aimTick() {
        const t = this.tanks[this.cur];
        if (!t || !t.alive || t.out) {
            this.toSettle();
            return;
        }
        if (t.bot)
            this.botTick(t);
        if (this.phase !== 'aim')
            return;
        this.driveTick(t);
        if (--this.turnT <= 0) {
            this.ctx.feed(`${t.nick} ran out of time`, t.slot);
            this.toSettle();
        }
    }
    flyTick() {
        const reps = this.fast ? 3 : 1;
        for (let r = 0; r < reps && this.shots.length; r++) {
            for (const s of [...this.shots]) {
                const hit = this.advance(s, true);
                const px = Math.floor(s.x);
                const py = Math.floor(s.y);
                if (s.trail[0] !== px || s.trail[1] !== py) {
                    s.trail.unshift(px, py);
                    s.trail.length = Math.min(s.trail.length, 10);
                }
                if (hit) {
                    this.shots.splice(this.shots.indexOf(s), 1);
                    this.land(s, hit);
                }
            }
        }
        if (!this.shots.length)
            this.toSettle();
    }
    settleTick() {
        this.settleT++;
        const busy = this.blasts.length > 0 || this.tanks.some((t) => !t.out && t.fallFrom >= 0);
        if (busy && this.settleT < 8 * SEC) {
            this.calmT = 0;
            return;
        }
        if (this.sd && !this.flooded) {
            this.flooded = true;
            const rise = Math.max(2, Math.round(this.PH / 12)) * (this.fast ? 1.5 : 1);
            this.waterTo = Math.min(this.PH + 2, Math.round(this.water + rise));
        }
        if (this.water < this.waterTo) {
            if (this.fast || this.t % 2 === 0)
                this.water++;
            this.calmT = 0;
            return;
        }
        if (++this.calmT < (this.fast ? 2 : 10))
            return;
        this.endTurn();
    }
    /** Tanks drop onto whatever ground is left under them, and sink below the water. */
    gravity() {
        for (const t of this.tanks) {
            if (t.out)
                continue;
            const g = this.groundAt(t.x);
            if (t.y > g) {
                if (t.fallFrom < 0) {
                    t.fallFrom = t.y;
                    t.vy = 0;
                }
                t.vy = Math.min(2.5, t.vy + 0.35);
                t.y = Math.max(g, t.y - t.vy);
            }
            if (t.fallFrom >= 0 && t.y <= g) {
                const fall = t.fallFrom - g;
                t.y = g;
                t.fallFrom = -1;
                t.vy = 0;
                if (t.alive && fall > 4) {
                    t.fell = Math.max(t.fell, Math.round(fall));
                    this.hurt(t, Math.min(45, Math.round((fall - 4) * 2.5)), this.cur, 'fall');
                }
            }
            if (t.alive && this.water > 0 && Math.floor(t.y) + 2 <= this.water)
                this.kill(t, -1, 'sank');
        }
    }
    driveTick(t) {
        if (t.driveCool > 0)
            t.driveCool--;
        if (!t.drive)
            return;
        if (t.driveCool === 0 && t.fallFrom < 0) {
            this.step(t, t.drive);
            t.drive = 0;
            t.driveCool = 2;
        }
        else if (--t.driveT <= 0)
            t.drive = 0;
    }
    /** Drive one cell if the slope, the fuel and the neighbours allow it. */
    step(t, d) {
        const nx = t.x + d;
        if (nx < 2 || nx > this.W - 3)
            return false;
        if (this.tanks.some((o) => o !== t && o.alive && !o.out && Math.abs(o.x - nx) < 5 && Math.abs(o.x - nx) < Math.abs(o.x - t.x)))
            return false;
        const g = this.groundAt(nx);
        const climb = g - Math.floor(t.y);
        if (climb > 2)
            return false; // too steep, or buried in dirt
        const cost = 1 + Math.max(0, climb);
        if (t.fuel < cost)
            return false;
        t.fuel -= cost;
        t.x = nx;
        if (g > t.y)
            t.y = g;
        return true;
    }
    // ---- shots ----
    fire(t) {
        const w = t.weapon;
        if (t.ammo[w] === 0)
            return;
        if (t.ammo[w] > 0)
            t.ammo[w]--;
        const owner = this.tanks.indexOf(t);
        const angles = w === TRIPLE ? [t.angle - 5, t.angle, t.angle + 5] : [t.angle];
        for (const a of angles)
            this.shots.push(this.makeShot(t, owner, a, t.power, w, this.wind));
        this.lastWeapon = w;
        t.drive = 0;
        this.phase = 'fly';
    }
    makeShot(t, owner, angle, power, w, wind) {
        const a = (angle * Math.PI) / 180;
        const v = (this.vmax * power) / 100;
        const x = t.x + 0.5 + Math.cos(a) * BARREL;
        const y = Math.floor(t.y) + 2.5 + Math.sin(a) * BARREL;
        const c = Math.floor(x);
        const dig = c >= 0 && c < this.W && y < this.h[c];
        return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ax: wind * this.windK, w, owner, age: 0, dist: 0, dig, dug: [], roll: 0, rollN: 0, flat: 0, trail: [] };
    }
    /** The live tank whose hull covers a point, or -1. */
    tankAt(x, y, skip) {
        for (let i = 0; i < this.tanks.length; i++) {
            const t = this.tanks[i];
            if (i === skip || !t.alive || t.out)
                continue;
            const ty = Math.floor(t.y);
            if (x >= t.x - 2 && x < t.x + 3 && y >= ty && y < ty + 3)
                return i;
        }
        return -1;
    }
    /** Distance from a point to a tank's hull box. */
    boxDist(t, x, y) {
        const ty = Math.floor(t.y);
        const dx = Math.max(t.x - 2 - x, 0, x - (t.x + 3));
        const dy = Math.max(ty - y, 0, y - (ty + 3));
        return Math.hypot(dx, dy);
    }
    /**
     * Move a shot through one tick. `real` shots may dig through the dirt they
     * start in; bot rehearsals (real = false) leave the ground untouched.
     */
    advance(s, real) {
        if (++s.age > MAX_FLIGHT)
            return { at: 'fizzle', x: s.x, y: s.y, tank: -1 };
        if (s.roll)
            return this.rollStep(s);
        const n = Math.max(1, Math.ceil((Math.max(Math.abs(s.vx), Math.abs(s.vy)) * DT) / 0.5));
        const hs = DT / n;
        for (let i = 0; i < n; i++) {
            s.vx += s.ax * hs;
            s.vy -= GRAVITY * hs;
            const ox = s.x;
            const oy = s.y;
            s.x += s.vx * hs;
            s.y += s.vy * hs;
            const moved = Math.hypot(s.x - ox, s.y - oy);
            s.dist += moved;
            if (s.x < 0 || s.x >= this.W)
                return { at: 'lost', x: s.x, y: s.y, tank: -1 };
            if (this.water > 0 && s.y < this.water)
                return { at: 'water', x: s.x, y: this.water, tank: -1 };
            const ti = this.tankAt(s.x, s.y, s.dist > 4.5 ? -1 : s.owner);
            if (ti >= 0)
                return { at: 'tank', x: s.x, y: s.y, tank: ti };
            const c = Math.floor(s.x);
            const inside = s.y < this.h[c];
            if (s.dig) {
                if (inside) {
                    // Blasting out of a burial: every pixel of dirt costs speed.
                    const k = Math.pow(0.86, moved);
                    s.vx *= k;
                    s.vy *= k;
                    if (real)
                        s.dug.push(c, Math.floor(s.y));
                    if (Math.hypot(s.vx, s.vy) < 6)
                        return { at: 'ground', x: s.x, y: s.y, tank: -1 };
                    continue;
                }
                // Out in the open: the shaft it bored opens up behind it.
                s.dig = false;
                for (let k = 0; k + 1 < s.dug.length; k += 2)
                    this.h[s.dug[k]] = Math.max(1, Math.min(this.h[s.dug[k]], s.dug[k + 1]));
                if (s.dug.length)
                    this.hDirty = true;
                s.dug = [];
            }
            if (inside) {
                if (s.w !== ROLLER)
                    return { at: 'ground', x: s.x, y: s.y, tank: -1 };
                // The roller lands and heads downhill.
                const l = this.hAt(c - 1);
                const r = this.hAt(c + 1);
                s.roll = l < r ? -1 : r < l ? 1 : s.vx < 0 ? -1 : 1;
                s.x = c + 0.5;
                s.y = this.h[c];
                s.vx = s.vy = 0;
                return null;
            }
        }
        return null;
    }
    rollStep(s) {
        const c = Math.floor(s.x);
        const next = c + s.roll;
        if (next < 0 || next >= this.W)
            return { at: 'lost', x: s.x, y: s.y, tank: -1 };
        const here = this.h[c];
        const there = this.h[next];
        for (let i = 0; i < this.tanks.length; i++) {
            const t = this.tanks[i];
            if (!t.alive || t.out || next < t.x - 2 || next > t.x + 2)
                continue;
            if (Math.abs(Math.floor(t.y) - there) <= 3)
                return { at: 'tank', x: next + 0.5, y: Math.max(there, Math.floor(t.y)) + 1, tank: i };
        }
        if (there > here + 1)
            return { at: 'ground', x: c + 0.5, y: here + 0.5, tank: -1 }; // bumped into a slope
        s.flat = there >= here ? s.flat + 1 : 0;
        s.x = next + 0.5;
        s.y = there;
        s.dist++;
        if (this.water > 0 && s.y < this.water)
            return { at: 'water', x: s.x, y: this.water, tank: -1 };
        if (s.flat > 3 || ++s.rollN > 90)
            return { at: 'ground', x: s.x, y: there + 0.5, tank: -1 }; // ran out of hill
        return null;
    }
    land(s, hit) {
        if (hit.at === 'lost' || hit.at === 'fizzle')
            return;
        this.explode(hit.x, hit.y, s.w, s.owner, hit.at === 'tank' ? hit.tank : -1, hit.at === 'water');
    }
    explode(x, y, w, owner, direct, splash = false) {
        const wd = WEAPONS[w];
        if (w === DIRT) {
            const before = this.tanks.map((t) => this.buried(t));
            this.addDirt(x, y, wd.crater);
            this.blasts.push({ x, y, r: wd.vr, age: 0, dur: wd.dur, kind: splash ? K_SPLASH : DIRT });
            this.tanks.forEach((t, i) => {
                if (!before[i] && this.buried(t))
                    this.ctx.feed(`${t.nick} is buried!`, t.slot);
            });
            return;
        }
        this.carve(x, y, wd.crater);
        this.blasts.push({ x, y, r: wd.vr, age: 0, dur: wd.dur, kind: splash ? K_SPLASH : w });
        const dmg = this.tanks.map((t, i) => {
            if (!t.alive || t.out)
                return 0;
            const d = this.boxDist(t, x, y);
            if (d >= wd.blast)
                return 0;
            return Math.round(wd.dmg * (1 - d / wd.blast) + (i === direct ? wd.bonus : 0));
        });
        const shooter = this.tanks[owner];
        if (shooter && direct >= 0 && direct !== owner)
            shooter.direct++;
        dmg.forEach((n, i) => {
            if (n > 0)
                this.hurt(this.tanks[i], n, owner, 'blast');
        });
    }
    hurt(t, n, by, how) {
        if (!t.alive || n <= 0)
            return;
        const real = Math.min(n, t.hp);
        t.hp -= real;
        const i = this.tanks.indexOf(t);
        const src = this.tanks[by];
        if (src === t)
            t.selfDmg += real;
        else if (src)
            src.dealt += real;
        this.hits.set(i, (this.hits.get(i) ?? 0) + real);
        const pop = this.pops.find((p) => p.slot === t.slot && p.age < 12);
        if (pop)
            pop.n += real;
        else
            this.pops.push({ slot: t.slot, n: real, age: 0 });
        if (t.hp <= 0)
            this.kill(t, by, how);
    }
    kill(t, by, how) {
        if (!t.alive)
            return;
        t.alive = false;
        t.hp = 0;
        t.deaths++;
        t.plan = null;
        const src = this.tanks[by];
        if (src && src !== t)
            src.kills++;
        const cx = t.x + 0.5;
        const cy = Math.floor(t.y) + 1.5;
        if (how === 'sank') {
            this.blasts.push({ x: cx, y: Math.max(cy, this.water), r: 5, age: 0, dur: 12, kind: K_SPLASH });
            this.ctx.feed(`${t.nick} sank beneath the water`, t.slot);
            return;
        }
        this.blasts.push({ x: cx, y: cy, r: 7, age: 0, dur: 18, kind: K_DEATH });
        this.carve(cx, cy - 1, 3);
        if (src && src !== t)
            this.ctx.feed(`${t.nick} was blown off the hill by ${src.nick}`, src.slot);
        else if (src === t)
            this.ctx.feed(how === 'fall' ? `${t.nick} drove off a cliff` : `${t.nick} blew themselves up`, t.slot);
        else
            this.ctx.feed(`${t.nick} was destroyed`, t.slot);
    }
    // ---- bots ----
    botTick(t) {
        const p = t.plan;
        if (!p)
            return;
        const fast = this.fast;
        if (p.stage === 'wait') {
            if (!fast && --p.t > 0)
                return;
            this.botDecide(t, p);
        }
        if (p.stage === 'drive') {
            if (t.x !== p.goalX && t.fuel > 0 && p.stuck < 8) {
                p.stuck = t.x === p.lastX ? p.stuck + 1 : 0;
                p.lastX = t.x;
                t.drive = Math.sign(p.goalX - t.x);
                t.driveT = 2;
                return;
            }
            if (t.fallFrom >= 0)
                return; // let it land before aiming
            t.drive = 0;
            this.planShot(t, p);
        }
        if (p.stage === 'aim') {
            t.weapon = p.weapon;
            if (fast) {
                t.angle = p.angle;
                t.power = p.power;
            }
            else {
                t.angle += clamp(p.angle - t.angle, -4, 4);
                t.power += clamp(p.power - t.power, -4, 4);
            }
            if (t.angle === p.angle && t.power === p.power) {
                p.stage = 'fire';
                p.t = fast ? 0 : 6 + this.rng.int(8);
            }
            return;
        }
        if (p.stage === 'fire' && (fast || --p.t <= 0)) {
            t.plan = null;
            this.fire(t);
        }
    }
    botDecide(t, p) {
        p.stage = 'drive';
        p.goalX = t.x;
        p.lastX = t.x;
        if (this.fast)
            return;
        if (this.sd && this.water + 6 >= t.y) {
            // The water is coming: head for the higher ground nearby.
            let best = t.x;
            for (let x = t.x - 7; x <= t.x + 7; x++)
                if (x >= 2 && x <= this.W - 3 && this.groundAt(x) > this.groundAt(best))
                    best = x;
            p.goalX = best;
        }
        else if (this.rng.chance([0.14, 0.12, 0.07][this.skill])) {
            p.goalX = clamp(t.x + (this.rng.chance(0.5) ? -1 : 1) * (2 + this.rng.int(4)), 2, this.W - 3);
        }
    }
    botWeapon(t, target, foes) {
        const has = (w) => t.ammo[w] !== 0;
        if (has(HEAVY) && (target.hp > 45 || foes >= 3) && this.rng.chance([0.25, 0.45, 0.6][this.skill]))
            return HEAVY;
        if (has(TRIPLE) && this.rng.chance(0.3))
            return TRIPLE;
        const valley = this.hAt(target.x - 6) > target.y + 2 && this.hAt(target.x + 6) > target.y + 2;
        if (has(ROLLER) && valley && this.rng.chance(0.5))
            return ROLLER;
        if (has(DIRT) && this.rng.chance([0.15, 0.1, 0.06][this.skill]))
            return DIRT;
        return SHELL;
    }
    /** Rehearse a shot against the ground as it is now. */
    simulate(t, owner, angle, power, w, wind) {
        const s = this.makeShot(t, owner, angle, power, w, wind);
        for (let i = 0; i <= MAX_FLIGHT + 100; i++) {
            const hit = this.advance(s, false);
            if (hit)
                return hit;
        }
        return { at: 'fizzle', x: s.x, y: s.y, tank: -1 };
    }
    scoreShot(t, owner, target, angle, power, w, wind) {
        const hit = this.simulate(t, owner, angle, power, w, wind);
        if (hit.at === 'lost' || hit.at === 'fizzle')
            return 1000;
        const tt = this.tanks[target];
        let score = hit.tank === target ? 0 : this.boxDist(tt, hit.x, hit.y);
        if (hit.tank >= 0 && hit.tank !== owner && hit.tank !== target)
            score = Math.min(score, 1.5);
        const reach = w === DIRT ? WEAPONS[DIRT].crater : WEAPONS[w].blast;
        if (this.boxDist(t, hit.x, hit.y) < reach + 1)
            score += 60; // would hit ourselves
        return score;
    }
    planShot(t, p) {
        const owner = this.tanks.indexOf(t);
        const foes = this.tanks.map((o, i) => ({ o, i })).filter((f) => f.i !== owner && f.o.alive && !f.o.out);
        p.stage = 'aim';
        if (!foes.length) {
            p.angle = 90;
            p.power = 20;
            p.weapon = SHELL;
            return;
        }
        // Stay on the same rival most of the time, so the shots can walk onto it.
        let pick = foes.find((f) => f.o.slot === t.focus && this.rng.chance(0.75));
        if (!pick && this.skill === 0)
            pick = this.rng.pick(foes);
        if (!pick) {
            const rank = foes.map((f) => ({ f, s: Math.abs(f.o.x - t.x) * (this.skill === 2 ? 0.6 : 1) + f.o.hp * (this.skill === 2 ? 0.5 : 0.25) + this.rng.next() * 25 }));
            rank.sort((a, b) => a.s - b.s);
            pick = rank[0].f;
        }
        t.streak = pick.o.slot === t.focus ? t.streak + 1 : 0;
        t.focus = pick.o.slot;
        const w = this.botWeapon(t, pick.o, foes.length);
        // Bots misjudge the wind and their own aim, less with every shot at the same rival.
        const sharpen = Math.max(0.35, 1 - 0.22 * t.streak);
        const wind = this.wind * (1 + (this.rng.next() * 2 - 1) * [0.6, 0.3, 0][this.skill] * sharpen);
        const dir = pick.o.x >= t.x ? 1 : -1;
        let best = { a: dir > 0 ? 45 : 135, p: 60, s: Infinity };
        for (let a = 8; a <= 84; a += 4) {
            for (let pw = 15; pw <= 100; pw += 5) {
                const ang = dir > 0 ? a : 180 - a;
                const s = this.scoreShot(t, owner, pick.i, ang, pw, w, wind);
                if (s < best.s)
                    best = { a: ang, p: pw, s };
            }
        }
        const coarse = { ...best };
        for (let da = -3; da <= 3; da++) {
            for (let dp = -4; dp <= 4; dp++) {
                const ang = clamp(coarse.a + da, 0, 180);
                const pw = clamp(coarse.p + dp, 5, 100);
                const s = this.scoreShot(t, owner, pick.i, ang, pw, w, wind);
                if (s < best.s)
                    best = { a: ang, p: pw, s };
            }
        }
        // Human-sized aiming error, but no bot knowingly drops a shell at its own feet.
        const jitter = () => this.rng.next() + this.rng.next() - 1;
        const reach = (w === DIRT ? WEAPONS[DIRT].crater : WEAPONS[w].blast) + 1;
        p.angle = best.a;
        p.power = best.p;
        for (let k = 0; k < 3; k++) {
            const a = clamp(Math.round(best.a + jitter() * [10, 6, 1.5][this.skill] * sharpen), 0, 180);
            const pw = clamp(Math.round(best.p + jitter() * [14, 9, 2.5][this.skill] * sharpen), 5, 100);
            const hit = this.simulate(t, owner, a, pw, w, wind);
            if (hit.at !== 'lost' && hit.at !== 'fizzle' && this.boxDist(t, hit.x, hit.y) < reach)
                continue;
            p.angle = a;
            p.power = pw;
            break;
        }
        p.weapon = w;
    }
    // ---- views ----
    view(_slot) {
        if (this.hDirty) {
            this.hEnc = encode(this.h);
            this.hDirty = false;
        }
        const turn = this.phase === 'aim' || this.phase === 'fly' || this.phase === 'settle';
        return {
            W: this.W,
            H: this.H,
            t: this.hEnc,
            o: this.oEnc,
            wl: this.water,
            k: this.tanks.map((t) => [
                t.slot,
                t.x,
                Math.floor(t.y),
                t.hp,
                t.alive ? 1 : 0,
                t.out ? 1 : 0,
                t.angle,
                t.power,
                t.weapon,
                t.fuel,
                t.wins,
                this.buried(t) ? 1 : 0,
                t.dealt,
                ...t.ammo.slice(1),
            ]),
            cur: turn ? (this.tanks[this.cur]?.slot ?? -1) : -1,
            ph: this.phase,
            tl: this.phase === 'aim' ? Math.ceil(this.turnT / SEC) : 0,
            wd: this.wind,
            pr: this.shots.map((s) => [Math.floor(s.x), Math.floor(s.y), s.w, s.roll ? 1 : 0, ...s.trail.slice(2)]),
            ex: this.blasts.map((b) => [Math.round(b.x), Math.round(b.y), b.r, b.age, b.dur, b.kind]),
            dm: this.pops.map((p) => [p.slot, p.n, p.age]),
            r: this.round,
            T: this.target,
            sd: this.sd ? 0 : Math.max(1, this.sdTurn - this.turnNo + 1),
            tc: this.tc,
            cd: this.phase === 'count' ? Math.ceil(this.phaseT / SEC) : 0,
            m: this.banner,
        };
    }
    standings() {
        return [...this.tanks]
            .sort((a, b) => Number(a.out) - Number(b.out) || b.wins - a.wins || b.dealt - a.dealt || b.kills - a.kills)
            .map((t) => ({
            slot: t.slot,
            nick: t.nick,
            score: t.wins,
            detail: `${t.dealt} damage · ${t.kills} kill${t.kills === 1 ? '' : 's'}${t.out ? ' · left' : ''}`,
        }));
    }
    summary() {
        const lines = [`${this.round} round${this.round === 1 ? '' : 's'} played · score = rounds won, then damage dealt`];
        if (this.best)
            lines.push(`best shot: ${this.best.nick}, ${this.best.dmg} damage with the ${WEAPONS[this.best.weapon].name.toLowerCase()}`);
        const top = [...this.tanks].sort((a, b) => b.dealt - a.dealt)[0];
        if (top && top.dealt)
            lines.push(`heaviest hitter: ${top.nick} (${top.dealt} damage)`);
        const sniper = [...this.tanks].sort((a, b) => b.direct - a.direct)[0];
        if (sniper && sniper.direct >= 2)
            lines.push(`sharpshooter: ${sniper.nick} (${sniper.direct} direct hits)`);
        const oops = [...this.tanks].sort((a, b) => b.selfDmg - a.selfDmg)[0];
        if (oops && oops.selfDmg >= 15)
            lines.push(`own goal award: ${oops.nick} (${oops.selfDmg} damage to themselves)`);
        const faller = [...this.tanks].sort((a, b) => b.fell - a.fell)[0];
        if (faller && faller.fell >= 10)
            lines.push(`longest drop: ${faller.nick} (${faller.fell} px)`);
        return lines;
    }
}
const PHASES = new Set(['count', 'aim', 'fly', 'settle', 'round', 'over']);
function num(x, lo, hi, def = 0) {
    return typeof x === 'number' && Number.isFinite(x) ? clamp(Math.round(x), lo, hi) : def;
}
function heights(s, max) {
    const out = new Int16Array(s.length);
    for (let i = 0; i < s.length; i++) {
        const v = ALPHA.indexOf(s[i]);
        if (v < 0)
            return null;
        out[i] = Math.min(v, max);
    }
    return out;
}
/** Validate a frame from the network; every number is clamped before use. */
function parse(f) {
    const v = f;
    if (!v || typeof v !== 'object' || typeof v.t !== 'string' || typeof v.o !== 'string' || !Array.isArray(v.k))
        return null;
    if (!Number.isInteger(v.W) || !Number.isInteger(v.H) || v.W < 20 || v.W > 200 || v.H < 6 || v.H > 60)
        return null;
    if (v.t.length !== v.W || v.o.length !== v.W || typeof v.ph !== 'string' || !PHASES.has(v.ph))
        return null;
    const PH = v.H * 2;
    const h = heights(v.t, PH);
    const o = heights(v.o, PH);
    if (!h || !o)
        return null;
    const tanks = [];
    for (const r of v.k.slice(0, 16)) {
        if (!Array.isArray(r))
            continue;
        tanks.push({
            slot: num(r[0], 0, 63),
            x: num(r[1], 0, v.W - 1),
            y: num(r[2], 0, PH),
            hp: num(r[3], 0, MAX_HP),
            alive: r[4] === 1,
            out: r[5] === 1,
            angle: num(r[6], 0, 180, 90),
            power: num(r[7], 0, 100),
            weapon: num(r[8], 0, WEAPONS.length - 1),
            fuel: num(r[9], 0, FUEL),
            wins: num(r[10], 0, 99),
            buried: r[11] === 1,
            dealt: num(r[12], 0, 99999),
            ammo: [-1, num(r[13], 0, 9), num(r[14], 0, 9), num(r[15], 0, 9), num(r[16], 0, 9)],
        });
    }
    const list = (x, n) => (Array.isArray(x) ? x.slice(0, n).filter((e) => Array.isArray(e)) : []);
    return {
        v: {
            ...v,
            wl: num(v.wl, 0, PH + 2),
            cur: num(v.cur, -1, 63, -1),
            tl: num(v.tl, 0, 999),
            wd: num(v.wd, -10, 10),
            pr: list(v.pr, 12),
            ex: list(v.ex, 24),
            dm: list(v.dm, 24),
            r: num(v.r, 0, 999),
            T: num(v.T, 1, 99, 3),
            sd: num(v.sd, 0, 999),
            tc: num(v.tc, 0, 1e9),
            cd: num(v.cd, 0, 99),
            m: typeof v.m === 'string' ? clean(v.m, 80) : '',
        },
        PH,
        h,
        o,
        tanks,
    };
}
const SKY = C.black;
// Deep soil gets a textured glyph instead of a flat color.
const DEEP = 16;
const DEEPER = 17;
const TEXTURE = {
    [DEEP]: { ch: '▓', fg: C.yellow, bg: C.black },
    [DEEPER]: { ch: '▒', fg: C.yellow, bg: C.black },
};
/** A flat color for a pixel when it shares a cell with something else. */
function solidColor(c) {
    return TEXTURE[c]?.fg ?? c;
}
const AIR = 0;
const GROUND = 1;
const WATER = 2;
const THING = 3;
/** Darker partner of each seat color, for treads and buried hulls. */
function darkOf(c) {
    return c >= 9 && c <= 14 ? c - 8 : c === C.bwhite ? C.white : C.gray;
}
function hpColor(hp) {
    return hp > 60 ? C.bgreen : hp > 30 ? C.byellow : C.bred;
}
/** A small stable hash for stars and textures. */
function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
}
class TanksClient {
    last = null;
    lastParsed = null;
    rep = { key: '', at: 0, n: 0 };
    seenTc = -1;
    tcAt = 0;
    get(frame) {
        if (frame !== this.last) {
            this.last = frame;
            this.lastParsed = parse(frame);
        }
        return this.lastParsed;
    }
    measure(frame, aw, ah) {
        const p = this.get(frame);
        if (!p)
            return null;
        const w = p.v.W;
        const h = p.v.H + HUD;
        return w <= aw && h <= ah ? { w, h } : null;
    }
    need(frame) {
        const p = this.get(frame);
        return p ? { w: p.v.W, h: p.v.H + HUD } : { w: 60, h: 18 };
    }
    /** Repeated presses of the same key speed up: 1, 2, 3, then 5 per press. */
    accel(key, now, shift) {
        if (shift) {
            this.rep.key = '';
            return 10;
        }
        if (key === this.rep.key && now - this.rep.at < 170)
            this.rep.n++;
        else
            this.rep.n = 0;
        this.rep.key = key;
        this.rep.at = now;
        const n = this.rep.n;
        return n < 3 ? 1 : n < 8 ? 2 : n < 14 ? 3 : 5;
    }
    key(k, frame, ctx) {
        if (k.ctrl || k.meta || ctx.me === null)
            return undefined;
        const p = this.get(frame);
        if (!p)
            return undefined;
        const GAME_KEYS = ['left', 'right', 'up', 'down', 'w', 's', 'a', 'd', 'tab', 'space', 'enter', 'f', '1', '2', '3', '4', '5'];
        if (!GAME_KEYS.includes(k.name))
            return undefined;
        const me = p.tanks.find((t) => t.slot === ctx.me);
        if (!me || !me.alive || me.out)
            return undefined;
        // Keep game keys away from the chat (Tab) while we wait for our turn.
        if (p.v.ph !== 'aim' || p.v.cur !== ctx.me)
            return null;
        switch (k.name) {
            case 'left':
                return { k: 'a', d: this.accel('a+', ctx.now, k.shift) };
            case 'right':
                return { k: 'a', d: -this.accel('a-', ctx.now, k.shift) };
            case 'up':
            case 'w':
                return { k: 'p', d: this.accel('p+', ctx.now, k.shift) };
            case 'down':
            case 's':
                return { k: 'p', d: -this.accel('p-', ctx.now, k.shift) };
            case 'a':
                return { k: 'm', d: -1 };
            case 'd':
                return { k: 'm', d: 1 };
            case 'tab':
                return { k: 'w', n: k.shift ? -1 : 1 };
            case 'space':
            case 'enter':
            case 'f':
                return { k: 'f' };
            default:
                return { k: 'w', i: Number(k.name) - 1 };
        }
    }
    help(frame, ctx) {
        const p = this.get(frame);
        if (!p)
            return '';
        const me = p.tanks.find((t) => t.slot === ctx.me);
        if (!me || me.out)
            return 'watching';
        const ph = p.v.ph;
        if (ph === 'aim' && p.v.cur === ctx.me)
            return '←→ angle  ↑↓ power  A/D drive  Tab weapon  Space fire';
        if (ph === 'count')
            return 'get ready: angle, power and wind decide every shot';
        if (ph === 'round' || ph === 'over')
            return 'round over';
        if (!me.alive)
            return 'you were destroyed — back in next round';
        if (ph === 'aim')
            return `${ctx.nick(p.v.cur)} is aiming…`;
        return 'shot in the air…';
    }
    status(frame) {
        const p = this.get(frame);
        if (!p)
            return '';
        return `round ${p.v.r} · first to ${p.v.T}${p.v.sd === 0 && (p.v.ph === 'aim' || p.v.ph === 'fly' || p.v.ph === 'settle') ? ' · SUDDEN DEATH' : ''}`;
    }
    scoreboard(frame, ctx) {
        const p = this.get(frame);
        if (!p)
            return [];
        const rows = [...p.tanks].sort((a, b) => Number(a.out) - Number(b.out) || b.wins - a.wins || b.dealt - a.dealt);
        const lines = [];
        for (const t of rows) {
            const name = fit(ctx.nick(t.slot), 11);
            const turn = t.slot === p.v.cur ? ' ◄' : '';
            lines.push({
                slot: t.slot,
                text: `${pad(name, 11)} ${'♦'.repeat(Math.min(t.wins, 6)) || '·'}${t.out ? ' left' : t.alive ? turn : ' ×'}`,
                fg: t.slot === ctx.me ? C.bwhite : t.alive ? -1 : C.gray,
                at: t.slot === ctx.me ? BOLD : 0,
            });
            if (t.out)
                continue;
            const bar = Math.round((t.hp / MAX_HP) * 10);
            lines.push({ text: `   ${'█'.repeat(bar)}${'░'.repeat(10 - bar)} ${pad(String(t.hp), 3, 'right')}  ${t.dealt} dmg`, fg: t.alive ? hpColor(t.hp) : C.gray });
        }
        const me = p.tanks.find((t) => t.slot === ctx.me);
        lines.push({ text: '' });
        if (me && !me.out) {
            lines.push({ text: 'your weapons (1-5, Tab):', fg: C.gray });
            lines.push({ text: WEAPONS.map((w, i) => `${w.icon}${i === 0 ? '∞' : me.ammo[i]}`).join('  '), fg: C.gray });
        }
        lines.push({ text: p.v.sd === 0 ? 'the water is rising!' : `water rises in ${p.v.sd} turn${p.v.sd === 1 ? '' : 's'}`, fg: p.v.sd === 0 ? C.bcyan : C.gray });
        return lines;
    }
    draw(s, frame, ctx) {
        const p = this.get(frame);
        if (!p)
            return;
        if (p.v.tc !== this.seenTc) {
            this.seenTc = p.v.tc;
            this.tcAt = ctx.now;
        }
        this.field(s.region(0, 1, p.v.W, p.v.H), p, ctx);
        this.hudTop(s.region(0, 0, p.v.W, 1), p, ctx);
        this.hudBottom(s.region(0, p.v.H + 1, p.v.W, 1), p, ctx);
    }
    // ---- the field ----
    field(F, p, ctx) {
        const { v, PH, h, o } = p;
        const W = v.W;
        const blink = Math.floor(ctx.now / 250) % 2 === 0;
        const px = new Int8Array(W * PH).fill(SKY);
        // what each pixel is: sky, ground, water, or a thing (tank, shot, blast)
        const kind = new Uint8Array(W * PH);
        const set = (x, y, c, k = THING) => {
            const xi = Math.floor(x);
            const yi = Math.floor(y);
            if (xi < 0 || xi >= W || yi < 0 || yi >= PH)
                return;
            const i = (PH - 1 - yi) * W + xi;
            px[i] = c;
            kind[i] = k;
        };
        const ground = (x, y) => x >= 0 && x < W && y >= 0 && y < (h[x] ?? 0);
        // ground: grass where the surface survived, soil and clay where it was dug
        for (let x = 0; x < W; x++) {
            const top = h[x];
            const surf = o[x];
            const intact = top >= surf;
            const band = 4 + (hash(x >> 2, 7) % 3);
            for (let y = 0; y < top; y++) {
                let c;
                if (y >= surf)
                    c = C.yellow; // piled dirt
                else {
                    const d = surf - 1 - y;
                    if (intact && d === 0)
                        c = C.bgreen;
                    else if (d < band + 2)
                        c = C.yellow;
                    else
                        c = d < band + 9 ? DEEP : DEEPER;
                }
                set(x, y, c, GROUND);
            }
        }
        // water
        if (v.wl > 0) {
            for (let x = 0; x < W; x++)
                for (let y = h[x]; y < Math.min(v.wl, PH); y++)
                    set(x, y, y === v.wl - 1 ? C.bcyan : C.blue, WATER);
        }
        // tanks
        for (const t of p.tanks) {
            if (t.out)
                continue;
            const col = t.alive ? seatColor(t.slot) : C.gray;
            const dark = t.alive ? darkOf(col) : C.black;
            const pix = (x, y, c) => set(x, y, ground(x, y) ? (t.alive ? dark : C.black) : c);
            for (let dx = -2; dx <= 2; dx++)
                pix(t.x + dx, t.y, t.alive && dx % 2 === 0 ? C.white : C.gray);
            for (let dx = -2; dx <= 2; dx++)
                pix(t.x + dx, t.y + 1, col);
            for (let dx = -1; dx <= 1; dx++)
                pix(t.x + dx, t.y + 2, col);
            const a = (t.angle * Math.PI) / 180;
            const active = t.slot === v.cur && v.ph === 'aim';
            const barrel = t.alive ? (active ? C.bwhite : col) : C.gray;
            const lenB = t.alive ? 3 : 2;
            for (let r = 1; r <= lenB; r++)
                pix(t.x + 0.5 + Math.cos(a) * (r + 0.2), t.y + 2.5 + Math.sin(a) * (r + 0.2), barrel);
            if (active && t.alive) {
                // short aim line: longer with more power, never the full arc
                const dots = 1 + Math.floor(t.power / 25);
                for (let k = 0; k < dots; k++) {
                    const r = 5 + k * 2;
                    set(t.x + 0.5 + Math.cos(a) * r, t.y + 2.5 + Math.sin(a) * r, blink || k < dots - 1 ? C.bwhite : C.gray);
                }
            }
        }
        // shots and their trails
        const TRAIL = [C.byellow, C.yellow, C.bred, C.red, C.gray];
        for (const s of v.pr) {
            const x = num(s[0], -1, W);
            const y = num(s[1], -1, 10000);
            const w = num(s[2], 0, WEAPONS.length - 1);
            let lx = x;
            let ly = y;
            for (let k = 0; k + 1 < Math.min(s.length - 4, 10); k += 2) {
                const tx = num(s[4 + k], -1, W);
                const ty = num(s[5 + k], -1, 10000);
                this.line(lx, ly, tx, ty, (xx, yy) => {
                    if (!ground(xx, yy))
                        set(xx, yy, w === DIRT ? C.yellow : TRAIL[k >> 1] ?? C.gray);
                });
                lx = tx;
                ly = ty;
            }
            set(x, y, w === ROLLER ? C.bmagenta : w === DIRT ? C.byellow : C.bwhite);
        }
        // blasts
        for (const b of v.ex)
            this.blast(set, num(b[0], -50, W + 50), num(b[1], -50, PH + 50), num(b[2], 1, 14), num(b[3], 0, 99), num(b[4], 1, 99, 10), num(b[5], 0, 9));
        // compose pixels into cells: the filled half of a half block is always the
        // solid part, so the plain glyphs alone still trace the hills
        for (let r = 0; r < v.H; r++) {
            for (let x = 0; x < W; x++) {
                const ti = 2 * r * W + x;
                const bi = ti + W;
                const top = px[ti];
                const bot = px[bi];
                const kt = kind[ti];
                const kb = kind[bi];
                if (kt === AIR && kb === AIR) {
                    const hs = hash(x, r);
                    if (hs % 53 === 0 && r < v.H - 4)
                        F.put(x, r, (hs >> 8) % 7 === 0 && (Math.floor(ctx.now / 900) + x) % 3 !== 0 ? '+' : '·', (hs >> 4) % 3 ? C.gray : C.white, SKY, 0);
                    else
                        F.put(x, r, ' ', -1, SKY, 0);
                }
                else if (!ctx.color) {
                    const g = kt === WATER && kb === WATER ? '≈' : kt === AIR ? '▄' : kb === AIR ? '▀' : '█';
                    F.put(x, r, g, -1, -1, 0);
                }
                else if (kt === AIR)
                    F.put(x, r, '▄', solidColor(bot), SKY, 0);
                else if (kb === AIR)
                    F.put(x, r, '▀', solidColor(top), SKY, 0);
                else if (kt === WATER && kb === WATER)
                    F.put(x, r, (x + r + Math.floor(ctx.now / 512)) % 4 ? ' ' : '≈', C.cyan, C.blue, 0);
                else if (kt === GROUND && kb === GROUND) {
                    // soil seams are decoration: whole cells, darker and grainier deep down
                    const tex = TEXTURE[top];
                    if (tex)
                        F.put(x, r, tex.ch, tex.fg, tex.bg, 0);
                    else
                        F.put(x, r, '█', top, top, 0);
                }
                else
                    F.put(x, r, '▀', solidColor(top), solidColor(bot), 0);
            }
        }
        this.labels(F, p, ctx);
        this.markers(F, p, ctx, blink);
        this.overlay(F, p, ctx, blink);
    }
    /** Every pixel on the segment between two points. */
    line(x0, y0, x1, y1, fn) {
        const n = Math.min(40, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
        for (let i = 1; i <= n; i++)
            fn(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n));
    }
    blast(set, x, y, r, age, dur, kind) {
        const f = Math.min(1, age / dur);
        if (kind === DIRT) {
            const rr = r * (0.35 + f);
            for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++)
                for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
                    const d = Math.hypot(dx, dy);
                    if (d <= rr && d > rr - 1.3 && hash(x + dx, y + dy + age) % 3)
                        set(x + dx, y + dy, f < 0.5 ? C.byellow : C.yellow);
                }
            return;
        }
        if (kind === K_SPLASH) {
            const hgt = Math.round(r * 1.6 * Math.sin(Math.PI * f));
            for (let dx = -2; dx <= 2; dx++) {
                const col = hgt - Math.abs(dx) * 2;
                for (let k = 0; k < col; k++)
                    if (hash(x + dx, k + age) % 4)
                        set(x + dx, y + k, k > col - 2 ? C.bwhite : C.bcyan);
            }
            return;
        }
        const grow = Math.min(1, 0.35 + f * 2.4);
        const rr = r * (kind === K_DEATH ? 1 : grow);
        const R = Math.ceil(rr);
        for (let dy = -R; dy <= R; dy++) {
            for (let dx = -R; dx <= R; dx++) {
                const d = Math.hypot(dx, dy);
                if (d > rr)
                    continue;
                const q = d / rr;
                let c;
                if (f < 0.3)
                    c = q < 0.45 ? C.bwhite : q < 0.8 ? C.byellow : C.bred;
                else if (f < 0.6)
                    c = q < 0.35 ? C.byellow : q < 0.75 ? C.bred : C.red;
                else {
                    // smoke: thins out as it fades
                    if (hash(x + dx, y + dy + age) % 10 >= Math.round((1 - f) * 14))
                        continue;
                    c = f < 0.8 ? C.red : C.gray;
                }
                set(x + dx, y + dy, c);
            }
        }
    }
    labels(F, p, ctx) {
        const { v, PH, h } = p;
        const live = p.tanks.filter((t) => !t.out);
        const cellOf = (y) => Math.floor((PH - 1 - y) / 2);
        for (const t of live) {
            const top = Math.max(t.y + 5, t.buried ? h[t.x] - 1 : 0);
            const barRow = cellOf(top + 1);
            const nameRow = barRow - 1;
            // room for the name: up to the next tank on either side
            let room = 12;
            for (const o of live)
                if (o !== t)
                    room = Math.min(room, Math.abs(o.x - t.x) - 1);
            room = Math.max(3, room);
            const col = t.alive ? seatColor(t.slot) : C.gray;
            const active = t.slot === v.cur && t.alive;
            if (!ctx.color && t.alive) {
                // no colors: mark the hull with the seat number so tanks can be told apart
                F.text(clamp(t.x - 1, 0, v.W - 3), cellOf(t.y + 1), `[${(t.slot + 1) % 10}]`, -1, -1, BOLD);
            }
            // While a tank aims, its tag steps aside for the aim line (the HUD names it).
            if (active && v.ph === 'aim')
                continue;
            if (t.alive && barRow >= 0 && barRow < v.H) {
                const fill = Math.ceil((t.hp / MAX_HP) * 5);
                for (let k = 0; k < 5; k++)
                    F.put(t.x - 2 + k, barRow, '▄', k < fill ? hpColor(t.hp) : C.gray, SKY, 0);
            }
            const row = clamp(nameRow, 0, v.H - 1);
            const name = fit(ctx.nick(t.slot), room);
            const x0 = clamp(t.x - (name.length >> 1), 0, v.W - name.length);
            if (!ctx.color)
                F.text(x0, row, name, -1, -1, active ? REVERSE | BOLD : t.alive ? BOLD : DIM);
            else
                F.text(x0, row, name, active ? C.black : col, active ? col : SKY, active || t.slot === ctx.me ? BOLD : 0);
        }
        // damage numbers float up from the tank that took them
        for (const d of v.dm) {
            const t = live.find((x) => x.slot === num(d[0], -1, 63, -1));
            if (!t)
                continue;
            const n = num(d[1], 0, 999);
            const age = num(d[2], 0, 99);
            const row = cellOf(Math.max(t.y + 5, h[t.x]) + 1) - 2 - Math.floor(age / 8);
            if (row < 0 || row >= v.H || !n)
                continue;
            const label = `-${n}`;
            F.text(clamp(t.x - (label.length >> 1), 0, v.W - label.length), row, label, n >= 30 ? C.byellow : C.bred, SKY, BOLD);
        }
    }
    markers(F, p, ctx, blink) {
        // Shots above the top edge keep flying: show where they are.
        for (const s of p.v.pr) {
            const y = num(s[1], -1, 10000);
            if (y < p.PH)
                continue;
            const x = num(s[0], -1, p.v.W);
            if (x >= 0 && x < p.v.W)
                F.put(x, 0, '▲', blink ? C.byellow : C.bwhite, SKY, BOLD);
        }
        if (p.v.ph === 'count' && ctx.me !== null) {
            const me = p.tanks.find((t) => t.slot === ctx.me && !t.out);
            if (me) {
                const row = Math.floor((p.PH - 1 - (me.y + 6)) / 2) - 2;
                F.text(clamp(me.x - 3, 0, p.v.W - 7), clamp(row, 0, p.v.H - 1), ' YOU ▼ ', C.black, C.bwhite, BOLD);
            }
        }
    }
    overlay(F, p, ctx, blink) {
        const { v } = p;
        const mid = Math.floor(F.h / 2);
        if (v.ph === 'count') {
            // Up in the sky band, clear of the hills (which top out near 60% of the height).
            const big = F.h >= 24 && bigWidth(String(v.cd)) + 6 < F.w;
            const boxW = Math.min(F.w - 2, Math.max(22, v.m.length + 6));
            const boxH = big ? 9 : 4;
            const bx = (F.w - boxW) >> 1;
            const by = 0;
            F.fill(bx, by, boxW, boxH, ' ', -1, C.black);
            F.box(bx, by, boxW, boxH, C.bblue, C.black, 'single');
            F.center(by + 1, v.m, C.bwhite, C.black, BOLD, bx + 1, boxW - 2);
            if (big)
                bigCenter(F, by + 3, String(v.cd), C.byellow, 'big', bx, boxW);
            else
                F.center(by + 2, `starts in ${v.cd}`, C.bwhite, C.black, BOLD, bx + 1, boxW - 2);
            return;
        }
        if (v.ph === 'round' || v.ph === 'over') {
            F.center(mid, ` ${fit(v.m, F.w - 4)} `, C.black, C.byellow, BOLD);
            return;
        }
        const fresh = v.ph === 'aim' && ctx.now - this.tcAt < 1600;
        if (v.m && v.ph === 'aim')
            F.center(1, ` ${fit(v.m, F.w - 4)} `, C.bwhite, C.blue, BOLD);
        else if (fresh && v.cur >= 0) {
            const mine = v.cur === ctx.me;
            const label = mine ? ' YOUR TURN — FIRE AWAY ' : ` ${fit(ctx.nick(v.cur), 16).toUpperCase()} IS UP `;
            F.center(1, label, C.black, mine ? (blink ? C.bwhite : C.byellow) : seatColor(v.cur), BOLD);
        }
        const me = p.tanks.find((t) => t.slot === ctx.me);
        if (ctx.me === null)
            F.center(F.h - 1, ' spectating — you join next match ', C.gray, C.black);
        else if (me && !me.alive && !me.out)
            F.center(F.h - 1, ' you were destroyed — watch the rest of the round ', C.black, C.bred, BOLD);
    }
    // ---- HUD ----
    hudTop(s, p, ctx) {
        const { v } = p;
        s.fill(0, 0, s.w, 1, ' ', -1, C.black);
        const blink = Math.floor(ctx.now / 250) % 2 === 0;
        let x = 1;
        const active = p.tanks.find((t) => t.slot === v.cur);
        if (active && (v.ph === 'aim' || v.ph === 'fly' || v.ph === 'settle')) {
            const mine = active.slot === ctx.me;
            const label = ` ▶ ${mine ? 'YOU' : fit(ctx.nick(active.slot), 12)} `;
            x += s.text(x, 0, label, C.black, ctx.color ? seatColor(active.slot) : -1, BOLD | (ctx.color ? 0 : REVERSE)) + 1;
            x += s.text(x, 0, `♥${active.hp}`, hpColor(active.hp), C.black, BOLD) + 1;
            if (v.ph === 'aim') {
                const warn = v.tl <= 5;
                x += s.text(x, 0, `${pad(String(v.tl), 2, 'right')}s`, warn ? C.bred : C.bwhite, C.black, BOLD | (warn && blink ? REVERSE : 0)) + 1;
            }
            else
                x += s.text(x, 0, v.ph === 'fly' ? 'fire!' : '', C.byellow, C.black, BOLD) + 1;
        }
        else if (v.ph === 'count')
            x += s.text(x, 0, `round ${v.r} · first to ${v.T}`, C.bwhite, C.black, BOLD);
        else
            x += s.text(x, 0, `round ${v.r} over`, C.bwhite, C.black, BOLD);
        // wind, centered: one arrow per 2.5 points
        const n = Math.ceil(Math.abs(v.wd) / 2.5);
        const arrows = v.wd < 0 ? '◄'.repeat(n) : '►'.repeat(n);
        const wind = v.wd === 0 ? 'wind  calm' : v.wd < 0 ? `wind ${arrows} ${-v.wd}` : `wind ${v.wd} ${arrows}`;
        const wx = Math.max(x + 1, (s.w - wind.length) >> 1);
        s.text(wx, 0, 'wind', C.gray, C.black);
        s.text(wx + 5, 0, wind.slice(5), v.wd === 0 ? C.gray : Math.abs(v.wd) >= 7 ? C.bcyan : C.cyan, C.black, BOLD);
        // right: rounds or the water
        const playing = v.ph === 'aim' || v.ph === 'fly' || v.ph === 'settle';
        const warn = playing && v.sd <= 3;
        const right = !playing ? `R${v.r} · to ${v.T}` : v.sd === 0 ? 'SUDDEN DEATH' : v.sd <= 3 ? `water in ${v.sd}` : `R${v.r} · to ${v.T}`;
        const rx = s.w - right.length - 1;
        if (rx > wx + wind.length + 1)
            s.text(rx, 0, right, warn ? (v.sd === 0 && blink ? C.bwhite : C.bcyan) : C.gray, C.black, warn ? BOLD : 0);
    }
    hudBottom(s, p, ctx) {
        const { v } = p;
        s.fill(0, 0, s.w, 1, ' ', -1, C.black);
        const t = p.tanks.find((x) => x.slot === v.cur) ?? p.tanks.find((x) => x.slot === ctx.me && !x.out);
        if (!t || v.ph === 'count' || v.ph === 'round' || v.ph === 'over') {
            s.center(0, 'angle · power · wind · fire — last tank on the hill wins', C.gray, C.black);
            return;
        }
        const mine = t.slot === ctx.me && v.ph === 'aim' && v.cur === ctx.me;
        const hot = mine ? C.bwhite : C.white;
        const wide = s.w >= 72;
        let x = 1;
        const elev = t.angle <= 90 ? t.angle : 180 - t.angle;
        const dir = t.angle < 88 ? '►' : t.angle > 92 ? '◄' : '▲';
        x += s.text(x, 0, 'angle ', C.gray, C.black);
        x += s.text(x, 0, `${pad(String(elev), 2, 'right')}°${dir}`, hot, C.black, BOLD) + 2;
        x += s.text(x, 0, wide ? 'power ' : 'pow ', C.gray, C.black);
        const bw = s.w >= 84 ? 12 : wide ? 10 : 6;
        const fill = Math.round((t.power / 100) * bw);
        for (let k = 0; k < bw; k++)
            s.put(x + k, 0, k < fill ? '█' : '░', k < fill ? (k < bw * 0.5 ? C.bgreen : k < bw * 0.8 ? C.byellow : C.bred) : C.gray, C.black, 0);
        x += bw;
        x += s.text(x, 0, ` ${pad(String(t.power), 3, 'right')}`, hot, C.black, BOLD) + 2;
        const w = WEAPONS[t.weapon];
        const ammo = t.weapon === SHELL ? '∞' : `×${t.ammo[t.weapon]}`;
        x += s.text(x, 0, `${w.icon} ${w.name} ${ammo}`, w.fg, C.black, BOLD) + 2;
        if (t.buried) {
            s.text(x, 0, 'BURIED — shoot your way out', C.byellow, C.black, BOLD, s.w - x - 1);
            return;
        }
        const fuel = `fuel ${'▮'.repeat(Math.ceil(t.fuel / 2))}${'▯'.repeat(Math.ceil(FUEL / 2) - Math.ceil(t.fuel / 2))}`;
        if (x + fuel.length < s.w) {
            s.text(x, 0, 'fuel ', C.gray, C.black);
            s.text(x + 5, 0, fuel.slice(5), t.fuel > 0 ? C.byellow : C.gray, C.black);
        }
    }
}
export const tanksGame = {
    id: 'tanks',
    title: 'Tank Hill',
    tag: 'angle, power, wind — blow your friends off the hill',
    genre: 'turn-based',
    min: 2,
    max: 8,
    bots: true,
    accent: C.bblue,
    about: 'Take turns lobbing shells across a hillside you can blow apart: set the angle and the power, read the wind (it shifts every turn), fire. Blasts dig craters and tanks fall when the ground goes. Beyond the plain shell you get one Heavy, two Triples, two Dirt bombs to bury a rival or build cover, and two Rollers that tumble downhill. Shots over the top keep flying; off the sides they are lost. Last tank standing takes the round; drag it out and the water rises.',
    controls: ['←→ angle (hold to speed up, Shift = big steps) · ↑↓ power', 'A D drive (a little fuel each turn) · Tab or 1-5 weapon', 'Space fire · T chat · Esc leave'],
    art: ['         ▄▀▀▀▀▀▄         ', '   ▄   ▄▀       ▀▄   ▄   ', '  ▄█▄▄▀           ▀▄▄█▄  ', '▄█████▄           ▄█████▄', '████████▄▄▄▄▄▄▄▄▄████████'],
    settings: [
        { key: 'turn', label: 'Turn timer', choices: [{ v: 20, label: '20 seconds' }, { v: 15, label: '15 seconds' }, { v: 30, label: '30 seconds' }] },
        { key: 'wins', label: 'Win at', choices: [{ v: 3, label: '3 rounds' }, { v: 1, label: '1 round' }, { v: 5, label: '5 rounds' }] },
        { key: 'bots', label: 'Bots', choices: [{ v: 'normal', label: 'Normal' }, { v: 'easy', label: 'Easy' }, { v: 'hard', label: 'Hard' }] },
    ],
    create: (ctx) => new TanksGame(ctx),
    client: () => new TanksClient(),
};
