import { BRAND as C } from './palette';

/**
 * Captain Hoot (กัปตันฮูก) — the SkyCadet pilot-owl mascot.
 * Style: light Japanese-kawaii (mochi-round chibi body, big glossy eyes,
 * hatched blush) without overt Japanese motifs.
 *
 * Pure SVG with no hooks, ids or animation libraries, so the same component
 * renders in the app (wrapped by <Mascot>) and is exported to brand/svg/ by
 * brand/scripts/export-svg.tsx. Animation hooks are CSS class names only
 * (`mascot-wing-wave`), styled in src/shared/brand/brand.css.
 */
export type MascotPose = 'hello' | 'think' | 'cheer' | 'oops';

export const MASCOT_POSES: readonly MascotPose[] = ['hello', 'think', 'cheer', 'oops'];

const LINE = { stroke: C.owlLine, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const OUTLINE = { ...LINE, strokeWidth: 4.5 } as const;
const THIN = { ...LINE, strokeWidth: 3 } as const;

// Mochi-round body with soft ear tufts.
const BODY =
  'M 100 60 C 128 60, 146 66, 156 78 Q 164 58 170 46 Q 174 70 166 88 ' +
  'C 182 116, 184 160, 168 184 C 154 204, 128 210, 100 210 C 72 210, 46 204, 32 184 ' +
  'C 16 160, 18 116, 34 88 Q 26 70 30 46 Q 36 58 44 78 C 54 66, 72 60, 100 60 Z';

// Stubby wings — resting (over the body) and raised (behind it).
const WING_REST_L = 'M 30 138 Q 10 160 22 186 Q 40 178 42 154 Z';
const WING_WAVE_R = 'M 166 130 Q 194 116 196 86 Q 174 92 158 116 Z';
const WING_UP_L = 'M 34 130 Q 6 112 4 82 Q 26 94 42 118 Z';
const WING_UP_R = 'M 166 130 Q 194 112 196 82 Q 174 94 158 118 Z';
const WING_CHIN_R = 'M 172 146 C 164 172, 126 168, 110 150 C 128 152, 146 144, 160 130 Z';
const WING_SCRATCH_R = 'M 170 140 Q 196 108 176 74 Q 164 102 158 128 Z';

const EYE_X = [76, 124] as const;

/** Big glossy anime eye: dark iris, lighter lower glow, two highlights. */
function GlossyEye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={15} ry={19} fill={C.owlLine} />
      <ellipse cx={cx} cy={cy + 8} rx={10.5} ry={8.5} fill={C.iris} />
      <circle cx={cx + 5} cy={cy - 8} r={6.2} fill="#FFFFFF" />
      <circle cx={cx - 6} cy={cy + 10} r={2.8} fill="#FFFFFF" />
    </g>
  );
}

function Eyes({ pose }: { pose: MascotPose }) {
  if (pose === 'cheer') {
    // Happy closed "^ ^" eyes
    return (
      <g fill="none" {...LINE} strokeWidth={6}>
        <path d="M 62 126 Q 76 106 90 126" />
        <path d="M 110 126 Q 124 106 138 126" />
      </g>
    );
  }
  if (pose === 'oops') {
    // Squeezed "> <" eyes
    return (
      <g fill="none" {...LINE} strokeWidth={6}>
        <path d="M 64 108 L 88 120 L 64 132" />
        <path d="M 136 108 L 112 120 L 136 132" />
      </g>
    );
  }
  const [dx, dy] = pose === 'think' ? [-3, -4] : [0, 0];
  return (
    <g>
      {EYE_X.map((x) => (
        <GlossyEye key={x} cx={x + dx} cy={120 + dy} />
      ))}
    </g>
  );
}

