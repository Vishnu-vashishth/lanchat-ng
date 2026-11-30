import { BOLD, C, REVERSE } from './term/canvas.js';
// The drawing engine behind the drawing games. A canvas is a grid of square
// pixels drawn with half-block characters, so every terminal cell holds two
// of them, one above the other. The artist moves a brush with the arrow keys
// (holding an arrow speeds it up, Shift+arrow jumps), lowers the pen to draw,
// and has nine colors, an eraser, three brush sizes, flood fill, undo, clear,
// and line / box / ring shapes.
//
// The host keeps a Paint per canvas and applies the artist's actions to it;
// views carry the pixels as a short run-length string. Clients decode that,
// draw it, and turn keys into actions with PaintKeys. Actions on the wire:
//
//   { a: 'mv', d: 0-7, n?: 1-4 }   move up/right/down/left or diagonally, n pixels
//   { a: 'pen' }                   pen down / up
//   { a: 'col', c: 0-8 | -1 }      a palette color, or -1 for the eraser
//   { a: 'size', s: 1 | -1 }       brush size, 1 to 3
//   { a: 'fill' } { a: 'undo' } { a: 'clear' }
//   { a: 'shape', k: 'line' | 'rect' | 'oval' }  first press anchors, the next draws
//   { a: 'cancel' }                drop a pending shape
export const PAPER = 15;
export const PALETTE = [0, 9, 3, 11, 10, 12, 5, 13, 8]; // keys 1-9
export const ERASER = -1;
export const MAX_SIZE = 3;
/** The longest single move: Shift+arrow. */
export const JUMP = 4;
/** Key repeats closer together than this (ms) speed the brush up. */
export const REPEAT_MS = 110;
const UNDO_DEPTH = 25;
const HEX = '0123456789abcdef';
/** up, right, down, left, then up-left, up-right, down-left, down-right */
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
export const SHAPES = ['line', 'rect', 'oval'];
const SHAPE_KEY = { line: 'L', rect: 'R', oval: 'O' };
const SHAPE_NAME = { line: 'LINE', rect: 'BOX', oval: 'RING' };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// ---- rasterizing (shared by the host and the artist's preview) ----
/** Every pixel on the straight line from (x0, y0) to (x1, y1), both ends included. */
export function linePoints(x0, y0, x1, y1) {
    const pts = [];
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
        pts.push([x, y]);
        if (x === x1 && y === y1)
            return pts;
        const e2 = 2 * err;
        if (e2 >= dy) {
            err += dy;
            x += sx;
        }
        if (e2 <= dx) {
            err += dx;
            y += sy;
        }
    }
}
/** The 1-pixel outline of a shape spanned by two corners. */
export function shapePoints(shape, x0, y0, x1, y1) {
    if (shape === 'line')
        return linePoints(x0, y0, x1, y1);
    const [l, r] = [Math.min(x0, x1), Math.max(x0, x1)];
    const [t, b] = [Math.min(y0, y1), Math.max(y0, y1)];
    if (shape === 'rect')
        return [...linePoints(l, t, r, t), ...linePoints(r, t, r, b), ...linePoints(r, b, l, b), ...linePoints(l, b, l, t)];
    // An ellipse inside the box, walked in small steps joined by lines so it never has gaps.
    const cx = (l + r) / 2;
    const cy = (t + b) / 2;
    const rx = (r - l) / 2;
    const ry = (b - t) / 2;
    const steps = Math.max(8, Math.ceil((rx + ry) * 4));
    const pts = [];
    let px = Math.round(cx + rx);
    let py = Math.round(cy);
    for (let i = 1; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const nx = Math.round(cx + rx * Math.cos(a));
        const ny = Math.round(cy + ry * Math.sin(a));
        pts.push(...linePoints(px, py, nx, ny));
        px = nx;
        py = ny;
    }
    return pts;
}
/** Paint a square brush of `size` (1-3) centered on each point. */
function stampAll(px, w, h, pts, size, ink) {
    const r = size - 1;
    for (const [cx, cy] of pts)
        for (let y = cy - r; y <= cy + r; y++)
            for (let x = cx - r; x <= cx + r; x++)
                if (x >= 0 && y >= 0 && x < w && y < h)
                    px[y * w + x] = ink;
}
// ---- host side ----
/** One canvas on the host: pixels, the artist's brush, undo history, a pending shape. */
export class Paint {
    w;
    h;
    px;
    cur = { x: 0, y: 0, pen: false, color: 0, size: 1 };
    /** Where a line / box / ring started, while the artist picks the other end. */
    anchor = null;
    history = [];
    rle = '';
    dirty = true;
    constructor(w, h) {
        this.w = w;
        this.h = h;
        this.px = new Uint8Array(w * h).fill(PAPER);
        this.reset();
    }
    /** A blank page; brush centered, pen up, black, smallest size. */
    reset() {
        this.px.fill(PAPER);
        this.history = [];
        this.anchor = null;
        this.dirty = true;
        Object.assign(this.cur, { x: this.w >> 1, y: this.h >> 1, pen: false, color: 0, size: 1 });
    }
    /** Apply one artist action. Anything malformed is ignored (returns false). */
    apply(o) {
        const c = this.cur;
        switch (o.a) {
            case 'mv': {
                const d = DIRS[typeof o.d === 'number' ? o.d : -1];
                const n = o.n === undefined ? 1 : typeof o.n === 'number' && Number.isInteger(o.n) && o.n >= 1 && o.n <= JUMP ? o.n : 0;
                if (!d || !n)
                    return false;
                const [x0, y0] = [c.x, c.y];
                c.x = clamp(c.x + d[0] * n, 0, this.w - 1);
                c.y = clamp(c.y + d[1] * n, 0, this.h - 1);
                // With the pen down a long step paints the whole way, not just where it lands.
                if (c.pen)
                    this.stamp(linePoints(x0, y0, c.x, c.y).slice(1));
                return true;
            }
            case 'pen':
                this.anchor = null;
                c.pen = !c.pen;
                if (c.pen) {
                    this.snapshot();
                    this.stamp([[c.x, c.y]]);
                }
                return true;
            case 'col':
                if (o.c === ERASER)
                    c.color = ERASER;
                else if (typeof o.c === 'number' && o.c >= 0 && o.c < PALETTE.length)
                    c.color = Math.floor(o.c);
                else
                    return false;
                return true;
            case 'size':
                if (o.s !== 1 && o.s !== -1)
                    return false;
                c.size = clamp(c.size + o.s, 1, MAX_SIZE);
                return true;
            case 'fill':
                this.snapshot();
                this.fill();
                return true;
            case 'undo': {
                const prev = this.history.pop();
                if (prev) {
                    this.px = prev;
                    this.dirty = true;
                }
                return true;
            }
            case 'clear':
                this.snapshot();
                this.px.fill(PAPER);
                this.anchor = null;
                this.dirty = true;
                return true;
            case 'shape': {
                const k = SHAPES.find((s) => s === o.k);
                if (!k)
                    return false;
                if (!this.anchor) {
                    // Anchor here; the pen lifts so walking to the other end leaves no trail.
                    this.anchor = { x: c.x, y: c.y, shape: k };
                    c.pen = false;
                }
                else if (this.anchor.shape !== k)
                    this.anchor.shape = k;
                else {
                    this.snapshot();
                    this.stamp(shapePoints(k, this.anchor.x, this.anchor.y, c.x, c.y));
                    this.anchor = null;
                }
                return true;
            }
            case 'cancel':
                this.anchor = null;
                return true;
            default:
                return false;
        }
    }
    ink() {
        return this.cur.color === ERASER ? PAPER : PALETTE[this.cur.color];
    }
    snapshot() {
        this.history.push(this.px.slice());
        if (this.history.length > UNDO_DEPTH)
            this.history.shift();
    }
    stamp(pts) {
        stampAll(this.px, this.w, this.h, pts, this.cur.size, this.ink());
        this.dirty = true;
    }
    fill() {
        const start = this.cur.y * this.w + this.cur.x;
        const from = this.px[start];
        const to = this.ink();
        if (from === to)
            return;
        const q = [start];
        this.px[start] = to;
        for (let h = 0; h < q.length; h++) {
            const i = q[h];
            const x = i % this.w;
            const y = Math.floor(i / this.w);
            for (const [dx, dy] of DIRS.slice(0, 4)) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h)
                    continue;
                const n = ny * this.w + nx;
                if (this.px[n] !== from)
                    continue;
                this.px[n] = to;
                q.push(n);
            }
        }
        this.dirty = true;
    }
    /** The pixels as runs: a hex color digit plus a base-36 length, comma separated. */
    encode() {
        if (!this.dirty)
            return this.rle;
        const out = [];
        let run = 1;
        for (let i = 1; i <= this.px.length; i++) {
            if (i < this.px.length && this.px[i] === this.px[i - 1]) {
                run++;
                continue;
            }
            out.push(HEX[this.px[i - 1]] + (run > 1 ? run.toString(36) : ''));
            run = 1;
        }
        this.rle = out.join(',');
        this.dirty = false;
        return this.rle;
    }
    isBlank() {
        return this.px.every((p) => p === PAPER);
    }
    /** The brush for a view: [x, y, pen, color, size], plus [anchorX, anchorY, shape] while a shape is pending. */
    brush(withAnchor) {
        const c = this.cur;
        const out = [c.x, c.y, c.pen ? 1 : 0, c.color, c.size];
        if (withAnchor && this.anchor)
            out.push(this.anchor.x, this.anchor.y, SHAPES.indexOf(this.anchor.shape));
        return out;
    }
}
// ---- client side ----
export function decode(rle, n) {
    const px = new Uint8Array(n).fill(PAPER);
    let i = 0;
    for (const run of rle.split(',')) {
        if (!run)
            continue;
        const col = HEX.indexOf(run[0]);
        const len = run.length > 1 ? parseInt(run.slice(1), 36) : 1;
        if (col < 0 || !Number.isFinite(len) || len < 1)
            break;
        px.fill(col, i, Math.min(n, i + len));
        i += len;
        if (i >= n)
            break;
    }
    return px;
}
/** Decodes a canvas once and reuses it until the pixels change. */
export class PixelCache {
    rle = '';
    n = -1;
    px = new Uint8Array(0);
    get(rle, n) {
        if (rle !== this.rle || n !== this.n) {
            this.rle = rle;
            this.n = n;
            this.px = decode(rle, n);
        }
        return this.px;
    }
}
/** The pending shape in a view's brush array, if it is well formed. */
export function pendingShape(cur, w, h) {
    if (cur.length < 8)
        return null;
    const [ax, ay, k] = [cur[5], cur[6], cur[7]];
    const shape = typeof k === 'number' ? SHAPES[k] : undefined;
    if (!shape || !Number.isInteger(ax) || !Number.isInteger(ay))
        return null;
    const x = ax;
    const y = ay;
    return x >= 0 && y >= 0 && x < w && y < h ? { x, y, shape } : null;
}
/**
 * The artist's own preview: a copy of the pixels with the pending shape drawn
 * in, dashed so it reads as "not drawn yet" (or the pixels themselves when
 * nothing is pending).
 */
