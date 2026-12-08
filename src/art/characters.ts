// --- The characters: へんてこ生き物 (our side) and the わすれんぼう (the enemies) ---
// Each one is drawn with its feet at (0, 0), facing right (+x), about `s` wide and tall. One
// function draws the 3 forms of a unit (pose.form). No text in our units: they are drawn mirrored.
import type { EnemyId } from '../game/enemies';
import type { UnitId } from '../game/units';
import { gagPhase, hopOf, rubberArm, rubberNeck, stretchOf, type Gag, type Gait, type Strike } from './antics';
import { OUTLINE, blush, dizzyStars, eye, line, lineFor, mouth, oval, paint, shout, star, sweat, tiltShout, type Ctx } from './parts';
import { bounce, faceOf, type Pose } from './pose';

export type Draw = (ctx: Ctx, s: number, p: Pose) => void;

// A colour made lighter (amount > 0) or darker (< 0)
export function shade(hex: string, amount: number) {
    // '#rrggbb', or 'rgb(r g b)' (a colour made by shade itself: the small ふたご)
    const rgb = hex.startsWith('rgb') ? (hex.match(/\d+/g) ?? []).slice(0, 3).map(Number) : null;
    const n = rgb ? (rgb[0] << 16) | (rgb[1] << 8) | rgb[2] : parseInt(hex.slice(1), 16);
    const mix = (c: number) => Math.round(amount > 0 ? c + (255 - c) * amount : c * (1 + amount));
    const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
    return `rgb(${r} ${g} ${b})`;
}

// Small feet that step in turn
function feet(ctx: Ctx, s: number, p: Pose, color: string, gap = 0.22) {
    const k = Math.sin(p.t / 120 + p.seed) * p.walk;
    oval(ctx, -s * gap + k * s * 0.08, -s * 0.04 - Math.max(0, k) * s * 0.06, s * 0.13, s * 0.07, color, s);
    oval(ctx, s * gap - k * s * 0.08, -s * 0.04 - Math.max(0, -k) * s * 0.06, s * 0.13, s * 0.07, color, s);
}

// Things every character shows the same way
function extras(ctx: Ctx, s: number, p: Pose, headY: number) {
    if (p.stopped) sweat(ctx, s * 0.45, headY, s * 0.08);
    if (p.mood === 'dizzy' || p.mood === 'ko') dizzyStars(ctx, 0, headY - s * 0.15, s * 0.4, p.t);
}

// A bouncy coiled spring from (x, yBottom) up to (x, yTop)
function springCoil(ctx: Ctx, x: number, yBottom: number, yTop: number, w: number, turns: number, lw: number, color = '#6c757d') {
    const pts: [number, number][] = [[x, yBottom]];
    for (let i = 1; i < turns * 2; i++) {
        const u = i / (turns * 2);
        pts.push([x + (i % 2 ? w : -w), yBottom + (yTop - yBottom) * u]);
    }
    pts.push([x, yTop]);
    line(ctx, pts, lw * 1.6, OUTLINE);
    line(ctx, pts, lw, color);
}

// ===== Our side =====

// ぷるりん: a slime that wobbles; hit, it goes flat as a pancake
const purun: Draw = (ctx, s, p) => {
    const jig = Math.sin(p.t / 110 + p.seed);
    let sx = 1 + 0.06 * jig * (0.4 + p.walk) - 0.05 * p.windup + 0.4 * p.hurt + 0.15 * p.attack;
    let sy = 1 - 0.07 * jig * (0.4 + p.walk) + 0.08 * p.windup - 0.45 * p.hurt - 0.1 * p.attack;
    if (p.mood === 'cheer') { sx -= 0.1; sy += 0.15; }
    const r = s * 0.55, h = s * 0.92;
    ctx.save();
    ctx.translate(p.attack * s * 0.15, 0);
    ctx.scale(sx, sy);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.bezierCurveTo(-r, -h * 0.6, -r * 0.45, -h, r * 0.05, -h);
    ctx.bezierCurveTo(r * 0.6, -h, r, -h * 0.6, r, 0);
    ctx.quadraticCurveTo(0, s * 0.06, -r, 0);
    paint(ctx, p.color, s);
    // Shine
    oval(ctx, -r * 0.4, -h * 0.68, r * 0.16, r * 0.26, 'rgb(255 255 255 / 0.75)', s, false);
    if (p.form === 1) {
        // A headband, and arms with very small muscles, flexing
        line(ctx, [[-r * 0.85, -h * 0.72], [r * 0.85, -h * 0.72]], s * 0.1, '#e5383b');
        line(ctx, [[-r * 0.9, -h * 0.72], [-r * 1.25, -h * 0.85 + Math.sin(p.t / 90) * s * 0.05]], s * 0.07, '#e5383b');
        const flex = Math.sin(p.t / 260 + p.seed) * 0.5 + 0.5;
        for (const side of [-1, 1]) {
            const ax = side * r * 0.95;
            line(ctx, [[ax, -h * 0.35], [ax + side * r * 0.35, -h * 0.4], [ax + side * r * 0.3, -h * (0.62 + 0.08 * flex)]], s * 0.11, p.color);
            oval(ctx, ax + side * r * 0.3, -h * (0.46 + 0.04 * flex), s * 0.05 + flex * s * 0.02, s * 0.05, p.color, s * 0.6);
        }
    }
    const f = faceOf(p, p.form === 2 ? 'happy' : 'open');
    eye(ctx, r * 0.05, -h * 0.5, s * 0.13, f.eyes, p.t, 0.4);
    eye(ctx, r * 0.5, -h * 0.5, s * 0.13, f.eyes, p.t, 0.4);
    if (p.form === 1) {
        // Brave eyebrows
        line(ctx, [[-r * 0.1, -h * 0.68], [r * 0.2, -h * 0.62]], s * 0.06);
        line(ctx, [[r * 0.65, -h * 0.62], [r * 0.35, -h * 0.68]], s * 0.06);
    }
    if (p.form === 2) {
        // Bushy white eyebrows hanging down
        for (const ex of [r * 0.05, r * 0.5]) {
            ctx.beginPath();
            ctx.moveTo(ex - s * 0.16, -h * 0.6);
            ctx.quadraticCurveTo(ex, -h * 0.82, ex + s * 0.18, -h * 0.58);
            ctx.quadraticCurveTo(ex + s * 0.2, -h * 0.5, ex + s * 0.12, -h * 0.5);
            ctx.quadraticCurveTo(ex, -h * 0.6, ex - s * 0.16, -h * 0.6);
            paint(ctx, '#fbfbff', s * 0.7);
        }
        // A long white beard, down to the ground and trailing behind
        const wave = Math.sin(p.t / 200) * s * 0.04;
        ctx.beginPath();
        ctx.moveTo(-r * 0.05, -h * 0.33);
        ctx.quadraticCurveTo(r * 0.3, -h * 0.4, r * 0.7, -h * 0.33);
        ctx.quadraticCurveTo(r * 0.75, -h * 0.1, r * 0.45, -s * 0.01);
        ctx.quadraticCurveTo(-r * 0.6, s * 0.01 + wave, -r * 1.7, -s * 0.02);
        ctx.quadraticCurveTo(-r * 0.6, -s * 0.12 - wave, -r * 0.05, -h * 0.33);
        paint(ctx, '#fbfbff', s * 0.8);
        line(ctx, [[r * 0.2, -h * 0.2], [r * 0.3, -h * 0.08]], s * 0.02, '#c9c9e0');
        line(ctx, [[r * 0.45, -h * 0.22], [r * 0.5, -h * 0.1]], s * 0.02, '#c9c9e0');
        mouth(ctx, r * 0.33, -h * 0.36, s * 0.14, f.mouth === 'smile' ? 'grin' : f.mouth, p.t);
    } else mouth(ctx, r * 0.3, -h * 0.26, s * 0.22, f.mouth, p.t);
    blush(ctx, -r * 0.25, -h * 0.32, s * 0.08);
    blush(ctx, r * 0.78, -h * 0.32, s * 0.07);
    ctx.restore();
    extras(ctx, s, p, -h);
};

// まゆげガエル: thick eyebrows that go up and down; it slaps with its tongue
const kaeru: Draw = (ctx, s, p) => {
    const hop = Math.max(0, Math.sin(p.t / 180 + p.seed)) * s * 0.22 * p.walk;
    const cheer = p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 150)) * s * 0.2 : 0;
    const squish = 1 - 0.3 * p.hurt;
    ctx.save();
    ctx.translate(0, -hop - cheer);
    ctx.scale(1 + 0.2 * p.hurt, squish);
    const c = p.color;
    // Back leg, body, belly
    oval(ctx, -s * 0.38, -s * 0.12, s * 0.2, s * 0.12, c, s);
    oval(ctx, 0, -s * 0.36, s * 0.55, s * 0.36, c, s);
    oval(ctx, s * 0.12, -s * 0.28, s * 0.32, s * 0.2, shade(c, 0.55), s, false);
    oval(ctx, s * 0.35, -s * 0.05, s * 0.14, s * 0.07, c, s);
    // The eyes on bumps
    const f = faceOf(p);
    for (const ex of [-s * 0.08, s * 0.3]) {
        oval(ctx, ex, -s * 0.7, s * 0.17, s * 0.16, c, s);
        eye(ctx, ex, -s * 0.72, s * 0.11, f.eyes, p.t, 0.45);
    }
    // The eyebrows: up and down, higher when it strikes
    const up = (Math.sin(p.t / 140 + p.seed) * 0.5 + 0.5) * s * 0.08 + p.windup * s * 0.1;
    const by = -s * 0.92 - up;
    if (p.form === 2) {
        // One long eyebrow over both eyes, and a crown
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, by + s * 0.04);
        ctx.quadraticCurveTo(s * 0.11, by - s * 0.14, s * 0.52, by + s * 0.04);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = s * 0.13;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.beginPath();
        const cy = -s * 1.08 - up;
        ctx.moveTo(-s * 0.02, cy + s * 0.12);
        ctx.lineTo(-s * 0.06, cy - s * 0.08);
        ctx.lineTo(s * 0.06, cy + s * 0.02);
        ctx.lineTo(s * 0.12, cy - s * 0.12);
        ctx.lineTo(s * 0.18, cy + s * 0.02);
        ctx.lineTo(s * 0.3, cy - s * 0.08);
        ctx.lineTo(s * 0.26, cy + s * 0.12);
        ctx.closePath();
        paint(ctx, '#ffd23f', s * 0.7);
    } else {
        for (const ex of [-s * 0.08, s * 0.3]) {
            if (p.form === 0) line(ctx, [[ex - s * 0.13, by + s * 0.02], [ex + s * 0.13, by - s * 0.02]], s * 0.09);
            else {
                // Bushy: zigzag
                const pts: [number, number][] = [];
                for (let i = 0; i <= 6; i++) pts.push([ex - s * 0.17 + i * s * 0.057, by - (i % 2) * s * 0.07]);
                line(ctx, pts, s * 0.1);
            }
        }
    }
    // The tongue
    if (p.attack > 0) {
        const len = s * (0.2 + 1.1 * Math.sin(Math.PI * Math.min(1, p.attack)));
        line(ctx, [[s * 0.45, -s * 0.36], [s * 0.45 + len, -s * 0.34]], s * 0.1, '#ff6f91');
        oval(ctx, s * 0.45 + len, -s * 0.34, s * 0.09, s * 0.08, '#ff6f91', s * 0.6);
    } else {
        ctx.beginPath();
        ctx.moveTo(s * 0.0, -s * 0.4);
        ctx.quadraticCurveTo(s * 0.3, -s * 0.28, s * 0.52, -s * 0.42);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = lineFor(s);
        ctx.stroke();
    }
    blush(ctx, s * 0.42, -s * 0.48, s * 0.07);
    ctx.restore();
    extras(ctx, s, p, -s * 0.9);
};

