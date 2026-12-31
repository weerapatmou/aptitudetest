import { describe, expect, it } from 'vitest';
import { covered, DEFAULT_SETTINGS, FIELD_H, FIELD_W, fire, HIT_GRACE, joystickScore, newWorld, PLAYER_R, step, TARGET_R } from '../physics';
import { makeRng } from '@/rotation-puzzle/generate/rng';

describe('Joystick (Pro 3) physics', () => {
  it('scores max(0, shoot − 2·hit)', () => {
    expect(joystickScore(10, 3)).toBe(4);
    expect(joystickScore(2, 3)).toBe(0);
  });

  it('a shot counts only when the ring covers the target, then the targets move', () => {
    const rng = makeRng(1);
    const w = newWorld(rng, { ...DEFAULT_SETTINGS, obstacles: 0 });
    const t = w.target === 'red' ? w.red : w.green;
    w.player = { x: t.x + PLAYER_R + 0.5 * TARGET_R + 1, y: t.y };
    expect(covered(w)).toBe(false);
    expect(fire(w, rng)).toBe(false);
    w.player = { x: t.x + PLAYER_R + 0.5 * TARGET_R - 1, y: t.y };
    expect(fire(w, rng)).toBe(true);
    expect(w.shoot).toBe(1);
  });

  it('walls stop the ring', () => {
    const rng = makeRng(2);
    const w = newWorld(rng, { ...DEFAULT_SETTINGS, obstacles: 0 });
    for (let i = 0; i < 300; i++) step(w, 1 / 60, { x: 1, y: -1 }, DEFAULT_SETTINGS, rng);
    expect(w.player.x).toBe(FIELD_W - PLAYER_R);
    expect(w.player.y).toBe(PLAYER_R);
  });

  it('an obstacle touching the ring counts a hit and sends the ring back to the centre', () => {
    const rng = makeRng(3);
    const w = newWorld(rng, { ...DEFAULT_SETTINGS, obstacles: 1 });
    w.grace = 0;
    w.player = { x: 200, y: 200 };
    w.obstacles[0]!.p = { x: 210, y: 200 };
    expect(step(w, 1 / 60, { x: 0, y: 0 }, DEFAULT_SETTINGS, rng)).toBe('hit');
    expect(w.hit).toBe(1);
    expect(w.player).toEqual({ x: FIELD_W / 2, y: FIELD_H / 2 });
    expect(w.grace).toBe(HIT_GRACE);
  });

  it('obstacles stay inside the field', () => {
    const rng = makeRng(4);
    const w = newWorld(rng, DEFAULT_SETTINGS);
    for (let i = 0; i < 2000; i++) {
      step(w, 1 / 60, { x: 0, y: 0 }, DEFAULT_SETTINGS, rng);
      for (const o of w.obstacles) {
        expect(o.p.x >= 0 && o.p.x <= FIELD_W).toBe(true);
        expect(o.p.y >= 0 && o.p.y <= FIELD_H).toBe(true);
      }
    }
  });
});
