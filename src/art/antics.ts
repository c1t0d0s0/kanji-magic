// --- The silly ways the enemies move (only the pictures: the battle does not know of them) ---
// Rubber arms and necks that stretch (びよ〜ん), hops like a frog, a moonwalk, a seal on its belly
// and a snake. The pure numbers are here, apart from the drawing, so that the tests can check them.
import { OUTLINE, lineFor, oval, type Ctx } from './parts';

// How it walks
export type Gait = 'waddle' | 'stomp' | 'skip' | 'hop' | 'moon' | 'seal' | 'snake';
// How it strikes
export type Strike = 'punch' | 'rapid' | 'headbutt' | 'slap' | 'lunge' | 'ring' | 'cast' | 'throw' | 'yawn' | 'kick';
// What it does now and then while it stands still
export type Gag = 'scratch' | 'peek' | 'stretch' | 'clap' | 'balance' | 'conduct' | 'wave';

// A hop (and the seal's lunge on its belly) goes forward in the air only: the picture is moved back
// and forth around the real place of the fighter (which goes on at an even speed). `air` is the part
// of the hop in the air. The shift is 0 on average over a hop, and never more than about 0.3 of the
// size, so that the picture does not leave the place where it is hit.
export interface Hop {
    // 0..1 in the hop
    phase: number;
    // 0..1: how far in the air (0 on the ground)
    up: number;
    // Moved forward (+) or back (-) from the real place
    dx: number;
    // 0..1: crouched before the jump or after the landing
    squat: number;
}

const smooth = (u: number) => u * u * (3 - 2 * u);
const wrap = (u: number) => ((u % 1) + 1) % 1;

export const HOP_SHIFT_MAX = 0.3;

export function hopOf(t: number, seed: number, pace: number, s: number, period = 640, air: readonly [number, number] = [0.3, 0.85]): Hop {
    // A shorter hop when it walks fast, so that the shift stays small
    const ms = pace > 0 ? Math.min(period, (0.6 * s) / pace) : period;
    const phase = wrap(t / ms + seed);
    const [a, e] = air;
    const inAir = phase >= a && phase < e;
    const u = inAir ? (phase - a) / (e - a) : phase < a ? 0 : 1;
    // The mean of the progress over a hop (smooth() has a mean of 1/2): taken away to make the mean 0
    const mean = (e - a) / 2 + (1 - e);
    const stride = pace * ms;
    const dx = stride * (smooth(u) - phase + (0.5 - mean));
    const squat = phase < a ? Math.sin((Math.PI * phase) / a) : phase >= e ? Math.sin((Math.PI * (phase - e)) / (1 - e)) : 0;
    return { phase, up: inAir ? Math.sin(Math.PI * u) : 0, dx: Math.max(-HOP_SHIFT_MAX * s, Math.min(HOP_SHIFT_MAX * s, dx)), squat };
}

// How far an arm (or a neck) is out in a strike: 0..1, and a wobble when it comes back (びよよん)
export function stretchOf(attack: number, windup: number): { out: number; wobble: number } {
    if (attack > 0) return { out: Math.min(1, attack * 1.6), wobble: Math.sin((1 - attack) * 22) * attack };
    return { out: -0.25 * windup, wobble: 0 };
}

// A gag now and then while it stands still: 0 (none) or 0..1 through it, at its own times
export function gagPhase(t: number, seed: number, every = 5200, lasts = 1800): number {
    const k = (((t + seed * 1311) % every) + every) % every;
    return k < lasts ? k / lasts : 0;
}

// A rubber arm (or leg) from (x0, y0) to the hand (x1, y1), bent by `bend` (+: up), with a round hand
export function rubberArm(ctx: Ctx, s: number, x0: number, y0: number, x1: number, y1: number, bend: number, color: string, hand = 0.09, flipper = false) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    // Bent across the arm
    const cx = mx + ((y1 - y0) / len) * bend * s, cy = my - ((x1 - x0) / len) * bend * s;
    const w = Math.max(2, s * 0.085);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = w + lineFor(s) * 1.6;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.restore();
    if (flipper) {
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(Math.atan2(y1 - cy, x1 - cx));
        oval(ctx, s * 0.04, 0, s * hand * 1.5, s * hand * 0.75, color, s);
        ctx.restore();
    } else {
        oval(ctx, x1, y1, s * hand, s * hand, color, s);
    }
}

// A stretched neck: a thick tube from (x0, y0) to (x1, y1) with rings on it, like a spring
export function rubberNeck(ctx: Ctx, s: number, x0: number, y0: number, x1: number, y1: number, color: string, ring: string) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1) return;
    const w = s * 0.34;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = w + lineFor(s) * 2;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
    // Rings across it
    const n = Math.floor(len / (s * 0.14));
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    ctx.strokeStyle = ring;
    ctx.lineWidth = Math.max(1, s * 0.03);
    for (let k = 1; k <= n; k++) {
        const x = x0 + ux * k * s * 0.14, y = y0 + uy * k * s * 0.14;
        ctx.beginPath();
        ctx.moveTo(x - uy * w * 0.45, y + ux * w * 0.45);
        ctx.lineTo(x + uy * w * 0.45, y - ux * w * 0.45);
        ctx.stroke();
    }
    ctx.restore();
}