// ヒゲながネコ: whiskers longer at each form; it throws balls of fluff
const neko: Draw = (ctx, s, p) => {
    const b = bounce(p, 140) * s * 0.08 + (p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 150)) * s * 0.2 : 0);
    const c = p.color;
    ctx.save();
    ctx.translate(0, -b);
    ctx.scale(1 + 0.2 * p.hurt, 1 - 0.25 * p.hurt);
    // Tail, waving
    const tw = Math.sin(p.t / 220 + p.seed) * s * 0.15;
    line(ctx, [[-s * 0.35, -s * 0.25], [-s * 0.65, -s * 0.4], [-s * 0.6 + tw, -s * 0.85]], s * 0.14);
    line(ctx, [[-s * 0.35, -s * 0.25], [-s * 0.65, -s * 0.4], [-s * 0.6 + tw, -s * 0.85]], s * 0.08, c);
    // Ears and the round body
    for (const ex of [-s * 0.2, s * 0.25]) {
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.15, -s * 0.72);
        ctx.lineTo(ex, -s * 1.0);
        ctx.lineTo(ex + s * 0.15, -s * 0.72);
        ctx.closePath();
        paint(ctx, c, s);
    }
    oval(ctx, 0, -s * 0.45, s * 0.48, s * 0.42, c, s);
    if (p.form === 0) {
        // Stripes
        for (const k of [-0.15, 0.05]) line(ctx, [[s * k, -s * 0.86], [s * k + s * 0.04, -s * 0.72]], s * 0.06, shade(c, -0.25));
    }
    const f = faceOf(p);
    eye(ctx, s * 0.05, -s * 0.52, s * 0.11, f.eyes, p.t, 0.5);
    eye(ctx, s * 0.32, -s * 0.52, s * 0.11, f.eyes, p.t, 0.5);
    if (p.form === 2) {
        // Round glasses of an old cat
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = s * 0.04;
        for (const ex of [s * 0.05, s * 0.32]) {
            ctx.beginPath();
            ctx.arc(ex, -s * 0.52, s * 0.14, 0, Math.PI * 2);
            ctx.stroke();
        }
        line(ctx, [[s * 0.19, -s * 0.53], [s * 0.18, -s * 0.53]], s * 0.04);
    }
    // Nose, mouth
    ctx.beginPath();
    ctx.moveTo(s * 0.16, -s * 0.42);
    ctx.lineTo(s * 0.22, -s * 0.42);
    ctx.lineTo(s * 0.19, -s * 0.38);
    ctx.closePath();
    ctx.fillStyle = '#ff7f9a';
    ctx.fill();
    mouth(ctx, s * 0.19, -s * 0.34, s * 0.2, f.mouth === 'smile' ? 'cat' : f.mouth, p.t);
    // Whiskers: long, longer, and at last down to the ground and dragged behind
    const n = p.form === 1 ? 4 : 3;
    for (const side of [-1, 1]) {
        for (let i = 0; i < n; i++) {
            const y0 = -s * 0.38 + (i - (n - 1) / 2) * s * 0.05;
            const x0 = s * 0.19 + side * s * 0.12;
            const wig = Math.sin(p.t / 160 + i + side) * s * 0.03;
            if (p.form === 2) {
                // Down to the ground, then along it behind
                const pts: [number, number][] = [[x0, y0], [x0 + side * s * 0.3, y0 + s * 0.15]];
                pts.push([x0 + side * s * 0.25, -s * 0.01 * (i + 1)]);
                pts.push([-s * (0.7 + i * 0.25) + wig, -s * 0.01 * (i + 1)]);
                line(ctx, pts, s * 0.025);
            } else {
                const len = s * (p.form === 0 ? 0.45 : 0.7);
                line(ctx, [[x0, y0], [x0 + side * len * 0.5, y0 + (i - 1) * s * 0.04 + wig], [x0 + side * len, y0 + (i - 1) * s * 0.1 - wig]], s * 0.025);
            }
        }
    }
    if (p.form === 1) {
        // A big curly moustache
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(s * 0.19, -s * 0.37);
            ctx.quadraticCurveTo(s * 0.19 + side * s * 0.25, -s * 0.25, s * 0.19 + side * s * 0.32, -s * 0.4);
            ctx.strokeStyle = shade(c, -0.55);
            ctx.lineWidth = s * 0.07;
            ctx.lineCap = 'round';
            ctx.stroke();
        }
    }
    // The paw: back, then forward with the throw
    const swing = p.attack > 0 ? 1 - p.attack : -p.windup;
    oval(ctx, s * (0.3 + swing * 0.3), -s * (0.12 + p.windup * 0.55 + Math.max(0, swing) * 0.25), s * 0.11, s * 0.09, c, s);
    if (p.windup > 0.2) fluff(ctx, s * (0.25 - p.windup * 0.3), -s * (0.35 + p.windup * 0.45), s * 0.13, c, p.t);
    blush(ctx, -s * 0.08, -s * 0.38, s * 0.07);
    ctx.restore();
    extras(ctx, s, p, -s * 0.95);
};

// A ball of fluff (thrown by the cats)
export function fluff(ctx: Ctx, x: number, y: number, r: number, color: string, t: number) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16 + t / 100;
        const rr = r * (i % 2 ? 0.75 : 1);
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    paint(ctx, color, r * 4);
}

// ローラーペンギン: slides on roller skates and bumps with its belly
const pengin: Draw = (ctx, s, p) => {
    const c = p.color;
    const lean = 0.12 * p.walk + 0.35 * p.attack - 0.15 * p.windup + (p.mood === 'cheer' ? Math.sin(p.t / 120) * 0.2 : 0);
    // Wheels (they do not lean)
    for (const wx of [-s * 0.16, s * 0.16]) {
        oval(ctx, wx, -s * 0.07, s * 0.07, s * 0.07, '#ffd23f', s);
        const a = p.t / 40 * p.walk;
        line(ctx, [[wx - Math.cos(a) * s * 0.05, -s * 0.07 - Math.sin(a) * s * 0.05], [wx + Math.cos(a) * s * 0.05, -s * 0.07 + Math.sin(a) * s * 0.05]], s * 0.025);
    }
    ctx.beginPath();
    ctx.roundRect(-s * 0.3, -s * 0.2, s * 0.62, s * 0.1, s * 0.04);
    paint(ctx, '#e5383b', s);
    ctx.save();
    ctx.translate(p.attack * s * 0.25, -s * 0.18);
    ctx.rotate(lean);
    ctx.scale(1 + 0.2 * p.hurt, 1 - 0.25 * p.hurt);
    // The scarf of the fastest one flies behind
    if (p.form === 2) {
        const w = Math.sin(p.t / 70) * s * 0.06;
        ctx.beginPath();
        ctx.moveTo(-s * 0.05, -s * 0.62);
        ctx.quadraticCurveTo(-s * 0.5, -s * 0.7 + w, -s * 0.85, -s * 0.55 - w);
        ctx.lineTo(-s * 0.8, -s * 0.45 - w);
        ctx.quadraticCurveTo(-s * 0.5, -s * 0.55 + w, -s * 0.05, -s * 0.5);
        paint(ctx, '#e5383b', s);
    }
    if (p.form >= 1) {
        // A jet pack, its fire flickering
        ctx.beginPath();
        ctx.roundRect(-s * 0.5, -s * 0.7, s * 0.2, s * 0.4, s * 0.06);
        paint(ctx, '#b8c0cc', s);
        const fl = s * (0.15 + 0.12 * Math.abs(Math.sin(p.t / 40)) + 0.15 * p.walk);
        ctx.beginPath();
        ctx.moveTo(-s * 0.48, -s * 0.3);
        ctx.lineTo(-s * 0.4, -s * 0.3 + fl);
        ctx.lineTo(-s * 0.32, -s * 0.3);
        ctx.closePath();
        ctx.fillStyle = '#ff9f1c';
        ctx.fill();
    }
    oval(ctx, 0, -s * 0.42, s * 0.34, s * 0.44, c, s);
    oval(ctx, s * 0.1, -s * 0.36, s * 0.21, s * 0.32, '#fff', s, false);
    // Flippers, flapping
    const flap = Math.sin(p.t / 80) * 0.6 * p.walk + (p.mood === 'cheer' ? -1.2 : 0);
    ctx.save();
    ctx.translate(-s * 0.08, -s * 0.5);
    ctx.rotate(0.5 + flap);
    oval(ctx, 0, s * 0.18, s * 0.07, s * 0.2, c, s);
    ctx.restore();
    const f = faceOf(p);
    const koMood = p.mood === 'dizzy' || p.mood === 'shock' || p.mood === 'ko';
    if (p.form === 2 && p.hurt < 0.2 && !koMood) {
        // Cool sunglasses, always
        ctx.beginPath();
        ctx.roundRect(s * 0.02, -s * 0.74, s * 0.16, s * 0.1, s * 0.03);
        ctx.roundRect(s * 0.2, -s * 0.74, s * 0.14, s * 0.1, s * 0.03);
        paint(ctx, '#111', s * 0.6);
        line(ctx, [[-s * 0.12, -s * 0.71], [s * 0.34, -s * 0.71]], s * 0.03, '#111');
        if ((p.t + p.seed * 500) % 2400 < 300) star(ctx, s * 0.32, -s * 0.78, s * 0.07, '#fff');
    } else {
        eye(ctx, s * 0.08, -s * 0.68, s * 0.08, f.eyes, p.t, 0.5);
        eye(ctx, s * 0.26, -s * 0.68, s * 0.08, f.eyes, p.t, 0.5);
    }
    // Beak (open when it strikes)
    const open = p.attack > 0.3 || p.mood === 'cheer' ? s * 0.06 : 0;
    ctx.beginPath();
    ctx.moveTo(s * 0.26, -s * 0.6 - open / 2);
    ctx.lineTo(s * 0.48, -s * 0.57);
    ctx.lineTo(s * 0.26, -s * 0.54 + open / 2);
    ctx.closePath();
    paint(ctx, '#ff9f1c', s);
    blush(ctx, s * 0.22, -s * 0.5, s * 0.05);
    ctx.restore();
    if (p.form === 2 && p.walk > 0) {
        // Speed lines
        for (let k = 0; k < 3; k++) line(ctx, [[-s * 0.6 - k * s * 0.1, -s * (0.3 + k * 0.2)], [-s * 1.0 - k * s * 0.1, -s * (0.3 + k * 0.2)]], s * 0.03, 'rgb(255 255 255 / 0.8)');
    }
    extras(ctx, s, p, -s * 1.0);
};

