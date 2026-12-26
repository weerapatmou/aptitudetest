/**
 * Regenerates brand/svg/*.svg and public/favicon.svg from the React brand art
 * in src/shared/brand, so the app and the brand kit never drift apart.
 *
 *   npx vite-node brand/scripts/export-svg.tsx
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { MASCOT_POSES, MascotArt, OwlHeadArt } from '../../src/shared/brand/MascotArt';
import { BRAND as C } from '../../src/shared/brand/palette';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const out = resolve(root, 'brand/svg');
mkdirSync(out, { recursive: true });

const write = (path: string, svg: string) => {
  writeFileSync(path, `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`);
  console.log('wrote', path.replace(root, '.'));
};

// Inner markup of an <svg> element (drop the outer tag).
const inner = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

for (const pose of MASCOT_POSES) {
  const svg = renderToStaticMarkup(<MascotArt pose={pose} size={400} title={`Captain Hoot — ${pose}`} />);
  write(resolve(out, `mascot-${pose}.svg`), svg);
}

const head = inner(renderToStaticMarkup(<OwlHeadArt size={100} />));
write(resolve(out, 'owl-head.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">${head}</svg>`);

// App icon / favicon: owl head on a flat Horizon Blue tile (no gradients —
// the brand uses flat surfaces; Captain Hoot carries the colour).
const badge = (rx: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="512" height="512">` +
  `<rect width="120" height="120" rx="${rx}" fill="${C.horizon}"/>` +
  `<g transform="translate(10 12)">${head}</g></svg>`;
write(resolve(out, 'app-icon.svg'), badge(28));
write(resolve(out, 'favicon.svg'), badge(30));
write(resolve(root, 'public/favicon.svg'), badge(30));

// Wordmark + lockup. Text uses Fredoka; outline it in a design tool before print.
const word = (fill: string, x: number, y: number, size: number) =>
  `<text x="${x}" y="${y}" font-family="Fredoka, Mitr, sans-serif" font-weight="600" font-size="${size}" letter-spacing="-0.5">` +
  `<tspan fill="${fill}">Sky</tspan><tspan fill="${C.horizon}">Cadet</tspan></text>`;
write(
  resolve(out, 'wordmark.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80" width="600" height="160">${word(C.ink, 6, 58, 56)}</svg>`,
);
write(
  resolve(out, 'lockup.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 120" width="1080" height="240">` +
    `<g transform="translate(4 6) scale(0.9)">${inner(badge(28))}</g>` +
    word(C.ink, 128, 70, 60) +
    `<text x="131" y="102" font-family="Mitr, Fredoka, sans-serif" font-size="20" fill="#4A5878">ฝึกสมองแบบนักบิน · Pilot aptitude practice</text>` +
    `</svg>`,
);
write(
  resolve(out, 'lockup-reverse.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 120" width="1080" height="240">` +
    `<rect width="540" height="120" rx="20" fill="${C.ink}"/>` +
    `<g transform="translate(4 6) scale(0.9)">${inner(badge(28))}</g>` +
    `<text x="128" y="70" font-family="Fredoka, Mitr, sans-serif" font-weight="600" font-size="60" letter-spacing="-0.5"><tspan fill="#FFFFFF">Sky</tspan><tspan fill="${C.sky}">Cadet</tspan></text>` +
    `<text x="131" y="102" font-family="Mitr, Fredoka, sans-serif" font-size="20" fill="#B9C6E4">ฝึกสมองแบบนักบิน · Pilot aptitude practice</text>` +
    `</svg>`,
);
