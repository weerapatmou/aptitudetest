import type { M3, V3 } from '@/net-folding/geom/vec';

/** Axis and angle of a rotation matrix (to turn a solid smoothly into a pose). */
export function axisAngleOf(m: M3): { axis: V3; angle: number } {
  const tr = m[0][0] + m[1][1] + m[2][2];
  const c = Math.max(-1, Math.min(1, (tr - 1) / 2));
  const angle = Math.acos(c);
  if (angle < 1e-6) return { axis: [0, 0, 1], angle: 0 };
  if (Math.PI - angle < 1e-6) {
    // 180°: the axis from the symmetric part.
    const d = [0, 1, 2].map((i) => Math.sqrt(Math.max(0, (m[i]![i]! + 1) / 2)));
    const k = d.indexOf(Math.max(...d));
    const axis = [0, 0, 0] as V3;
    axis[k] = d[k]!;
    for (let j = 0; j < 3; j++) if (j !== k) axis[j] = m[k]![j]! / (2 * d[k]!);
    return { axis, angle };
  }
  const s = 2 * Math.sin(angle);
  return { axis: [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s], angle };
}
