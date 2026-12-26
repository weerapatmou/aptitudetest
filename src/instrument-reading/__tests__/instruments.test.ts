import { describe, expect, it } from 'vitest';
import {
  AI,
  altimeterNeedles,
  cardToScreen,
  compassPoint,
  headingMarkScreenAngle,
  horizonEnds,
  horizonTransform,
  pitchCatOf,
  skyPointer,
  vsiNeedleAngle,
} from '../generate/instruments';
import { bodyAxes, deriveAttitude, project, projectKeypoints, toWorld, KEYPOINTS } from '../generate/attitude';

const slopeDeg = (l: [number, number], r: [number, number]) =>
  // Screen slope with y up: + means the right end is higher.
  (Math.atan2(-(r[1] - l[1]), r[0] - l[0]) * 180) / Math.PI;

describe('attitude indicator: bank and pitch → horizon', () => {
  it('right bank tilts the horizon left (left end lower), by exactly the bank angle', () => {
    for (const bank of [10, 20, 30, 45, 60]) {
      const { left, right } = horizonEnds(bank, 0);
      expect(left[1]).toBeGreaterThan(right[1]); // SVG y down: larger = lower
      expect(slopeDeg(left, right)).toBeCloseTo(bank, 6);
    }
  });

  it('left bank tilts the horizon right (right end lower)', () => {
    for (const bank of [-10, -30, -45]) {
      const { left, right } = horizonEnds(bank, 0);
      expect(right[1]).toBeGreaterThan(left[1]);
      expect(slopeDeg(left, right)).toBeCloseTo(bank, 6);
    }
  });

  it('nose up drops the horizon below the miniature aircraft, nose down raises it', () => {
    for (const pitch of [2, 5, 10, 15]) {
      const up = horizonEnds(0, pitch);
      const down = horizonEnds(0, -pitch);
      expect(up.left[1]).toBeCloseTo(AI.cy + pitch * AI.pxPerDeg, 6);
      expect(down.left[1]).toBeCloseTo(AI.cy - pitch * AI.pxPerDeg, 6);
    }
  });

  it('pitch moves the horizon along the card vertical, so the bank angle is kept', () => {
    const bank = 30;
    const pitch = 10;
    const { left, right } = horizonEnds(bank, pitch);
    expect(slopeDeg(left, right)).toBeCloseTo(bank, 6);
    // Horizon midpoint sits pitch·k from the centre, on the ground side of the aircraft.
    const mid: [number, number] = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
    expect(Math.hypot(mid[0] - AI.cx, mid[1] - AI.cy)).toBeCloseTo(pitch * AI.pxPerDeg, 6);
    expect(mid[1]).toBeGreaterThan(AI.cy);
    // The sky stays on the "up" side of the horizon: the card point above the line is above it on screen too.
    const sky = cardToScreen(AI.cx, AI.cy - 30, bank, pitch);
    const ground = cardToScreen(AI.cx, AI.cy + 30, bank, pitch);
    expect(sky[1]).toBeLessThan(ground[1]);
  });

  it('transform is (−bank, pitch·k)', () => {
    expect(horizonTransform(25, -4)).toEqual({ rollDeg: -25, pitchPx: -4 * AI.pxPerDeg });
  });

  it('sky pointer swings opposite the bank: right bank → pointer left of the zero mark', () => {
    const [xr] = skyPointer(30);
    const [xl] = skyPointer(-30);
    expect(xr).toBeLessThan(AI.cx);
    expect(xl).toBeGreaterThan(AI.cx);
    const [x0, y0] = skyPointer(0);
    expect(x0).toBeCloseTo(AI.cx, 6);
    expect(y0).toBeLessThan(AI.cy);
  });
});

describe('heading indicator, VSI, altimeter', () => {
  it('the heading under the lubber line is the heading', () => {
    for (const h of [0, 45, 90, 135, 200, 315]) {
      expect(headingMarkScreenAngle(h, h)).toBeCloseTo(0, 6);
      // East is a quarter-turn clockwise of the heading mark.
      expect(headingMarkScreenAngle(h + 90, h)).toBeCloseTo(90, 6);
    }
    expect(headingMarkScreenAngle(90, 0)).toBe(90); // E on the right when heading north
  });

  it('compass point names', () => {
    expect(compassPoint(90)).toBe('E');
    expect(compassPoint(100)).toBe('E');
    expect(compassPoint(310)).toBe('NW');
    expect(compassPoint(359)).toBe('N');
  });

  it('VSI: zero at 9 o’clock, climb swings up, descent swings down', () => {
    expect(vsiNeedleAngle(0)).toBe(180);
    const climb = vsiNeedleAngle(1000);
    const desc = vsiNeedleAngle(-1000);
    // SVG angle: sin < 0 means the needle tip is above the centre.
    expect(Math.sin((climb * Math.PI) / 180)).toBeLessThan(0);
    expect(Math.sin((desc * Math.PI) / 180)).toBeGreaterThan(0);
    expect(vsiNeedleAngle(5000)).toBe(vsiNeedleAngle(2000));
  });

  it('altimeter needles', () => {
    const n = altimeterNeedles(5500);
    expect(n.hundreds).toBeCloseTo(180, 6);
    expect(n.thousands).toBeCloseTo(198, 6);
  });

  it('climb/descent reading cross-checks AI pitch with the VSI', () => {
    expect(pitchCatOf(3, 400)).toBe('up');
    expect(pitchCatOf(0, 0)).toBe('level');
    expect(pitchCatOf(-4)).toBe('down');
    expect(() => pitchCatOf(3, -400)).toThrow();
  });
});

describe('picture pose: 3D attitude and the north-looking camera', () => {
  it('derives back the bank, pitch and heading it was built with', () => {
    for (const bank of [-45, -20, -10, 0, 10, 30, 45])
      for (const pitch of [-25, -12, 0, 12, 25])
        for (let heading = 0; heading < 360; heading += 15) {
          const a = deriveAttitude(bodyAxes(bank, pitch, heading));
          expect(a.bank).toBeCloseTo(bank, 6);
          expect(a.pitch).toBeCloseTo(pitch, 6);
          expect(Math.abs(((a.heading - heading + 540) % 360) - 180)).toBeLessThan(1e-6);
        }
  });

  it('heading east points right, west points left, north-east flies away and right', () => {
    const nose = (h: number) => project(toWorld(bodyAxes(0, 0, h), KEYPOINTS.nose));
    expect(nose(90)[0]).toBeGreaterThan(4);
    expect(nose(270)[0]).toBeLessThan(-4);
    expect(nose(45)[0]).toBeGreaterThan(0);
    expect(nose(45)[2]).toBeGreaterThan(0); // deeper = away from the viewer
    expect(nose(135)[2]).toBeLessThan(0); // south-east comes toward the viewer
  });

  it('right bank drops the right wingtip on screen; nose up raises the nose', () => {
    for (const h of [45, 90, 135, 225, 270, 315]) {
      const k = projectKeypoints(30, 0, h);
      expect(k.tipR[1]).toBeLessThan(k.tipL[1]);
      const kl = projectKeypoints(-30, 0, h);
      expect(kl.tipL[1]).toBeLessThan(kl.tipR[1]);
      expect(projectKeypoints(0, 20, h).nose[1]).toBeGreaterThan(projectKeypoints(0, -20, h).nose[1] + 1);
    }
  });
});
