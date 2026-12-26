// Canvas drawing for the arena. Pure view of the physics state: no game logic here.

import { COLLISION_PENALTY, HIT_POINTS, PLAYER_R, RED_PENALTY } from './difficulty';
import { WORLD_H, WORLD_W, colorAt, obstacleAt, type PhysState, type World } from './physics';

export type Fx = { kind: 'hit' | 'collision' | 'redTouch'; t: number; x: number; y: number };

const C = {
  bg: '#f8fbff',
  grid: '#e3ecf9',
  border: '#b8cdeb',
  green: '#16a34a',
  red: '#dc2626',
  obstacle: '#0b1b3f',
  hazard: '#ea580c',
  craft: '#1667d9',
  ink: '#0b1b3f',
};

export function drawArena(
  ctx: CanvasRenderingContext2D,
  cssW: number,
  dpr: number,
  w: World,
  s: PhysState,
  fx: readonly Fx[],
  pointer: { x: number; y: number } | null,
): void {
  const k = (cssW / WORLD_W) * dpr;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.clearRect(0, 0, WORLD_W, WORLD_H);

  // Ground + grid.
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1 / (k / dpr);
  ctx.beginPath();
  for (let x = 100; x < WORLD_W; x += 100) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD_H);
  }
  for (let y = 100; y < WORLD_H; y += 100) {
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD_W, y);
  }
  ctx.stroke();

  // Target.
  const red = colorAt(w, s.t) === 'red';
  const R = w.spec.targetR;
  ctx.fillStyle = red ? C.red : C.green;
  ctx.beginPath();
  ctx.arc(s.target.x, s.target.y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(s.target.x, s.target.y, R * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s.target.x, s.target.y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Obstacles: dark discs with a hazard ring.
  for (const o of w.obstacles) {
    const p = obstacleAt(o, s.t);
    ctx.fillStyle = C.obstacle;
    ctx.beginPath();
    ctx.arc(p.x, p.y, o.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.hazard;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, o.r - 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Mouse aim point.
  if (pointer) {
    ctx.strokeStyle = 'rgba(22,103,217,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pointer.x - 8, pointer.y);
    ctx.lineTo(pointer.x + 8, pointer.y);
    ctx.moveTo(pointer.x, pointer.y - 8);
    ctx.lineTo(pointer.x, pointer.y + 8);
    ctx.stroke();
  }

  // Craft: a small arrow-shaped aircraft pointing along its velocity.
  const stunned = s.t < s.stunUntil;
  const speed = Math.hypot(s.v.x, s.v.y);
  const heading = speed > 5 ? Math.atan2(s.v.y, s.v.x) : -Math.PI / 2;
  ctx.save();
  ctx.translate(s.p.x, s.p.y);
  ctx.rotate(heading);
  ctx.globalAlpha = stunned && Math.floor(s.t / 120) % 2 ? 0.35 : 1;
  ctx.fillStyle = C.craft;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  const r = PLAYER_R + 3;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(-r * 0.7, r * 0.8);
  ctx.lineTo(-r * 0.35, 0);
  ctx.lineTo(-r * 0.7, -r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  if (stunned) {
    ctx.strokeStyle = C.hazard;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(s.p.x, s.p.y, PLAYER_R + 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Effects: expanding ring + points text.
  ctx.textAlign = 'center';
  ctx.font = '600 22px Nunito, sans-serif';
  for (const f of fx) {
    const age = s.t - f.t;
    if (age < 0 || age > 700) continue;
    const a = 1 - age / 700;
    ctx.globalAlpha = a;
    const col = f.kind === 'hit' ? C.green : f.kind === 'collision' ? C.hazard : C.red;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 20 + age * 0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.fillText(f.kind === 'hit' ? `+${HIT_POINTS}` : `−${f.kind === 'collision' ? COLLISION_PENALTY : RED_PENALTY}`, f.x, f.y - 30 - age * 0.03);
  }
  ctx.globalAlpha = 1;

  // Frame.
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, WORLD_W - 2, WORLD_H - 2);
}