// どすこいカバ: a sumo hippo; its stamp (しこ) shakes the ground
const kaba: Draw = (ctx, s, p) => {
    const c = p.color;
    const lift = p.windup;
    const slam = p.attack;
    const cheer = p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 160)) * s * 0.12 : 0;
    ctx.save();
    ctx.translate(0, -cheer);
    ctx.scale(1 + 0.1 * slam + 0.1 * p.hurt, 1 - 0.12 * slam - 0.15 * p.hurt);
    ctx.rotate(-0.12 * lift);
    // Legs: the front one goes up high before the stamp
    const step = Math.sin(p.t / 160 + p.seed) * p.walk;
    oval(ctx, -s * 0.25, -s * 0.1 - Math.max(0, step) * s * 0.05, s * 0.13, s * 0.12, c, s);
    oval(ctx, s * 0.25 + lift * s * 0.1, -s * 0.1 - lift * s * 0.35 - Math.max(0, -step) * s * 0.05, s * 0.13, s * 0.12, c, s);
    // Body
    oval(ctx, 0, -s * 0.48, s * 0.55, s * 0.42, c, s);
    oval(ctx, s * 0.05, -s * 0.4, s * 0.35, s * 0.26, shade(c, 0.35), s, false);
    // Mawashi (and the white rope of the champion)
    const belt = p.form === 0 ? '#2b3a67' : p.form === 1 ? '#e0a526' : '#7b2d8b';
    ctx.beginPath();
    ctx.roundRect(-s * 0.52, -s * 0.3, s * 1.04, s * 0.13, s * 0.04);
    paint(ctx, belt, s);
    if (p.form === 2) {
        line(ctx, [[-s * 0.55, -s * 0.33], [s * 0.55, -s * 0.33]], s * 0.1, '#fff');
        for (const zx of [-0.2, 0.05, 0.3]) {
            line(ctx, [[s * zx, -s * 0.3], [s * zx + s * 0.06, -s * 0.24], [s * zx, -s * 0.18], [s * zx + s * 0.06, -s * 0.12]], s * 0.04, '#fff');
        }
    }
    // Head: ears, topknot, the big snout
    oval(ctx, s * 0.02, -s * 0.88, s * 0.07, s * 0.06, c, s);
    oval(ctx, -s * 0.02, -s * 0.96, s * 0.1, s * 0.07, '#2b2340', s);
    if (p.form >= 1) line(ctx, [[-s * 0.1, -s * 0.9], [s * 0.06, -s * 0.9]], s * 0.03, '#fff');
    oval(ctx, s * 0.4, -s * 0.52, s * 0.28, s * 0.22, shade(c, 0.2), s);
    oval(ctx, s * 0.5, -s * 0.6, s * 0.035, s * 0.05, OUTLINE, s, false);
    oval(ctx, s * 0.6, -s * 0.58, s * 0.035, s * 0.05, OUTLINE, s, false);
    const f = faceOf(p, 'open', 'smile');
    eye(ctx, s * 0.15, -s * 0.74, s * 0.09, f.eyes, p.t, 0.5);
    eye(ctx, s * 0.32, -s * 0.76, s * 0.09, f.eyes, p.t, 0.5);
    mouth(ctx, s * 0.45, -s * 0.42, s * 0.25, f.mouth, p.t);
    blush(ctx, s * 0.18, -s * 0.55, s * 0.08);
    ctx.restore();
    extras(ctx, s, p, -s * 1.0);
};

// バネうさぎ: coiled spring legs (and ears!) that launch high to slam flying foes
const usagi: Draw = (ctx, s, p) => {
    const c = p.color;
    const hop = Math.abs(Math.sin(p.t / 130 + p.seed)) * s * 0.34 * p.walk;
    const cheer = p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 130)) * s * 0.28 : 0;
    const springH = s * (0.34 - 0.16 * p.windup + 0.42 * p.attack) + hop + cheer;
    const coilColor = p.form === 2 ? '#ffd23f' : '#adb5bd';
    // Spring from the ground up to the body
    springCoil(ctx, 0, -s * 0.04, -springH, s * 0.14, 4, s * 0.045, coilColor);
    oval(ctx, 0, -s * 0.04, s * 0.22, s * 0.06, p.form === 2 ? '#ffd23f' : '#e5383b', s);
    ctx.save();
    ctx.translate(p.attack * s * 0.18, -springH);
    ctx.rotate(0.18 * p.attack - 0.15 * p.windup);
    ctx.scale(1 + 0.18 * p.hurt + 0.12 * p.windup - 0.1 * p.attack, 1 - 0.22 * p.hurt - 0.14 * p.windup + 0.14 * p.attack);
    // Galaxy cape (form 2)
    if (p.form === 2) {
        const w = Math.sin(p.t / 90 + p.seed) * s * 0.07;
        ctx.beginPath();
        ctx.moveTo(-s * 0.15, -s * 0.46);
        ctx.quadraticCurveTo(-s * 0.65, -s * 0.5 + w, -s * 0.85, -s * 0.12 - w);
        ctx.lineTo(-s * 0.25, -s * 0.08);
        ctx.closePath();
        paint(ctx, '#3a2d7d', s);
        star(ctx, -s * 0.56, -s * 0.26, s * 0.08, '#ffd23f', p.t / 300);
    }
    // Fluffy tail & round body
    oval(ctx, -s * 0.36, -s * 0.2, s * 0.14, s * 0.14, '#fff', s);
    oval(ctx, 0, -s * 0.34, s * 0.38, s * 0.34, c, s);
    oval(ctx, s * 0.08, -s * 0.26, s * 0.22, s * 0.2, '#fff', s, false);
    // Ears: soft bunny ears, or bouncy spring ears in form 1+
    const earBob = Math.sin(p.t / 110 + p.seed) * s * 0.06;
    for (const [ex, tilt] of [[-s * 0.1, -0.15], [s * 0.14, 0.18]] as const) {
        ctx.save();
        ctx.translate(ex, -s * 0.62);
        ctx.rotate(tilt + p.attack * 0.2);
        if (p.form >= 1) {
            springCoil(ctx, 0, 0, -s * 0.42 + earBob, s * 0.07, 3, s * 0.035, coilColor);
            oval(ctx, 0, -s * 0.46 + earBob, s * 0.1, s * 0.1, p.form === 2 ? '#ffd23f' : '#ff6b8b', s);
        } else {
            oval(ctx, 0, -s * 0.24, s * 0.1, s * 0.28, c, s);
            oval(ctx, 0, -s * 0.24, s * 0.05, s * 0.18, '#ffd6e0', s, false);
        }
        ctx.restore();
    }
    if (p.form === 2) star(ctx, s * 0.08, -s * 0.66, s * 0.11, '#ffd23f', 0);
    const f = faceOf(p);
    eye(ctx, s * 0.02, -s * 0.42, s * 0.095, f.eyes, p.t, 0.5);
    eye(ctx, s * 0.26, -s * 0.42, s * 0.095, f.eyes, p.t, 0.5);
    mouth(ctx, s * 0.15, -s * 0.24, s * 0.18, f.mouth, p.t);
    blush(ctx, -s * 0.08, -s * 0.3, s * 0.065);
    blush(ctx, s * 0.34, -s * 0.3, s * 0.06);
    ctx.restore();
    extras(ctx, s, p, -springH - s * 0.85);
};

// プロペラフクロウ: flies with a spinning propeller hat -> helicopter -> UFO owl!
const fukurou: Draw = (ctx, s, p) => {
    const c = p.color;
    const hover = Math.sin(p.t / 150 + p.seed) * s * 0.08;
    const cheer = p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 120)) * s * 0.15 : 0;
    ctx.save();
    ctx.translate(p.attack * s * 0.12, -s * 0.12 + hover - cheer);
    ctx.rotate(0.1 * p.walk + 0.16 * p.attack - 0.1 * p.windup);
    ctx.scale(1 + 0.18 * p.hurt, 1 - 0.2 * p.hurt);
    // Helicopter tail (form 1)
    if (p.form === 1) {
        line(ctx, [[-s * 0.35, -s * 0.36], [-s * 0.78, -s * 0.42]], s * 0.09, c);
        const ta = p.t / 35;
        line(ctx, [[-s * 0.78 - Math.cos(ta) * s * 0.14, -s * 0.42 - Math.sin(ta) * s * 0.14], [-s * 0.78 + Math.cos(ta) * s * 0.14, -s * 0.42 + Math.sin(ta) * s * 0.14]], s * 0.04, '#ffd23f');
    }
    // Flapping wings
    const flap = Math.sin(p.t / 75 + p.seed) * 0.45;
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * s * 0.36, -s * 0.42);
        ctx.rotate(side * (0.35 + flap));
        oval(ctx, side * s * 0.1, s * 0.08, s * 0.14, s * 0.22, shade(c, -0.15), s);
        ctx.restore();
    }
    // Round owl body + feather belly
    oval(ctx, 0, -s * 0.44, s * 0.42, s * 0.42, c, s);
    oval(ctx, s * 0.08, -s * 0.34, s * 0.26, s * 0.26, shade(c, 0.55), s, false);
    // Ear tufts
    for (const ex of [-s * 0.22, s * 0.24]) {
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.08, -s * 0.78);
        ctx.lineTo(ex, -s * 0.96);
        ctx.lineTo(ex + s * 0.08, -s * 0.78);
        ctx.closePath();
        paint(ctx, shade(c, -0.15), s);
    }
    // Little feet tucked under
    oval(ctx, -s * 0.1, -s * 0.05, s * 0.08, s * 0.05, '#ff9f1c', s);
    oval(ctx, s * 0.14, -s * 0.05, s * 0.08, s * 0.05, '#ff9f1c', s);
    // UFO glowing ring (form 2)
    if (p.form === 2) {
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.26, s * 0.62, s * 0.16, 0, 0, Math.PI * 2);
        paint(ctx, '#ffd23f', s);
        for (let k = -2; k <= 2; k++) {
            const lit = Math.floor(p.t / 150 + k + 5) % 3 === 0;
            oval(ctx, k * s * 0.2, -s * 0.25, s * 0.045, s * 0.045, lit ? '#ff4d6d' : '#4cc9f0', s * 0.5);
        }
    }
    // Eyes & beak
    const f = faceOf(p);
    eye(ctx, s * 0.0, -s * 0.54, s * 0.13, f.eyes, p.t, 0.45);
    eye(ctx, s * 0.28, -s * 0.54, s * 0.13, f.eyes, p.t, 0.45);
    ctx.beginPath();
    ctx.moveTo(s * 0.11, -s * 0.44);
    ctx.lineTo(s * 0.22, -s * 0.44);
    ctx.lineTo(s * 0.165, -s * 0.34);
    ctx.closePath();
    paint(ctx, '#ff9f1c', s * 0.8);
    // Top rotor / propeller hat / UFO antenna
    const spin = Math.cos(p.t / 32 + p.seed);
    if (p.form === 2) {
        line(ctx, [[0, -s * 0.85], [0, -s * 1.1]], s * 0.05);
        oval(ctx, 0, -s * 1.14, s * 0.09, s * 0.09, '#4cc9f0', s);
    } else {
        // Cap + rotor shaft
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.8, s * 0.24, s * 0.12, 0, Math.PI, 0);
        ctx.closePath();
        paint(ctx, p.form === 0 ? '#e5383b' : '#2b3a67', s);
        line(ctx, [[0, -s * 0.9], [0, -s * 1.04]], s * 0.05);
        const blade = s * (p.form === 1 ? 0.56 : 0.36) * Math.max(0.2, Math.abs(spin));
        oval(ctx, -blade * 0.5, -s * 1.04, blade * 0.5, s * 0.055, '#ffd23f', s * 0.7);
        oval(ctx, blade * 0.5, -s * 1.04, blade * 0.5, s * 0.055, '#4cc9f0', s * 0.7);
        oval(ctx, 0, -s * 1.04, s * 0.06, s * 0.06, '#e5383b', s * 0.6);
    }
    blush(ctx, -s * 0.12, -s * 0.42, s * 0.06);
    ctx.restore();
    extras(ctx, s, p, -s * 1.15);
};

