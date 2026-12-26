/**
 * Cube face tones (L* ≈ 100 / 92 / 80 for top / right side / front) so the
 * faces read apart on small cards; the old fills sat within ~5 L* of each other.
 */
export const FACE_FILL: Record<'top' | 'right' | 'left', string> = {
  top: '#ffffff',
  right: '#dce8f8',
  left: '#b4c8e6',
};
