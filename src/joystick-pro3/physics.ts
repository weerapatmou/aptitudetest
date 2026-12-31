// Joystick (Pro 3): steer a ring over the target dot of the colour shown and
// fire while the ring is yellow (covering it); dodge the moving black obstacles.
//   - covered when centre distance ≤ ring radius + half the dot radius
//   - a hit by an obstacle: HIT + 1, the ring goes back to the centre and the
//     dots move; a good shot: SHOOT + 1 and the dots move
//   - the next target colour is picked at random after each shot or hit
//   - score = max(0, SHOOT − 2 × HIT)

import type { Rng } from '@/rotation-puzzle/generate/rng';

export const FIELD_W = 880;
export const FIELD_H = 660;
export const PLAYER_R = 26.5;
export const TARGET_R = 9.9;
export const OBSTACLE_R = 21.5;
/** Obstacle speed per slider unit, px/s (3.0 ≈ 420 px/s). */
export const SPEED_UNIT = 140;
/** Velocity decay per second when no input pushes on an axis. */
export const DAMPING = 3;
/** After a hit the ring cannot be hit again for this long (s). */
export const HIT_GRACE = 1;
export const DURATION_SEC = 300;

export type Vec = { x: number; y: number };
export type Color = 'red' | 'green';
export type Obstacle = { p: Vec; v: Vec };
export type World = {
  player: Vec;
  vel: Vec;
  red: Vec;
  green: Vec;
  target: Color;
  obstacles: Obstacle[];
  shoot: number;
  hit: number;
  grace: number;
};

export type Settings = { obstacleSpeed: number; acceleration: number; obstacles: number };
export const DEFAULT_SETTINGS: Settings = { obstacleSpeed: 3, acceleration: 2500, obstacles: 3 };

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const center = (): Vec => ({ x: FIELD_W / 2, y: FIELD_H / 2 });

function randomPoint(rng: Rng, r: number, avoid: Vec[], gap: number): Vec {
  for (let k = 0; k < 50; k++) {
    const p = { x: rng.range(r, FIELD_W - r), y: rng.range(r, FIELD_H - r) };
    if (avoid.every((a) => dist(a, p) > gap)) return p;
  }
  return { x: rng.range(r, FIELD_W - r), y: rng.range(r, FIELD_H - r) };
}

export function placeTargets(w: World, rng: Rng) {
  w.red = randomPoint(rng, TARGET_R, [w.player], PLAYER_R * 3);
  w.green = randomPoint(rng, TARGET_R, [w.player, w.red], PLAYER_R * 3);
  w.target = rng.bool() ? 'red' : 'green';
}

export function newWorld(rng: Rng, s: Settings): World {
  const w: World = {
    player: center(),
    vel: { x: 0, y: 0 },
    red: center(),
    green: center(),
    target: 'red',
    obstacles: [],
    shoot: 0,
    hit: 0,
    grace: HIT_GRACE,
  };
  const speed = s.obstacleSpeed * SPEED_UNIT;
  for (let i = 0; i < s.obstacles; i++) {
    const a = rng.range(0, Math.PI * 2);
    w.obstacles.push({ p: randomPoint(rng, OBSTACLE_R, [w.player], PLAYER_R * 6), v: { x: Math.cos(a) * speed, y: Math.sin(a) * speed } });
  }
  placeTargets(w, rng);
  return w;
}

export const covered = (w: World) => dist(w.player, w.target === 'red' ? w.red : w.green) <= PLAYER_R + 0.5 * TARGET_R;

/** Advance by dt seconds. `input` is −1…1 per axis (keys or stick). Returns 'hit' when an obstacle touched the ring. */
export function step(w: World, dt: number, input: Vec, s: Settings, rng: Rng): 'hit' | null {
  // player
  for (const ax of ['x', 'y'] as const) {
    if (input[ax] !== 0) w.vel[ax] += input[ax] * s.acceleration * dt;
    else w.vel[ax] *= Math.exp(-DAMPING * dt);
    w.player[ax] += w.vel[ax] * dt;
    const max = (ax === 'x' ? FIELD_W : FIELD_H) - PLAYER_R;
    if (w.player[ax] < PLAYER_R) {
      w.player[ax] = PLAYER_R;
      w.vel[ax] = 0;
    } else if (w.player[ax] > max) {
      w.player[ax] = max;
      w.vel[ax] = 0;
    }
  }
  // obstacles bounce off the walls
  for (const o of w.obstacles) {
    o.p.x += o.v.x * dt;
    o.p.y += o.v.y * dt;
    if (o.p.x < OBSTACLE_R || o.p.x > FIELD_W - OBSTACLE_R) {
      o.v.x = -o.v.x;
      o.p.x = Math.min(Math.max(o.p.x, OBSTACLE_R), FIELD_W - OBSTACLE_R);
    }
    if (o.p.y < OBSTACLE_R || o.p.y > FIELD_H - OBSTACLE_R) {
      o.v.y = -o.v.y;
      o.p.y = Math.min(Math.max(o.p.y, OBSTACLE_R), FIELD_H - OBSTACLE_R);
    }
  }
  w.grace = Math.max(0, w.grace - dt);
  if (w.grace === 0 && w.obstacles.some((o) => dist(o.p, w.player) < PLAYER_R + OBSTACLE_R)) {
    w.hit++;
    w.player = center();
    w.vel = { x: 0, y: 0 };
    w.grace = HIT_GRACE;
    placeTargets(w, rng);
    return 'hit';
  }
  return null;
}

/** Fire: counts only while the ring covers the target. */
export function fire(w: World, rng: Rng): boolean {
  if (!covered(w)) return false;
  w.shoot++;
  placeTargets(w, rng);
  return true;
}

export const joystickScore = (shoot: number, hit: number) => Math.max(0, shoot - 2 * hit);

/** Keep obstacle speeds in step with the slider (only used before a run starts). */
export function setObstacleSpeed(w: World, s: Settings) {
  const speed = s.obstacleSpeed * SPEED_UNIT;
  for (const o of w.obstacles) {
    const m = Math.hypot(o.v.x, o.v.y) || 1;
    o.v = { x: (o.v.x / m) * speed, y: (o.v.y / m) * speed };
  }
}