// ラッパゾウ: trumpet trunk aimed skyward -> trombone -> orchestra tuba!
const zou: Draw = (ctx, s, p) => {
    const c = p.color;
    const b = bounce(p, 160) * s * 0.06 + (p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 150)) * s * 0.14 : 0);
    feet(ctx, s, p, shade(c, -0.2), 0.24);
    ctx.save();
    ctx.translate(0, -b);
    ctx.scale(1 + 0.16 * p.hurt + 0.1 * p.windup, 1 - 0.18 * p.hurt - 0.06 * p.windup);
    // Big floppy ear behind
    const ear = Math.sin(p.t / 200 + p.seed) * 0.12;
    ctx.save();
    ctx.translate(-s * 0.2, -s * 0.52);
    ctx.rotate(ear);
    oval(ctx, -s * 0.16, s * 0.06, s * 0.24, s * 0.32, shade(c, -0.1), s);
    oval(ctx, -s * 0.14, s * 0.08, s * 0.14, s * 0.2, '#ffc8dd', s, false);
    ctx.restore();
    // Plump body
    oval(ctx, -s * 0.04, -s * 0.44, s * 0.44, s * 0.38, c, s);
    oval(ctx, s * 0.04, -s * 0.34, s * 0.24, s * 0.2, shade(c, 0.35), s, false);
    // Bow tie (form 2) or band cap (form 1+)
    if (p.form >= 1) {
        ctx.beginPath();
        ctx.roundRect(-s * 0.24, -s * 0.92, s * 0.44, s * 0.18, s * 0.05);
        paint(ctx, p.form === 2 ? '#2b2340' : '#e5383b', s);
        line(ctx, [[-s * 0.22, -s * 0.78], [s * 0.24, -s * 0.78]], s * 0.05, '#ffd23f');
    }
    if (p.form === 2) {
        ctx.beginPath();
        ctx.moveTo(s * 0.04, -s * 0.24);
        ctx.lineTo(-s * 0.1, -s * 0.32);
        ctx.lineTo(-s * 0.1, -s * 0.16);
        ctx.closePath();
        ctx.moveTo(s * 0.04, -s * 0.24);
        ctx.lineTo(s * 0.18, -s * 0.32);
        ctx.lineTo(s * 0.18, -s * 0.16);
        ctx.closePath();
        paint(ctx, '#e5383b', s * 0.7);
    }
    // Upward trumpet trunk (extends when attacking!)
    const ext = p.attack * s * (p.form >= 1 ? 0.28 : 0.14);
    const tx = s * 0.56 + ext, ty = -s * 0.72 - ext * 0.45;
    line(ctx, [[s * 0.26, -s * 0.46], [s * 0.46, -s * 0.5], [tx, ty]], s * 0.2, OUTLINE);
    line(ctx, [[s * 0.26, -s * 0.46], [s * 0.46, -s * 0.5], [tx, ty]], s * 0.13, c);
    // Brass bell at tip of trunk (bigger each form!)
    const bellR = s * (p.form === 0 ? 0.13 : p.form === 1 ? 0.16 : 0.22);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(-0.65);
    oval(ctx, s * 0.06, 0, bellR * 0.55, bellR, '#ffd23f', s);
    oval(ctx, s * 0.08, 0, bellR * 0.28, bellR * 0.65, '#c97a00', s, false);
    ctx.restore();
    // Puffed cheeks on windup
    const cheek = p.windup > 0.2 ? s * (0.08 + p.windup * 0.07) : s * 0.065;
    blush(ctx, s * 0.18, -s * 0.4, cheek);
    const f = faceOf(p);
    eye(ctx, s * 0.04, -s * 0.58, s * 0.09, f.eyes, p.t, 0.5);
    eye(ctx, s * 0.24, -s * 0.6, s * 0.09, f.eyes, p.t, 0.5);
    mouth(ctx, s * 0.14, -s * 0.32, s * 0.16, f.mouth, p.t);
    ctx.restore();
    extras(ctx, s, p, -s * 0.98);
};

// たいこタヌキ: beats a taiko drum for ground area shockwaves; form 2 gets thunder-god drums!
const tanuki: Draw = (ctx, s, p) => {
    const c = p.color;
    const b = bounce(p, 150) * s * 0.07 + (p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 140)) * s * 0.16 : 0);
    feet(ctx, s, p, shade(c, -0.35), 0.22);
    ctx.save();
    ctx.translate(0, -b);
    ctx.scale(1 + 0.14 * p.attack + 0.16 * p.hurt, 1 - 0.12 * p.attack - 0.18 * p.hurt);
    // Thunder-god halo of mini drums (form 2)
    if (p.form === 2) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = s * 0.05;
        ctx.beginPath();
        ctx.arc(-s * 0.05, -s * 0.66, s * 0.52, Math.PI * 0.95, Math.PI * 2.05);
        ctx.stroke();
        for (let k = 0; k < 5; k++) {
            const a = Math.PI * (1.05 + k * 0.225);
            const dx = -s * 0.05 + Math.cos(a) * s * 0.52, dy = -s * 0.66 + Math.sin(a) * s * 0.52;
            oval(ctx, dx, dy, s * 0.11, s * 0.11, '#f4e8c1', s * 0.7);
            oval(ctx, dx, dy, s * 0.04, s * 0.04, '#e5383b', s * 0.4, false);
        }
    }
    // Striped bushy tail
    const tw = Math.sin(p.t / 200 + p.seed) * 0.15;
    ctx.save();
    ctx.translate(-s * 0.34, -s * 0.22);
    ctx.rotate(-0.4 + tw);
    oval(ctx, -s * 0.16, 0, s * 0.22, s * 0.12, c, s);
    line(ctx, [[-s * 0.16, -s * 0.1], [-s * 0.16, s * 0.1]], s * 0.06, shade(c, -0.45));
    ctx.restore();
    // Ears & round tanuki body
    for (const ex of [-s * 0.22, s * 0.2]) oval(ctx, ex, -s * 0.84, s * 0.12, s * 0.12, shade(c, -0.25), s);
    oval(ctx, 0, -s * 0.46, s * 0.46, s * 0.42, c, s);
    // Tanuki eye mask
    oval(ctx, s * 0.14, -s * 0.62, s * 0.28, s * 0.13, shade(c, -0.45), s, false);
    // Leaf on head (form 0) or headband (form 1+)
    if (p.form === 0) {
        oval(ctx, -s * 0.02, -s * 0.92, s * 0.14, s * 0.07, '#52b788', s * 0.8);
    } else {
        line(ctx, [[-s * 0.34, -s * 0.76], [s * 0.34, -s * 0.76]], s * 0.09, '#e5383b');
        line(ctx, [[-s * 0.34, -s * 0.76], [s * 0.34, -s * 0.76]], s * 0.04, '#fff');
    }
    const f = faceOf(p);
    eye(ctx, s * 0.02, -s * 0.62, s * 0.085, f.eyes, p.t, 0.5);
    eye(ctx, s * 0.24, -s * 0.62, s * 0.085, f.eyes, p.t, 0.5);
    mouth(ctx, s * 0.14, -s * 0.46, s * 0.16, f.mouth, p.t);
    // Big taiko drum in front
    const dr = s * (p.form >= 1 ? 0.28 : 0.21);
    const pulse = 1 + p.attack * 0.2;
    oval(ctx, s * 0.36, -s * 0.28, dr * 0.75 * pulse, dr * pulse, '#c92a2a', s);
    oval(ctx, s * 0.42, -s * 0.28, dr * 0.55 * pulse, dr * 0.84 * pulse, '#fff3d6', s);
    // Drumstick swinging up then slamming down
    const swing = p.windup > 0 ? -0.9 * p.windup : p.attack > 0 ? 0.6 * p.attack : Math.sin(p.t / 180 + p.seed) * 0.2;
    ctx.save();
    ctx.translate(s * 0.18, -s * 0.34);
    ctx.rotate(swing);
    line(ctx, [[0, 0], [s * 0.3, -s * 0.14]], s * 0.06, '#e9c46a');
    oval(ctx, s * 0.32, -s * 0.15, s * 0.05, s * 0.05, '#fff', s * 0.6);
    ctx.restore();
    ctx.restore();
    extras(ctx, s, p, -s * 1.05);
};