function Blush() {
  return (
    <g>
      {[50, 150].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={142} rx={11} ry={6.5} fill={C.blush} opacity={0.75} />
          <g stroke={C.blushLine} strokeWidth={2} strokeLinecap="round">
            <path d={`M ${x - 6} ${145} L ${x - 3} ${139}`} />
            <path d={`M ${x - 1} ${145} L ${x + 2} ${139}`} />
            <path d={`M ${x + 4} ${145} L ${x + 7} ${139}`} />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Pilot cap with aviator goggles worn over the crown. */
function Cap() {
  return (
    <g transform="rotate(-6 100 64)">
      <path d="M 70 72 C 66 48, 82 34, 100 34 C 118 34, 134 48, 130 72 Z" fill="#FFFFFF" {...OUTLINE} />
      <rect x={66} y={64} width={68} height={11} rx={5.5} fill={C.owlLine} />
      <path d="M 72 52 Q 100 44 128 52" fill="none" stroke={C.owlLine} strokeWidth={4} strokeLinecap="round" />
      {[89, 111].map((x) => (
        <g key={x}>
          <circle cx={x} cy={50} r={9} fill={C.beacon} {...THIN} strokeWidth={2.5} />
          <circle cx={x} cy={50} r={5.2} fill={C.lens} />
          <circle cx={x - 2} cy={48} r={1.6} fill="#FFFFFF" />
        </g>
      ))}
    </g>
  );
}

function Scarf() {
  return (
    <g {...THIN} strokeWidth={3.5}>
      <path d="M 138 164 Q 160 176 178 166 Q 172 182 186 194 Q 160 198 140 178 Z" fill={C.sunset} />
      <path d="M 152 176 Q 164 182 174 178" fill="none" stroke={C.sunsetDeep} strokeWidth={2.5} />
      <path d="M 44 154 Q 100 174 156 154 L 158 166 Q 100 188 42 166 Z" fill={C.sunset} />
    </g>
  );
}

/** Belly with feather chevrons and a pilot-wings pin. */
function Belly() {
  return (
    <g>
      <ellipse cx={100} cy={192} rx={36} ry={15} fill={C.owlFace} />
      <g fill="none" stroke={C.owlFeather} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M 80 194 L 85 199 L 90 194" />
        <path d="M 110 194 L 115 199 L 120 194" />
      </g>
      <g fill={C.beacon} {...THIN} strokeWidth={2}>
        <path d="M 96 187 Q 86 181 76 184 Q 84 192 96 191 Z" />
        <path d="M 104 187 Q 114 181 124 184 Q 116 192 104 191 Z" />
        <circle cx={100} cy={189} r={4.5} />
      </g>
    </g>
  );
}

function Sparkle({ x, y, r }: { x: number; y: number; r: number }) {
  const k = r * 0.28;
  return (
    <path
      d={`M ${x} ${y - r} Q ${x + k} ${y - k} ${x + r} ${y} Q ${x + k} ${y + k} ${x} ${y + r} Q ${x - k} ${y + k} ${x - r} ${y} Q ${x - k} ${y - k} ${x} ${y - r} Z`}
    />
  );
}

function Extras({ pose }: { pose: MascotPose }) {
  switch (pose) {
    case 'hello':
      return (
        <g fill={C.beacon} {...THIN} strokeWidth={2}>
          <Sparkle x={24} y={60} r={8} />
        </g>
      );
    case 'think':
      return (
        <g {...THIN} strokeWidth={2.5}>
          <circle cx={40} cy={48} r={3.5} fill="#FFFFFF" />
          <circle cx={30} cy={34} r={5.5} fill="#FFFFFF" />
          <circle cx={18} cy={14} r={12} fill="#FFFFFF" />
          <text x={18} y={19.5} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={15} fill={C.horizon} stroke="none">
            ?
          </text>
        </g>
      );
    case 'cheer':
      return (
        <g fill={C.beacon} {...THIN} strokeWidth={2}>
          <Sparkle x={100} y={16} r={13} />
          <Sparkle x={36} y={40} r={8} />
          <Sparkle x={164} y={40} r={8} />
        </g>
      );
    case 'oops':
      return (
        <path d="M 38 88 Q 30 102 34 108 Q 40 114 46 108 Q 50 102 38 88 Z" fill="#8FD3FF" {...THIN} strokeWidth={2.2} />
      );
    default:
      return null;
  }
}

export function MascotArt({
  pose = 'hello',
  size = 200,
  title,
  className,
}: {
  pose?: MascotPose;
  size?: number;
  /** Accessible label; omit for decorative use (aria-hidden). */
  title?: string;
  className?: string;
}) {
  const wing = (d: string, cls?: string) => (
    <path className={cls} d={d} fill={C.owlWing} {...OUTLINE} strokeWidth={4} />
  );
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 220"
      width={size}
      height={(size * 220) / 200}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {/* Raised wings sit behind the body */}
      {pose === 'cheer' && wing(WING_UP_L)}
      {pose === 'cheer' && wing(WING_UP_R)}
      {pose === 'hello' && wing(WING_WAVE_R, 'mascot-wing-wave')}

      {/* Feet */}
      <g fill={C.beaconDeep} {...THIN}>
        <ellipse cx={84} cy={209} rx={10} ry={5.5} />
        <ellipse cx={116} cy={209} rx={10} ry={5.5} />
      </g>

      <path d={BODY} fill={C.owlBody} {...OUTLINE} />
      <Belly />

      {/* Face */}
      <circle cx={76} cy={120} r={29} fill={C.owlFace} />
      <circle cx={124} cy={120} r={29} fill={C.owlFace} />
      <Eyes pose={pose} />
      <Blush />
      <path d="M 93 138 Q 100 133 107 138 L 100 148 Z" fill={C.beacon} {...THIN} strokeWidth={2.6} />

      <Scarf />
      <Cap />

      {/* Resting / gesture wings drawn over the body */}
      {pose !== 'cheer' && wing(WING_REST_L)}
      {pose === 'think' && wing(WING_CHIN_R)}
      {pose === 'oops' && wing(WING_SCRATCH_R)}

      <Extras pose={pose} />
    </svg>
  );
}

/**
 * Head-only owl mark for small sizes (logo badge, favicon, app icon).
 * viewBox 0 0 100 100; reads down to ~20px.
 */
export function OwlHeadArt({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <path
        d="M 50 28 C 64 28, 72 31, 78 37 Q 83 24 86 16 Q 89 31 85 44 C 94 58, 95 77, 86 87 C 78 96, 64 97, 50 97 C 36 97, 22 96, 14 87 C 5 77, 6 58, 15 44 Q 11 31 14 16 Q 17 24 22 37 C 28 31, 36 28, 50 28 Z"
        fill={C.owlBody}
        {...OUTLINE}
        strokeWidth={4}
      />
      <g transform="rotate(-6 50 30)">
        <path d="M 33 36 C 31 21, 40 12, 50 12 C 60 12, 69 21, 67 36 Z" fill="#FFFFFF" {...OUTLINE} strokeWidth={3.5} />
        <rect x={31} y={30} width={38} height={8} rx={4} fill={C.owlLine} />
        <circle cx={50} cy={22} r={4} fill={C.beacon} {...THIN} strokeWidth={2} />
      </g>
      <circle cx={36} cy={62} r={16} fill={C.owlFace} />
      <circle cx={64} cy={62} r={16} fill={C.owlFace} />
      {[37, 63].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={63} rx={8.5} ry={10.5} fill={C.owlLine} />
          <ellipse cx={x} cy={67.5} rx={6} ry={4.6} fill={C.iris} />
          <circle cx={x + 3} cy={58.5} r={3.4} fill="#FFFFFF" />
          <circle cx={x - 3.4} cy={68.5} r={1.5} fill="#FFFFFF" />
        </g>
      ))}
      <ellipse cx={22} cy={75} rx={5.5} ry={3.2} fill={C.blush} opacity={0.85} />
      <ellipse cx={78} cy={75} rx={5.5} ry={3.2} fill={C.blush} opacity={0.85} />
      <path d="M 46 73 Q 50 70 54 73 L 50 80 Z" fill={C.beacon} {...THIN} strokeWidth={2} />
    </svg>
  );
}