export function withPreview(px, w, h, cur) {
    const a = pendingShape(cur, w, h);
    const [cx, cy, , color, size] = cur;
    if (!a || !Number.isInteger(cx) || !Number.isInteger(cy))
        return px;
    const x1 = clamp(cx, 0, w - 1);
    const y1 = clamp(cy, 0, h - 1);
    const ink = color === ERASER ? C.white : (PALETTE[typeof color === 'number' ? color : 0] ?? 0);
    const dash = ink === C.gray ? C.white : C.gray;
    const mask = new Uint8Array(w * h);
    stampAll(mask, w, h, shapePoints(a.shape, a.x, a.y, x1, y1), clamp(typeof size === 'number' ? Math.floor(size) : 1, 1, MAX_SIZE), 1);
    const out = px.slice();
    for (let i = 0; i < mask.length; i++)
        if (mask[i])
            out[i] = ((i % w) + Math.floor(i / w)) % 2 ? dash : ink;
    return out;
}
/** Draw `rows` cell rows of a `w`-pixel-wide canvas with its top-left at (x0, y0). */
export function drawPixels(s, x0, y0, w, rows, px, color) {
    for (let r = 0; r < rows; r++) {
        for (let x = 0; x < w; x++) {
            const top = px[r * 2 * w + x] ?? PAPER;
            const bot = px[(r * 2 + 1) * w + x] ?? PAPER;
            if (color) {
                if (top === bot)
                    s.put(x0 + x, y0 + r, '█', top, -1, 0);
                else
                    s.put(x0 + x, y0 + r, '▀', top, bot, 0);
            }
            else {
                const t = top !== PAPER;
                const b = bot !== PAPER;
                s.put(x0 + x, y0 + r, t && b ? '█' : t ? '▀' : b ? '▄' : ' ', -1, -1, 0);
            }
        }
    }
}
/** The brush: its ink color while the pen is down, blinking black/red while it is up. */
export function drawBrush(s, x0, y0, w, h, px, cur, color, blink) {
    const [cx = 0, cy = 0, pen = 0, colr = 0] = cur;
    if (!Number.isInteger(cx) || !Number.isInteger(cy) || cx < 0 || cy < 0 || cx >= w || cy >= h)
        return;
    const ink = colr === ERASER ? PAPER : PALETTE[colr] ?? 0;
    const r = Math.floor(cy / 2);
    const under = px[(cy % 2 ? cy - 1 : cy + 1) * w + cx] ?? PAPER;
    const mark = pen ? ink : blink ? 0 : 9;
    if (color) {
        if (cy % 2 === 0)
            s.put(x0 + cx, y0 + r, '▀', mark, under, 0);
        else
            s.put(x0 + cx, y0 + r, '▄', mark, under, 0);
    }
    else
        s.put(x0 + cx, y0 + r, pen ? '●' : '+', -1, -1, REVERSE);
}
/** The palette row: colors 1-9, the eraser, brush size, and the pen or pending shape. Returns the width used. */
export function drawToolbar(s, x0, y, cur, pending) {
    const [, , pen = 0, color = 0, size = 1] = cur;
    let x = x0;
    PALETTE.forEach((c, i) => {
        const on = color === i;
        x += s.text(x, y, `${i + 1}`, on ? C.bwhite : C.gray, -1, on ? BOLD | REVERSE : 0);
        x += s.text(x, y, '██', c, -1, 0);
        x += 1;
    });
    x += s.text(x, y, '0', color === ERASER ? C.bwhite : C.gray, -1, color === ERASER ? BOLD | REVERSE : 0);
    x += s.text(x, y, '░░', C.bwhite) + 2;
    const n = Math.max(1, Math.min(MAX_SIZE, size));
    x += s.text(x, y, `size ${'■'.repeat(n)}${'□'.repeat(MAX_SIZE - n)}`, C.bwhite) + 2;
    if (pending)
        x += s.text(x, y, ` ${SHAPE_NAME[pending]}: ${SHAPE_KEY[pending]} draws `, C.black, C.byellow, BOLD);
    else
        x += s.text(x, y, pen ? 'PEN DOWN' : 'pen up', pen ? C.black : C.gray, pen ? C.bgreen : -1, BOLD);
    return x - x0;
}
/** One line of help for the artist, aware of a pending shape. */
export function paintHelp(pending) {
    if (pending)
        return `move to the other end · ${SHAPE_KEY[pending]} draws the ${pending === 'rect' ? 'box' : pending === 'oval' ? 'ring' : 'line'} · Esc cancels`;
    return 'arrows draw · Space pen · 1-9 color · 0 erase · +/- size · F fill · U undo · L line · R box · O ring · C clear';
}
const MOVES = new Map([['up', 0], ['right', 1], ['down', 2], ['left', 3], ['home', 4], ['pageup', 5], ['end', 6], ['pagedown', 7]]);
/**
 * Keys to paint actions, for the artist's client. Holding an arrow speeds
 * the brush up: key repeats arriving within REPEAT_MS of each other ramp the
 * step from 1 to 3 pixels, and Shift+arrow jumps JUMP pixels.
 */