// ふうせんブタ: floating piglet lifted by balloons -> hot-air balloon -> rocket airship!
const buta: Draw = (ctx, s, p) => {
    const c = p.color;
    const bob = Math.sin(p.t / 190 + p.seed) * s * 0.09;
    const cheer = p.mood === 'cheer' ? Math.abs(Math.sin(p.t / 140)) * s * 0.16 : 0;
    ctx.save();
    ctx.translate(0, -s * 0.08 + bob - cheer);
    ctx.rotate(0.08 * p.walk - 0.14 * p.windup + 0.16 * p.attack);
    ctx.scale(1 + 0.18 * p.hurt, 1 - 0.2 * p.hurt);
    // Balloons / Hot-air balloon / Rocket airship on top
    if (p.form === 0) {
        for (const [bx, by, col] of [[-s * 0.24, -s * 1.05, '#ff4d6d'], [0, -s * 1.18, '#ffd23f'], [s * 0.24, -s * 1.04, '#4cc9f0']] as const) {
            line(ctx, [[0, -s * 0.62], [bx, by + s * 0.16]], s * 0.025, OUTLINE);
            oval(ctx, bx, by, s * 0.16, s * 0.2, col, s * 0.8);
            oval(ctx, bx - s * 0.05, by - s * 0.06, s * 0.04, s * 0.06, 'rgb(255 255 255 / 0.7)', s, false);
        }
    } else {
        // Ropes + giant hot air balloon / airship
        line(ctx, [[-s * 0.2, -s * 0.62], [-s * 0.26, -s * 0.88]], s * 0.03);
        line(ctx, [[s * 0.2, -s * 0.62], [s * 0.26, -s * 0.88]], s * 0.03);
        // Burner flame
        const fl = s * (0.1 + 0.06 * Math.abs(Math.sin(p.t / 55)));
        oval(ctx, 0, -s * 0.78, s * 0.07, fl, '#ff9f1c', s * 0.5, false);
        oval(ctx, 0, -s * 1.15, s * (p.form === 2 ? 0.56 : 0.42), s * 0.36, p.form === 2 ? '#e5383b' : '#ff9f1c', s);
        oval(ctx, 0, -s * 1.15, s * 0.2, s * 0.35, '#ffd23f', s * 0.7);
        if (p.form === 2) {
            // Side rocket booster & crown
            ctx.beginPath();
            ctx.roundRect(-s * 0.62, -s * 0.54, s * 0.24, s * 0.2, s * 0.06);
            paint(ctx, '#adb5bd', s);
            oval(ctx, -s * 0.72, -s * 0.44, s * (0.12 + 0.06 * Math.sin(p.t / 40)), s * 0.08, '#ff9f1c', s, false);
            star(ctx, 0, -s * 1.54, s * 0.11, '#ffd23f', 0);
        }
    }
    // Curly pig tail
    line(ctx, [[-s * 0.42, -s * 0.36], [-s * 0.56, -s * 0.44], [-s * 0.5, -s * 0.54]], s * 0.045, shade(c, -0.25));
    // Kicking little hooves
    const kick = Math.sin(p.t / 80 + p.seed) * s * 0.06;
    oval(ctx, -s * 0.22, -s * 0.06 + kick, s * 0.1, s * 0.07, shade(c, -0.3), s);
    oval(ctx, s * 0.2, -s * 0.06 - kick, s * 0.1, s * 0.07, shade(c, -0.3), s);
    // Pig ears & plump body
    for (const ex of [-s * 0.14, s * 0.2]) {
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.1, -s * 0.66);
        ctx.lineTo(ex + s * 0.02, -s * 0.84);
        ctx.lineTo(ex + s * 0.12, -s * 0.64);
        ctx.closePath();
        paint(ctx, c, s);
    }
    oval(ctx, 0, -s * 0.4, s * 0.46, s * 0.36, c, s);
    // Snout
    oval(ctx, s * 0.36, -s * 0.4, s * 0.16, s * 0.12, shade(c, 0.25), s);
    oval(ctx, s * 0.32, -s * 0.4, s * 0.028, s * 0.045, OUTLINE, s, false);
    oval(ctx, s * 0.41, -s * 0.4, s * 0.028, s * 0.045, OUTLINE, s, false);
    const f = faceOf(p);
    eye(ctx, s * 0.04, -s * 0.5, s * 0.095, f.eyes, p.t, 0.5);
    eye(ctx, s * 0.24, -s * 0.52, s * 0.095, f.eyes, p.t, 0.5);
    mouth(ctx, s * 0.2, -s * 0.26, s * 0.18, f.mouth, p.t);
    blush(ctx, -s * 0.06, -s * 0.36, s * 0.07);
    ctx.restore();
    extras(ctx, s, p, -s * 1.25);
};

// ===== The enemies: わすれんぼう (sleepy, in nightcaps, with a ？ over the head) =====

interface Sleepy {
    cap: string;
    helmet?: boolean;
    wheels?: boolean;
    pillow?: boolean;
    crown?: boolean;
    // めざまし: an alarm clock on the head instead of the cap; it rings when it hits
    clock?: boolean;
    // ふかふか: soft puffs all round
    puffs?: boolean;
    // ふたご: a smaller one leaning on it, with a cap of this colour
    twin?: string;
    // こもりうた: notes float up as it sings
    notes?: boolean;
    // ゆめのまおう: a tall wizard hat with a moon, and a cape
    wizard?: boolean;
    // かさばり: floating under an open umbrella
    umbrella?: boolean;
    // おべんとう: lunchbox on head with onigiri and octopus wiener
    bento?: boolean;
    // あくび: giant yawning mouth & sleepy bubbles
    bigYawn?: boolean;
    // ふうせん: floating on star balloons
    balloons?: boolean;
    // ばねまくら: bouncing on a mattress coil spring
    spring?: boolean;
    // ねぼけUFO: riding a pillow-shaped flying saucer
    ufo?: boolean;
    // うしろむき: a top hat (it moonwalks)
    topHat?: boolean;
    // The silly moves (antics.ts): how it walks, strikes, and what it does standing still
    gait?: Gait;
    strike?: Strike;
    gag?: Gag;
}

// The word it shouts now and then as it strikes (in kana: drawn on the canvas)
const STRIKE_WORD: Partial<Record<Strike, string>> = {
    punch: 'ぽかっ', rapid: 'ぽかぽか', headbutt: 'ごつん', slap: 'ぺちん', lunge: 'にょろ〜ん', throw: 'びよ〜ん', yawn: 'ふわぁ〜', kick: 'げしっ'
};

const twinOf = new Map<string, Draw>();

