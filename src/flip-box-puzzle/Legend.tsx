import type { Command } from './types';
import { COMMAND_LABEL, COMMANDS } from './types';
import { CubeFigure } from './CubeFigure';
import { applyCommand, FACE_CENTER, resolvePlacement } from './generate/cube';
import { COMMAND_HINT, DEMO_START } from './legendData';
import { FACE_FILL } from './palette';
import { CUBE_FACES, polygonPath, projVec, VIEWBOX } from './generate/iso';

/** Visual reference for the six commands: a before→after mini cube for each. */
export function Legend({ className }: { className?: string }) {
  return (
    <div className={className}>
      <FaceKey />
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-3">
        {COMMANDS.map((cmd) => (
          <CommandDemo key={cmd} command={cmd} />
        ))}
      </div>
    </div>
  );
}

/** Names the three visible faces the way the commands use them. */
function FaceKey() {
  const label = (face: 'top' | 'left' | 'right', text: string) => {
    const c = projVec(FACE_CENTER[face]);
    return (
      <text x={c.x} y={c.y + 2.5} textAnchor="middle" fontSize={8} fill="var(--text, #0b1b3f)" fontFamily="ui-monospace, monospace">
        {text}
      </text>
    );
  };
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-bg/30 p-2">
      <svg viewBox={VIEWBOX} className="h-20 w-20 shrink-0" role="img" aria-label="Face names: top, front (lower left), right side (lower right)">
        {(['left', 'right', 'top'] as const).map((f) => (
          <path key={f} d={polygonPath(CUBE_FACES[f])} fill={FACE_FILL[f]} stroke="var(--text, #0b1b3f)" strokeWidth={1.2} strokeLinejoin="round" />
        ))}
        {label('top', 'top')}
        {label('left', 'front')}
        {label('right', 'right')}
      </svg>
      <p className="text-[11px] leading-snug text-text-dim">
        The lower-left face is the cube&apos;s <span className="text-text">front</span>, the lower-right face its{' '}
        <span className="text-text">right side</span>. The back, left side and bottom are hidden. Orange arrows show
        which way each command moves the cube.
      </p>
    </div>
  );
}

function CommandDemo({ command }: { command: Command }) {
  const start = DEMO_START[command];
  const before = resolvePlacement(start);
  const after = resolvePlacement(applyCommand(start, command));
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-border bg-bg/30 p-2">
      <div className="flex items-center gap-1">
        <CubeFigure
          placement={before}
          className="h-16 w-16"
          markColor="var(--text-dim, #4a5878)"
          arrow={command}
          ariaLabel={`before ${COMMAND_LABEL[command]}`}
        />
        <span className="text-text-dim text-sm">→</span>
        <CubeFigure placement={after} className="h-16 w-16" ariaLabel={`after ${COMMAND_LABEL[command]}`} />
      </div>
      <div className="font-mono text-[11px] first-letter:uppercase text-text">{COMMAND_LABEL[command]}</div>
      <div className="text-center text-[10.5px] leading-tight text-text-dim">{COMMAND_HINT[command]}</div>
    </div>
  );
}