export class PaintKeys {
    lastDir = -1;
    lastAt = 0;
    streak = 0;
    /** The action for a key, or undefined when it is not a drawing key. `cur` is the view's brush. */
    key(k, now, cur = []) {
        // Esc cancels a pending shape; otherwise it is not ours (it leaves the table).
        // Test it first: a lone Esc arrives flagged as meta (readline's escape timeout).
        if (k.name === 'escape')
            return !k.ctrl && cur.length >= 8 ? { a: 'cancel' } : undefined;
        if (k.ctrl || k.meta)
            return undefined;
        const d = MOVES.get(k.name);
        if (d !== undefined) {
            const n = this.step(d, now, k.shift);
            return n > 1 ? { a: 'mv', d, n } : { a: 'mv', d };
        }
        switch (k.name) {
            case 'space':
                return { a: 'pen' };
            case '0':
            case 'e':
                return { a: 'col', c: ERASER };
            case '+':
            case '=':
            case ']':
                return { a: 'size', s: 1 };
            case '-':
            case '[':
                return { a: 'size', s: -1 };
            case 'f':
                return { a: 'fill' };
            case 'u':
            case 'z':
                return { a: 'undo' };
            case 'c':
                return { a: 'clear' };
            case 'l':
                return { a: 'shape', k: 'line' };
            case 'r':
                return { a: 'shape', k: 'rect' };
            case 'o':
                return { a: 'shape', k: 'oval' };
            default:
                return /^[1-9]$/.test(k.name) ? { a: 'col', c: Number(k.name) - 1 } : undefined;
        }
    }
    /** Pixels to move for this key press. */
    step(d, now, shift) {
        if (shift) {
            this.lastDir = -1;
            this.streak = 0;
            return JUMP;
        }
        const gap = now - this.lastAt;
        this.streak = d === this.lastDir && gap >= 0 && gap <= REPEAT_MS ? this.streak + 1 : 0;
        this.lastDir = d;
        this.lastAt = now;
        return this.streak >= 8 ? 3 : this.streak >= 3 ? 2 : 1;
    }
}