function sleepy(o: Sleepy): Draw {
    const gait: Gait = o.gait ?? 'waddle';
    const strike: Strike = o.strike ?? 'punch';
    const floating = o.umbrella || o.balloons || o.ufo;
    return (ctx, s, p) => {
        const c = p.color;
        const koMood = p.mood === 'dizzy' || p.mood === 'shock' || p.mood === 'ko';
        // Bound or asleep: it kicks and waves (its body stays where the vines are)
        const struggle = p.stopped && p.clock !== undefined && !koMood ? p.clock : null;
        // Standing still (between its strikes too): a gag now and then
        const still = !koMood && !p.stopped && p.walk === 0 && p.attack === 0 && p.windup === 0;
        const gag = still && o.gag ? gagPhase(p.t, p.seed) : 0;
        const env = gag > 0 ? Math.sin(Math.PI * gag) : 0;
        const { out, wobble } = koMood || p.stopped ? { out: 0, wobble: 0 } : stretchOf(p.attack, p.windup);
        const hit = Math.max(0, out);
        // How far the arm (or neck) goes: to the foe, not too far from the body
        const reach = Math.min(s * 1.5, Math.max(s * 0.35, (p.reach ?? s * 0.6) - s * 0.1));
        // Hops (a frog, a seal on its belly): forward in the air only
        const hop = (gait === 'hop' || gait === 'seal') && p.walk > 0 && !p.stopped
            ? hopOf(p.t, p.seed, p.pace ?? 0, s, gait === 'seal' ? 560 : 640, gait === 'seal' ? [0.12, 0.62] : [0.3, 0.85])
            : null;
        ctx.save();
        if (hop) ctx.translate(hop.dx * p.walk, 0);
        // The snake goes from side to side, and its body shoots forward when it strikes
        const snakeX = gait === 'snake' ? Math.sin(p.t / 160 + p.seed) * s * 0.06 * p.walk + (hit * reach * 0.7 + Math.min(0, out) * s * 0.4) : 0;
        if (o.wizard) {
            // The cape, behind all, flapping a little
            const flap = Math.sin(p.t / 260 + p.seed) * s * 0.04;
            ctx.beginPath();
            ctx.moveTo(-s * 0.3, -s * 0.62);
            ctx.quadraticCurveTo(-s * 0.75, -s * 0.3, -s * 0.62 + flap, -s * 0.02);
            ctx.lineTo(s * 0.1, -s * 0.06);
            ctx.closePath();
            paint(ctx, '#5a189a', s);
        }
        let sway = Math.sin(p.t / 500 + p.seed) * (o.umbrella || o.balloons ? 0.12 : 0.06);
        if (gait === 'waddle') sway += Math.sin(p.t / 170 + p.seed) * 0.12 * p.walk;
        if (gait === 'stomp') sway += Math.sin(p.t / 260 + p.seed) * 0.14 * p.walk;
        const springHop = o.spring ? Math.abs(Math.sin(p.t / 120 + p.seed)) * s * 0.32 * (0.3 + p.walk) : 0;
        let b = (gait === 'snake' || gait === 'seal' ? 0 : bounce(p, o.wheels ? 70 : gait === 'stomp' ? 260 : 170) * s * 0.06) + springHop;
        if (gait === 'skip') b += Math.abs(Math.sin(p.t / 150 + p.seed)) * s * 0.2 * p.walk;
        if (gait === 'hop' && hop) b += hop.up * s * 0.6;
        // Legs: little feet, spinning wheels, mattress spring, frog legs, or floating saucer
        if (struggle !== null && !o.wheels && !o.spring && !floating && gait !== 'snake' && gait !== 'seal') {
            feet(ctx, s, { ...p, t: struggle * 2.5, walk: 1 }, shade(c, -0.25), 0.2);
        } else if (o.wheels) {
            const a = (p.t / 25) * (p.walk + 0.1);
            oval(ctx, 0, -s * 0.14, s * 0.15, s * 0.15, 'rgb(255 255 255 / 0.5)', s);
            for (let k = 0; k < 4; k++) {
                const aa = a + (k * Math.PI) / 2;
                line(ctx, [[0, -s * 0.14], [Math.cos(aa) * s * 0.15, -s * 0.14 + Math.sin(aa) * s * 0.15]], s * 0.05);
            }
            if (p.walk > 0) for (let k = 0; k < 3; k++) line(ctx, [[-s * 0.35 - k * s * 0.08, -s * (0.25 + k * 0.18)], [-s * 0.7 - k * s * 0.08, -s * (0.25 + k * 0.18)]], s * 0.03, 'rgb(255 255 255 / 0.8)');
        } else if (o.spring) {
            springCoil(ctx, 0, -s * 0.03, -s * 0.24 - springHop, s * 0.18, 4, s * 0.045, '#e0a526');
        } else if (gait === 'hop') {
            // Long frog legs: flat on the ground, stretched out behind in the air
            const up = hop ? hop.up : 0;
            const legs = shade(c, -0.25);
            for (const k of [-1, 1]) {
                const hipX = k * s * 0.12, hipY = -b - s * 0.1;
                const kick = strike === 'kick' && k === 1 && hit > 0;
                const fx = kick ? hipX + reach * hit : up > 0 ? hipX - s * (0.25 + 0.3 * up) : k * s * 0.32;
                const fy = kick ? hipY - s * 0.05 : up > 0 ? hipY + s * (0.12 + 0.25 * up) : -s * 0.03;
                rubberArm(ctx, s, hipX, hipY, fx, fy, kick ? wobble * 0.3 : up > 0 ? -0.15 : 0.25 * k, legs, 0.1, true);
            }
        } else if (gait === 'moon') {
            // One foot on its toes, the other sliding flat on the floor, in turn
            const k = Math.sin(p.t / 260 + p.seed) * p.walk;
            for (const side of [-1, 1]) {
                const toes = side * k > 0;
                ctx.save();
                ctx.translate(side * s * 0.2 - side * k * s * 0.1, -s * 0.04 - (toes ? s * 0.05 : 0));
                ctx.rotate(toes ? side * 0.5 : 0);
                oval(ctx, 0, 0, s * 0.14, s * 0.065, '#2b2340', s);
                ctx.restore();
            }
            if (p.walk > 0) oval(ctx, -s * 0.05, -s * 0.01, s * 0.3, s * 0.025, 'rgb(255 255 255 / 0.35)', s, false);
            if (strike === 'kick' && hit > 0) {
                // A kick backwards (its back is to the foe)
                rubberArm(ctx, s, s * 0.1, -s * 0.15, s * 0.1 + reach * hit, -s * 0.2, wobble * 0.3, '#2b2340', 0.1, true);
            }
        } else if (floating) {
            if (!o.ufo) {
                // Legs dangling and kicking under it
                for (const k of [-1, 1]) {
                    const kick = Math.sin(p.t / 180 + p.seed + k) * s * 0.08;
                    rubberArm(ctx, s, k * s * 0.13, -s * 0.12, k * s * 0.15 + kick, s * 0.12, 0.1 * k, shade(c, -0.25), 0.08);
                }
            }
        } else if (gait !== 'snake' && gait !== 'seal') {
            if (strike === 'kick' && hit > 0) {
                oval(ctx, -s * 0.2, -s * 0.04, s * 0.13, s * 0.07, shade(c, -0.25), s);
                rubberArm(ctx, s, s * 0.1, -s * 0.12, s * 0.1 + reach * hit, -s * 0.15, wobble * 0.3, shade(c, -0.25), 0.1, true);
            } else {
                feet(ctx, s, gait === 'stomp' ? { ...p, t: p.t * 0.6 } : p, shade(c, -0.25), 0.2);
            }
        }
        if (gait === 'snake') {
            // The tail: balls in a wave from the far end to the body
            const n = 6;
            const end = -s * 1.05, start = snakeX - s * 0.3;
            for (let k = 0; k < n; k++) {
                const u = k / (n - 1);
                const x = end + (start - end) * u;
                const y = -s * 0.13 + Math.sin(p.t / 150 + p.seed - (1 - u) * 4) * s * 0.07 * (0.4 + p.walk) + (struggle !== null ? Math.sin(struggle / 50 + k) * s * 0.05 : 0);
                oval(ctx, x, y, s * (0.08 + 0.1 * u), s * (0.07 + 0.08 * u), k % 2 ? c : shade(c, -0.12), s);
            }
        }
        ctx.save();
        ctx.translate(snakeX, -b - (o.wheels ? s * 0.12 : o.spring ? s * 0.2 : 0));
        ctx.rotate(sway);
        let sx = 1 + 0.15 * p.hurt, sy = 1 - 0.15 * p.hurt;
        if (gait === 'hop' && hop) { sx += 0.22 * hop.squat; sy -= 0.22 * hop.squat; sx -= 0.1 * hop.up; sy += 0.12 * hop.up; }
        if (gait === 'seal') {
            // On its belly: long and low, rocking front and back as it pushes along
            const rock = hop ? Math.sin(hop.phase * Math.PI * 2) * 0.16 : Math.sin(p.t / 600 + p.seed) * 0.04;
            ctx.translate(0, -(hop ? hop.up : 0) * s * 0.14);
            ctx.rotate(-rock);
            sx *= 1.3 + (hop ? 0.12 * hop.up : 0);
            sy *= 0.76 - (hop ? 0.06 * hop.up : 0);
        }
        ctx.scale(sx, sy);
        // うしろむき: its back to where it goes (it moonwalks); now and then it spins round
        if (gait === 'moon') {
            const spin = p.walk > 0 ? gagPhase(p.t, p.seed, 6400, 700) : 0;
            ctx.scale(spin > 0 ? -Math.cos(spin * Math.PI * 2) : -1, 1);
        }
        if (gait === 'seal') {
            // The tail flippers
            for (const k of [-1, 1]) {
                ctx.save();
                ctx.translate(-s * 0.5, -s * 0.08 + k * s * 0.05);
                ctx.rotate(k * 0.5 + Math.sin(p.t / 140 + p.seed) * 0.3 * (p.walk + (struggle !== null ? 1 : 0)));
                oval(ctx, -s * 0.1, 0, s * 0.14, s * 0.06, shade(c, -0.2), s);
                ctx.restore();
            }
        }
        // The arms: rubber, they stretch (びよ〜ん). The snake has none, the seal has flippers
        const armed = gait !== 'snake';
        const flipper = gait === 'seal';
        const armColor = shade(c, -0.12);
        const swing = Math.sin(p.t / 120 + p.seed) * p.walk * s * (gait === 'waddle' || gait === 'stomp' ? 0.1 : 0.06);
        let front: [number, number, number] = [s * 0.58, -s * 0.12 - swing, 0.15];
        let back: [number, number, number] = [-s * 0.56, -s * 0.12 + swing, -0.15];
        if (struggle !== null) {
            front = [s * 0.68, -s * 0.42 + Math.sin(struggle / 55 + p.seed) * s * 0.28, 0.2];
            back = [-s * 0.62, -s * 0.42 + Math.cos(struggle / 55 + p.seed) * s * 0.28, -0.2];
        } else if (p.attack > 0 || p.windup > 0) {
            const fx = s * 0.38;
            if (strike === 'punch' || strike === 'rapid') {
                const go = strike === 'rapid' && out > 0 ? Math.abs(Math.sin(out * Math.PI * 3)) : out;
                front = go >= 0 ? [fx + Math.max(s * 0.2, reach * go), -s * 0.34, wobble * 0.3] : [fx + go * s * 0.6, -s * 0.38, 0.2];
            } else if (strike === 'slap') {
                const len = s * 0.3 + reach * 0.75 * hit;
                const ang = out > 0 ? 0.25 - (1 - hit) * 1.4 : -1.4 * p.windup;
                front = [fx + Math.cos(ang) * len, -s * 0.3 + Math.sin(ang) * len, wobble * 0.3];
            } else if (strike === 'cast') {
                const go = Math.max(hit, p.windup * 0.5);
                front = [fx + s * 0.2 + reach * 0.5 * go, -s * 0.5, wobble * 0.2];
                back = [s * 0.2 + reach * 0.45 * go, -s * 0.3, wobble * 0.2];
            } else if (strike === 'throw') {
                front = out > 0 ? [fx + reach * 0.6 * hit, -s * 0.65, wobble * 0.3] : [s * 0.05, -s * (0.75 + 0.9 * p.windup), -0.3];
            } else if (strike === 'ring' || strike === 'yawn') {
                // Arms up in a fright (or a big stretch)
                const up = Math.max(hit, p.windup);
                front = [s * 0.55, -s * (0.25 + 0.5 * up), 0.2];
                back = [-s * 0.55, -s * (0.25 + 0.5 * up), -0.2];
            }
        } else if (gag > 0) {
            if (o.gag === 'scratch') front = [s * 0.1 + Math.sin(p.t / 45) * s * 0.06 * env, -s * (0.3 + 0.62 * env), 0.45];
            else if (o.gag === 'stretch') {
                front = [s * 0.3, -s * (0.3 + 0.9 * env), 0.1];
                back = [-s * 0.3, -s * (0.3 + 0.9 * env), -0.1];
            } else if (o.gag === 'clap') {
                const gap = Math.abs(Math.sin(p.t / 90)) * s * 0.14 * env;
                front = [s * (0.55 + 0.1 * env) + gap, -s * (0.25 + 0.2 * env), 0.1];
                back = [s * (0.55 + 0.1 * env) - gap, -s * (0.25 + 0.2 * env), 0.3];
            } else if (o.gag === 'conduct') {
                front = [s * 0.5 + Math.sin(p.t / 150) * s * 0.15 * env, -s * (0.3 + 0.35 * env) + Math.cos(p.t / 75) * s * 0.12 * env, 0.15];
            } else if (o.gag === 'wave') {
                front = [s * 0.45 + Math.sin(p.t / 80) * s * 0.12 * env, -s * (0.2 + 0.7 * env), 0.1];
            } else if (o.gag === 'balance') {
                front = [s * 0.48, -s * (0.2 + 0.3 * env), 0.2];
            }
        }
        if (armed) rubberArm(ctx, s, -s * 0.36, -s * 0.22, back[0], back[1], back[2], armColor, 0.09, flipper);
        // A long neck: the head goes up (or forward) on it, the body stays
        let neckX = 0, neckY = 0;
        if (struggle === null && !koMood) {
            if (strike === 'headbutt' && (p.attack > 0 || p.windup > 0)) { neckX = out >= 0 ? reach * 0.7 * hit : out * s * 0.4; neckY = s * 0.12 * hit; }
            if ((strike === 'ring' || strike === 'yawn') && (p.attack > 0 || p.windup > 0)) neckY = s * (0.55 * hit + 0.18 * p.windup);
            if (o.gag === 'peek') neckY = s * 0.55 * env;
            if (o.gag === 'stretch') neckY = s * 0.25 * env;
            neckX += wobble * s * 0.06;
        }
        const necked = Math.hypot(neckX, neckY) > s * 0.03;
        // Body: round, a little lumpy at the bottom
        const bodyPath = () => {
            ctx.beginPath();
            ctx.moveTo(-s * 0.46, -s * 0.15);
            ctx.bezierCurveTo(-s * 0.5, -s * 0.85, s * 0.5, -s * 0.85, s * 0.46, -s * 0.15);
            ctx.quadraticCurveTo(s * 0.3, -s * 0.02, s * 0.15, -s * 0.1);
            ctx.quadraticCurveTo(0, 0, -s * 0.15, -s * 0.1);
            ctx.quadraticCurveTo(-s * 0.3, -s * 0.02, -s * 0.46, -s * 0.15);
        };
        ctx.save();
        if (necked) {
            // The body below, the neck, and the head on top of it
            ctx.save();
            ctx.translate(0, -s * 0.02);
            ctx.scale(0.86, 0.7);
            bodyPath();
            paint(ctx, c, s);
            ctx.restore();
            rubberNeck(ctx, s, 0, -s * 0.38, neckX, -s * 0.38 - neckY, c, shade(c, -0.18));
            ctx.translate(neckX, -neckY);
            // Looking this way and that
            if (o.gag === 'peek' && Math.sin(gag * Math.PI * 4) < 0) ctx.scale(-1, 1);
        }
        if (o.ufo) {
            // Glowing tractor beam on attack
            if (p.attack > 0.1) {
                ctx.beginPath();
                ctx.moveTo(-s * 0.22, -s * 0.1);
                ctx.lineTo(-s * 0.45, s * 0.55);
                ctx.lineTo(s * 0.45, s * 0.55);
                ctx.lineTo(s * 0.22, -s * 0.1);
                ctx.closePath();
                ctx.fillStyle = `rgb(180 240 255 / ${0.45 * p.attack})`;
                ctx.fill();
            }
            // Glass dome behind the sleepy alien
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.36, s * 0.48, s * 0.48, 0, Math.PI, 0);
            ctx.closePath();
            paint(ctx, 'rgb(210 245 255 / 0.55)', s);
        }
        bodyPath();
        paint(ctx, c, s);
        if (gait === 'seal') {
            // A pale belly and whiskers
            oval(ctx, s * 0.05, -s * 0.16, s * 0.3, s * 0.08, shade(c, 0.35), s, false);
            for (const k of [-1, 1]) line(ctx, [[s * 0.33, -s * 0.3], [s * 0.52, -s * 0.3 + k * s * 0.06]], Math.max(1, s * 0.02));
        }
        if (o.ufo) {
            // Pillow-shaped UFO saucer around the bottom
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.16, s * 0.68, s * 0.2, 0, 0, Math.PI * 2);
            paint(ctx, '#7b2cbf', s);
            for (let k = -2; k <= 2; k++) {
                const lit = Math.floor(p.t / 140 + k + 5) % 2 === 0;
                oval(ctx, k * s * 0.22, -s * 0.15, s * 0.055, s * 0.055, lit ? '#ffd23f' : '#72efdd', s * 0.5);
            }
        }
        if (o.puffs) {
            // A futon of a body: puffs on its sides and top
            for (const [x, y, r] of [[-s * 0.44, -s * 0.3, 0.14], [s * 0.44, -s * 0.3, 0.14], [-s * 0.3, -s * 0.66, 0.12], [s * 0.3, -s * 0.66, 0.12], [-s * 0.42, -s * 0.12, 0.1], [s * 0.42, -s * 0.12, 0.1]] as const) {
                fluff(ctx, x, y, s * r, shade(c, 0.08), p.t * 0.3 + x);
            }
        }
        // Sleepy face, awake with a start when hit, full cartoon KO face on shock/ko/dizzy
        const f = faceOf(p, 'half', 'o');
        const yawn = !koMood && (o.bigYawn || (f.mouth === 'o' && Math.sin(p.t / 900 + p.seed * 3) > 0.7) || (o.gag === 'stretch' && env > 0.3));
        const eyes = koMood ? f.eyes : p.hurt > 0.2 ? 'wide' : struggle !== null ? 'pop' : yawn ? 'closed' : f.eyes;
        eye(ctx, s * 0.05, -s * 0.45, s * 0.1, eyes, p.t, 0.5);
        eye(ctx, s * 0.28, -s * 0.45, s * 0.1, eyes, p.t, 0.5);
        if (o.crown || o.wizard) {
            // Grumpy eyebrows of the king
            line(ctx, [[-s * 0.05, -s * 0.6], [s * 0.12, -s * 0.56]], s * 0.05);
            line(ctx, [[s * 0.38, -s * 0.6], [s * 0.21, -s * 0.56]], s * 0.05);
        }
        const mKind = koMood ? f.mouth : p.hurt > 0.2 ? 'open' : struggle !== null ? 'wavy' : o.notes ? 'o' : yawn ? 'yawn' : f.mouth;
        mouth(ctx, s * 0.17, -s * 0.28, s * (o.bigYawn && !koMood ? 0.36 : 0.2), mKind, p.t);
        blush(ctx, -s * 0.1, -s * 0.32, s * 0.06);
        if (o.helmet) {
            // A pot on the head; it rings when hit
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.62, s * 0.4, s * 0.25, 0, Math.PI, 0);
            ctx.closePath();
            paint(ctx, '#8d99ae', s);
            ctx.beginPath();
            ctx.roundRect(-s * 0.46, -s * 0.66, s * 0.92, s * 0.08, s * 0.03);
            paint(ctx, '#6c7a91', s);
            line(ctx, [[s * 0.45, -s * 0.66], [s * 0.7, -s * 0.72]], s * 0.07, OUTLINE);
            oval(ctx, -s * 0.15, -s * 0.75, s * 0.08, s * 0.04, 'rgb(255 255 255 / 0.6)', s, false);
        } else if (o.umbrella) {
            // Open colorful umbrella held high above the head
            const jolt = p.hurt * s * 0.14;
            line(ctx, [[0, -s * 0.58], [0, -s * 1.12 - jolt]], s * 0.05);
            ctx.beginPath();
            ctx.ellipse(0, -s * 1.0 - jolt, s * 0.62, s * 0.32, 0, Math.PI, 0);
            ctx.closePath();
            paint(ctx, '#4cc9f0', s);
            ctx.beginPath();
            ctx.ellipse(0, -s * 1.0 - jolt, s * 0.24, s * 0.32, 0, Math.PI, 0);
            ctx.closePath();
            paint(ctx, '#ffd23f', s * 0.8);
            oval(ctx, 0, -s * 1.33 - jolt, s * 0.05, s * 0.05, '#e5383b', s * 0.6);
        } else if (o.bento) {
            // Lunchbox on head with onigiri & red octopus wiener
            ctx.beginPath();
            ctx.roundRect(-s * 0.42, -s * 0.86, s * 0.84, s * 0.24, s * 0.06);
            paint(ctx, '#e5383b', s);
            onigiri(ctx, -s * 0.16, -s * 0.9, s * 0.15, -0.1);
            oval(ctx, s * 0.18, -s * 0.9, s * 0.11, s * 0.09, '#ff595e', s * 0.7);
            oval(ctx, s * 0.04, -s * 0.84, s * 0.1, s * 0.06, '#52b788', s * 0.6);
        } else if (o.balloons) {
            // Three star balloons lifting it up
            for (const [bx, by, col] of [[-s * 0.28, -s * 1.15, '#ff70a6'], [0, -s * 1.28, '#ffd23f'], [s * 0.28, -s * 1.14, '#70d6ff']] as const) {
                line(ctx, [[0, -s * 0.66], [bx, by + s * 0.18]], s * 0.025);
                oval(ctx, bx, by, s * 0.18, s * 0.22, col, s * 0.8);
                star(ctx, bx, by, s * 0.065, '#fff', 0);
            }
        } else if (o.clock) {
            // An alarm clock: two bells, a face with hands; it shakes when it rings
            const ring = p.attack > 0 || p.windup > 0.6;
            const shake = ring ? Math.sin(p.t / 18) * s * 0.03 : 0;
            ctx.save();
            ctx.translate(shake, 0);
            oval(ctx, -s * 0.22, -s * 0.98, s * 0.11, s * 0.09, '#e9c46a', s);
            oval(ctx, s * 0.22, -s * 0.98, s * 0.11, s * 0.09, '#e9c46a', s);
            line(ctx, [[-s * 0.18, -s * 0.62], [-s * 0.26, -s * 0.55]], s * 0.05);
            line(ctx, [[s * 0.18, -s * 0.62], [s * 0.26, -s * 0.55]], s * 0.05);
            oval(ctx, 0, -s * 0.8, s * 0.24, s * 0.22, '#f4a261', s);
            oval(ctx, 0, -s * 0.8, s * 0.17, s * 0.15, '#fff', s * 0.6);
            const a = p.t / 600;
            line(ctx, [[0, -s * 0.8], [Math.cos(a) * s * 0.1, -s * 0.8 + Math.sin(a) * s * 0.1]], s * 0.035);
            line(ctx, [[0, -s * 0.8], [0, -s * 0.9]], s * 0.035);
            ctx.restore();
            if (ring) {
                for (const k of [-1, 1]) {
                    line(ctx, [[k * s * 0.38, -s * 1.02], [k * s * 0.5, -s * 1.1]], s * 0.035, '#e76f51');
                    line(ctx, [[k * s * 0.4, -s * 0.9], [k * s * 0.55, -s * 0.9]], s * 0.035, '#e76f51');
                }
            }
        } else if (o.wizard) {
            // A tall wizard hat, its tip bent, a moon and stars on it
            const tip = Math.sin(p.t / 400 + p.seed) * s * 0.05;
            ctx.beginPath();
            ctx.moveTo(-s * 0.42, -s * 0.62);
            ctx.lineTo(-s * 0.08, -s * 1.3);
            ctx.quadraticCurveTo(s * 0.12, -s * 1.45, s * 0.35 + tip, -s * 1.32);
            ctx.quadraticCurveTo(s * 0.12, -s * 1.25, s * 0.42, -s * 0.62);
            ctx.closePath();
            paint(ctx, '#3c096c', s);
            ctx.beginPath();
            ctx.roundRect(-s * 0.52, -s * 0.68, s * 1.04, s * 0.1, s * 0.05);
            paint(ctx, '#7b2cbf', s);
            // The moon: two circles
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, -s * 0.95, s * 0.11, 0, Math.PI * 2);
            ctx.fillStyle = '#ffd23f';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(s * 0.05, -s * 0.98, s * 0.09, 0, Math.PI * 2);
            ctx.fillStyle = '#3c096c';
            ctx.fill();
            ctx.restore();
            star(ctx, -s * 0.2, -s * 0.78, s * 0.05);
            star(ctx, s * 0.2, -s * 1.1, s * 0.04);
        } else if (o.topHat) {
            // A tall black hat, a little to one side
            ctx.save();
            ctx.translate(0, -s * 0.64);
            ctx.rotate(-0.12);
            ctx.beginPath();
            ctx.roundRect(-s * 0.46, -s * 0.06, s * 0.92, s * 0.1, s * 0.05);
            paint(ctx, '#2b2340', s);
            ctx.beginPath();
            ctx.roundRect(-s * 0.28, -s * 0.48, s * 0.56, s * 0.44, s * 0.04);
            paint(ctx, '#2b2340', s);
            ctx.fillStyle = o.cap;
            ctx.fillRect(-s * 0.26, -s * 0.16, s * 0.52, s * 0.09);
            ctx.restore();
        } else {
            // A nightcap, its tip flopping behind
            const tip = Math.sin(p.t / 300 + p.seed) * s * 0.06;
            ctx.beginPath();
            ctx.moveTo(-s * 0.36, -s * 0.62);
            ctx.quadraticCurveTo(-s * 0.1, -s * 1.15, -s * 0.55 + tip, -s * 0.95);
            ctx.quadraticCurveTo(-s * 0.1, -s * 0.95, s * 0.36, -s * 0.62);
            ctx.closePath();
            paint(ctx, o.cap, s);
            line(ctx, [[-s * 0.25, -s * 0.8], [-s * 0.05, -s * 0.8]], s * 0.05, 'rgb(255 255 255 / 0.7)');
            ctx.beginPath();
            ctx.roundRect(-s * 0.4, -s * 0.67, s * 0.8, s * 0.1, s * 0.05);
            paint(ctx, '#fff', s);
            oval(ctx, -s * 0.55 + tip, -s * 0.95, s * 0.08, s * 0.08, '#fff', s);
            if (o.crown) {
                ctx.beginPath();
                ctx.moveTo(-s * 0.22, -s * 0.68);
                ctx.lineTo(-s * 0.26, -s * 0.92);
                ctx.lineTo(-s * 0.1, -s * 0.8);
                ctx.lineTo(0, -s * 0.98);
                ctx.lineTo(s * 0.1, -s * 0.8);
                ctx.lineTo(s * 0.26, -s * 0.92);
                ctx.lineTo(s * 0.22, -s * 0.68);
                ctx.closePath();
                paint(ctx, '#ffd23f', s);
                oval(ctx, 0, -s * 0.76, s * 0.04, s * 0.04, '#e5383b', s * 0.5);
            }
        }
        if (o.bigYawn && !koMood) {
            // Sleepy soap bubbles floating up from the giant yawn
            for (let k = 0; k < 2; k++) {
                const u = ((p.t / 1300 + k * 0.5 + p.seed) % 1 + 1) % 1;
                oval(ctx, s * (0.3 + u * 0.35), -s * (0.35 + u * 0.6), s * (0.07 + u * 0.05), s * (0.07 + u * 0.05), 'rgb(210 235 255 / 0.7)', s * 0.5);
            }
        }
        if (o.gag === 'balance' && env > 0) {
            // A pillow spinning on its nose
            pillow(ctx, s * 0.32, -s * (0.62 + 0.2 * env), s * 0.42, p.t / 120);
        }
        ctx.restore();
        // The front arm, over the body (the pillow to throw in its hand)
        if (armed) {
            rubberArm(ctx, s, s * 0.38, -s * 0.2, front[0], front[1], front[2], armColor, 0.09, flipper);
            if (o.gag === 'conduct' && env > 0) line(ctx, [[front[0], front[1]], [front[0] + s * 0.18, front[1] - s * 0.2]], s * 0.035, '#fff');
            if (strike === 'cast' && hit > 0) {
                star(ctx, front[0] + s * 0.1, front[1], s * 0.09 * hit, '#ffd84a', p.t / 80);
                star(ctx, back[0] + s * 0.1, back[1], s * 0.07 * hit, '#ffd84a', -p.t / 80);
            }
        }
        if (o.pillow && p.attack === 0 && !koMood) {
            // The pillow to throw, held up high on a long arm
            pillow(ctx, front[0], front[1] - s * 0.12, s * 0.5, 0);
        }
        ctx.restore();
        // ？ floating over the head (it forgot something)
        const q = Math.sin(p.t / 400 + p.seed) * s * 0.06;
        if (!koMood && struggle === null) shout(ctx, '？', s * 0.35 + snakeX, -s * 1.12 + q - neckY - b * 0.5, s * 0.32, '#7a5fc0', 0.85);
        // The word of its strike, from one in three of them
        const word = STRIKE_WORD[strike];
        if (word && p.attack > 0.45 && !koMood && Math.floor(p.seed * 3) % 3 === 0) {
            tiltShout(ctx, word, s * 0.3 + reach * 0.5, -s * 0.95, Math.max(12, s * 0.26), '#e8590c', p.attack * 1.4);
        }
        if (o.gag === 'clap' && env > 0.3 && Math.sin(p.t / 90) > 0.6) shout(ctx, 'パチ', s * 0.7, -s * 0.8, Math.max(11, s * 0.22), '#e8590c', env);
        if (struggle !== null && Math.floor(p.seed * 3) % 3 === 1 && Math.sin(struggle / 400 + p.seed) > 0.3) shout(ctx, 'じたばた', 0, -s * 1.3, Math.max(11, s * 0.22), '#7a5fc0', 0.9);
        if (o.helmet && p.hurt > 0.4) {
            shout(ctx, 'カーン', 0, -s * 1.3, s * 0.3, '#e0a526');
            star(ctx, -s * 0.4, -s * 0.85, s * 0.1);
            star(ctx, s * 0.45, -s * 0.9, s * 0.08);
        }
        if (o.bento && !koMood && (p.t + p.seed * 700) % 7000 < 1600) {
            shout(ctx, 'ぐぅ〜', -s * 0.1, -s * 1.3, Math.max(13, s * 0.28), '#d9480f');
        }
        if (o.notes && !koMood) {
            // The lullaby: notes rise and fade
            for (let k = 0; k < 2; k++) {
                const u = ((p.t / 1400 + k * 0.5 + p.seed) % 1 + 1) % 1;
                shout(ctx, k ? '♫' : '♪', -s * 0.4 - u * s * 0.25 + k * s * 0.2, -s * (0.85 + u * 0.6), s * 0.42, '#d6336c', Math.min(1, (1 - u) * 1.6));
            }
        }
        if (o.wizard && !koMood) {
            const k = (p.t + p.seed * 1000) % 10000;
            if (k < 2500) shout(ctx, k < 1200 ? 'ねむれ〜…' : 'ぜんぶ わすれろ〜', 0, -s * 1.6, Math.max(14, s * 0.2), '#3c096c');
        }
        if (o.crown && !koMood) {
            // Talking in its sleep now and then
            const k = (p.t + p.seed * 1000) % 9000;
            if (k < 2500) shout(ctx, k < 1200 ? 'むにゃむにゃ…' : 'なんだっけ？', 0, -s * 1.35, Math.max(14, s * 0.2), '#5b3f8c');
        }
        extras(ctx, s, p, -s * 0.85);
        if (o.twin) {
            // The small one, in front at its side, hand in hand
            let small = twinOf.get(o.twin);
            if (!small) twinOf.set(o.twin, (small = sleepy({ cap: o.twin, gait, strike })));
            ctx.save();
            ctx.translate(s * 0.48, 0);
            small(ctx, s * 0.6, { ...p, seed: p.seed + 1.7, color: shade(c, 0.12) });
            ctx.restore();
        }
        ctx.restore();
    };
}

// A pillow (thrown by ぽいぽいわすれ, and the tower of the enemies is made of them)
export function pillow(ctx: Ctx, x: number, y: number, w: number, turn: number, fill = '#fff') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(-w / 2, -w * 0.18);
    ctx.quadraticCurveTo(0, -w * 0.32, w / 2, -w * 0.18);
    ctx.quadraticCurveTo(w * 0.58, 0, w / 2, w * 0.18);
    ctx.quadraticCurveTo(0, w * 0.32, -w / 2, w * 0.18);
    ctx.quadraticCurveTo(-w * 0.58, 0, -w / 2, -w * 0.18);
    paint(ctx, fill, w * 1.2);
    line(ctx, [[-w * 0.3, 0], [w * 0.3, 0]], Math.max(1, w * 0.04), 'rgb(120 140 200 / 0.6)');
    ctx.restore();
}

// A triangle rice ball (thrown by おべんとうわすれ)
export function onigiri(ctx: Ctx, x: number, y: number, r: number, turn = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 1.05, r * 0.25, r * 0.85, r * 0.85);
    ctx.quadraticCurveTo(0, r * 1.05, -r * 0.85, r * 0.85);
    ctx.quadraticCurveTo(-r * 1.05, r * 0.25, 0, -r);
    ctx.closePath();
    paint(ctx, '#fff', r * 2);
    ctx.beginPath();
    ctx.roundRect(-r * 0.42, r * 0.12, r * 0.84, r * 0.72, r * 0.12);
    paint(ctx, '#2b2340', r * 1.5, false);
    ctx.restore();
}

// Shiny water orb (blasted by ラッパゾウ)
export function waterOrb(ctx: Ctx, x: number, y: number, r: number, t: number) {
    const pulse = 1 + 0.12 * Math.sin(t / 40);
    oval(ctx, x, y, r * pulse, r * pulse, '#6ec6ff', r * 2.5);
    oval(ctx, x - r * 0.3, y - r * 0.3, r * 0.32, r * 0.22, 'rgb(255 255 255 / 0.85)', r, false);
}

// Acorn bomb (dropped by プロペラフクロウ)
export function acorn(ctx: Ctx, x: number, y: number, r: number, turn: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    oval(ctx, 0, r * 0.15, r * 0.72, r * 0.82, '#c68b59', r * 2);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.3, r * 0.82, r * 0.42, 0, Math.PI, 0);
    ctx.closePath();
    paint(ctx, '#6f4e37', r * 2);
    line(ctx, [[0, -r * 0.72], [0, -r * 1.05]], Math.max(1.5, r * 0.22), '#6f4e37');
    ctx.restore();
}

// Paper airplane (tossed by ふうせんわすれ)
export function paperPlane(ctx: Ctx, x: number, y: number, r: number, turn: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(r * 1.2, 0);
    ctx.lineTo(-r, -r * 0.75);
    ctx.lineTo(-r * 0.55, 0);
    ctx.lineTo(-r, r * 0.75);
    ctx.closePath();
    paint(ctx, '#fff', r * 2);
    line(ctx, [[r * 1.1, 0], [-r * 0.55, 0]], Math.max(1, r * 0.12), '#90a4ae');
    ctx.restore();
}

// Fiery firework ring (dropped by ふうせんブタ)
export function fireDonut(ctx: Ctx, x: number, y: number, r: number, t: number) {
    oval(ctx, x, y, r * 1.1, r * 1.1, '#ff6b35', r * 2);
    star(ctx, x, y, r * 0.9, '#ffd23f', t / 50);
}

export const ART: Record<UnitId | EnemyId, Draw> = {
    purun, kaeru, neko, pengin, kaba, usagi, fukurou, zou, tanuki, buta,
    zako: sleepy({ cap: '#6fa8ff', gait: 'waddle', strike: 'punch', gag: 'scratch' }),
    hard: sleepy({ cap: '#8d99ae', helmet: true, gait: 'stomp', strike: 'headbutt', gag: 'peek' }),
    fast: sleepy({ cap: '#ff9f1c', wheels: true, strike: 'rapid', gag: 'wave' }),
    thrower: sleepy({ cap: '#4cc9a0', pillow: true, strike: 'throw', gag: 'peek' }),
    boss: sleepy({ cap: '#e5383b', crown: true, gait: 'stomp', strike: 'headbutt', gag: 'stretch' }),
    kasa: sleepy({ cap: '#4cc9f0', umbrella: true, strike: 'punch', gag: 'wave' }),
    bento: sleepy({ cap: '#ff595e', bento: true, strike: 'slap', gag: 'scratch' }),
    yawn: sleepy({ cap: '#90a4ae', bigYawn: true, strike: 'yawn', gag: 'stretch' }),
    bell: sleepy({ cap: '#e9c46a', clock: true, strike: 'ring', gag: 'peek' }),
    fluffy: sleepy({ cap: '#a8dadc', puffs: true, gait: 'stomp', strike: 'slap', gag: 'clap' }),
    twin: sleepy({ cap: '#b5179e', twin: '#f72585', gait: 'skip', strike: 'punch', gag: 'wave' }),
    singer: sleepy({ cap: '#ff8fab', notes: true, strike: 'cast', gag: 'conduct' }),
    fuusen: sleepy({ cap: '#ff70a6', balloons: true, strike: 'cast', gag: 'wave' }),
    spring: sleepy({ cap: '#f7c873', spring: true, strike: 'headbutt', gag: 'stretch' }),
    ufo: sleepy({ cap: '#7b2cbf', ufo: true, strike: 'cast', gag: 'wave' }),
    king: sleepy({ cap: '#3c096c', wizard: true, strike: 'cast', gag: 'peek' }),
    pyon: sleepy({ cap: '#80b918', gait: 'hop', strike: 'kick', gag: 'stretch' }),
    moon: sleepy({ cap: '#e63946', topHat: true, gait: 'moon', strike: 'kick', gag: 'wave' }),
    seal: sleepy({ cap: '#48cae4', gait: 'seal', strike: 'slap', gag: 'balance' }),
    nyoro: sleepy({ cap: '#2a9d8f', gait: 'snake', strike: 'lunge', gag: 'peek' })
};
