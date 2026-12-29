/* Scene backdrops from the original Picture Grammar stage (viewBox 0 0 640 320, floor at 268),
   recoloured from warm paper to the site palette. Generated from English-Grammar/site/assets/stage.js;
   the markup is a fixed constant from this file, never from lesson data. */
import type { Place } from "./types";

const L = 'stroke="var(--color-border-strong)" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const F = (c: string) => `fill="${c}" stroke="var(--color-border-strong)" stroke-width="1.5"`;
const wall = '<rect x="0" y="0" width="640" height="268" fill="#ffffff"/><rect x="0" y="268" width="640" height="52" fill="var(--color-bg-card-hover)"/><path d="M0 268 H640" ' + L + "/>";
const window_ = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" ${F("#eef4fb")}/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" ${L}/>`;
const plant = (x: number) => `<path d="M${x - 14} 268 L${x - 10} 238 H${x + 10} L${x + 14} 268 Z" ${F("#e3e9f2")}/><path d="M${x} 238 C${x - 18} 220 ${x - 22} 200 ${x - 6} 196 M${x} 238 C${x + 4} 214 ${x + 18} 204 ${x + 22} 194 M${x} 238 C${x - 2} 216 ${x} 200 ${x + 2} 188" stroke="#8fa58a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const lamp = (x: number, y: number) => `<path d="M${x} 0 V${y}" ${L}/><path d="M${x - 16} ${y + 16} Q${x} ${y - 6} ${x + 16} ${y + 16} Z" ${F("#f6ecd2")}/>`;
const BD = {
  office: wall + window_(40, 50, 120, 110) + '<path d="M40 70 H160 M40 90 H160 M40 110 H160 M40 130 H160" stroke="var(--color-border)" stroke-width="1"/>' +
    `<rect x="250" y="190" width="150" height="10" rx="2" ${F("#e3ebf6")}/><path d="M262 200 V268 M388 200 V268" ${L}/><rect x="290" y="146" width="70" height="44" rx="4" ${F("#d5deea")}/><path d="M325 190 V182" ${L}/>` + plant(560) +
    `<rect x="470" y="60" width="70" height="50" rx="3" ${F("#ffffff")}/><path d="M480 76 H530 M480 88 H520 M480 100 H526" stroke="var(--color-border)" stroke-width="1.2"/>`,
  meeting: wall + `<rect x="200" y="40" width="240" height="130" rx="4" ${F("#ffffff")}/><path d="M222 70 C250 60 270 90 300 70 S350 60 380 80 M222 110 H330 M222 130 H300" stroke="#9fb3c8" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="240" y="170" width="160" height="6" ${F("#e3ebf6")}/>` +
    `<path d="M120 268 L170 226 H470 L520 268" ${F("#e3ebf6")}/><circle cx="560" cy="80" r="22" ${F("#ffffff")}/><path d="M560 66 V80 L570 86" ${L}/>`,
  cafe: wall + lamp(170, 60) + lamp(320, 50) + lamp(470, 60) + `<rect x="420" y="96" width="150" height="80" rx="4" ${F("#3d4a63")}/><path d="M436 116 H520 M436 134 H500 M436 152 H540" stroke="#e8eef7" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>` +
    `<rect x="60" y="196" width="520" height="14" rx="3" ${F("#dbe5f3")}/><path d="M60 210 V268 M580 210 V268" ${L}/><path d="M110 196 V178 H130 V196 M140 196 V184 H156 V196" ${F("#ffffff")}/>`,
  kitchen: wall + `<rect x="30" y="40" width="240" height="70" rx="3" ${F("#e8eef7")}/><path d="M110 40 V110 M190 40 V110" ${L}/>` + window_(380, 50, 120, 100) +
    `<rect x="30" y="190" width="580" height="78" ${F("#e8eef7")}/><path d="M30 190 H610" ${L}/><rect x="90" y="166" width="54" height="24" rx="4" ${F("#9a9a9a")}/><path d="M86 166 H148" ${L}/><path d="M560 190 V150 Q560 140 570 140" ${L}/>`,
  living: wall + window_(440, 50, 130, 120) + `<rect x="90" y="60" width="90" height="64" rx="3" ${F("#ffffff")}/><path d="M100 110 L125 84 L145 100 L160 88 L170 110" ${L}/>` +
    `<path d="M150 268 V214 Q150 196 170 196 H470 Q490 196 490 214 V268" ${F("#c3cfdf")}/><path d="M170 228 H470" ${L}/>` + `<path d="M60 268 V160 M44 160 H76 L68 136 H52 Z" ${L}/>`,
  street: '<rect x="0" y="0" width="640" height="268" fill="#eef4fb"/><rect x="0" y="268" width="640" height="52" fill="var(--color-bg-card-hover)"/><path d="M0 268 H640" ' + L + "/>" +
    `<rect x="30" y="90" width="110" height="178" ${F("#e2e9f3")}/><rect x="150" y="50" width="90" height="218" ${F("#d8e1ee")}/><rect x="450" y="70" width="120" height="198" ${F("#e2e9f3")}/>` +
    '<path d="M50 110 h20 v16 h-20z M90 110 h20 v16 h-20z M50 146 h20 v16 h-20z M90 146 h20 v16 h-20z M168 74 h18 v14 h-18z M204 74 h18 v14 h-18z M168 110 h18 v14 h-18z M204 110 h18 v14 h-18z M472 96 h24 v18 h-24z M520 96 h24 v18 h-24z M472 136 h24 v18 h-24z M520 136 h24 v18 h-24z" fill="#ffffff" stroke="var(--color-border-strong)" stroke-width="1.2"/>' +
    `<path d="M600 268 V120 Q600 108 588 108" ${L}/><circle cx="584" cy="112" r="6" ${F("#f6ecd2")}/><path d="M400 268 V210" stroke="#8a6f57" stroke-width="3"/><circle cx="400" cy="190" r="30" fill="#c5d3bd" stroke="var(--color-border-strong)" stroke-width="1.5"/>`,
  restaurant: wall + lamp(220, 70) + lamp(420, 70) + `<rect x="60" y="60" width="70" height="90" rx="3" ${F("#ffffff")}/><circle cx="95" cy="105" r="22" fill="#e8c9a8" stroke="var(--color-border-strong)" stroke-width="1.5"/>` +
    `<ellipse cx="320" cy="214" rx="230" ry="16" ${F("#f1f5fb")}/><path d="M150 228 V268 M490 228 V268" ${L}/><ellipse cx="260" cy="208" rx="26" ry="6" ${F("#fff")}/><ellipse cx="380" cy="208" rx="26" ry="6" ${F("#fff")}/>`,
  car: '<rect x="0" y="0" width="640" height="320" fill="#e7edf5"/>' + `<path d="M40 40 Q320 0 600 40 L560 170 Q320 150 80 170 Z" ${F("#e6eef8")}/><path d="M120 120 C200 110 260 126 320 112" stroke="#c5d3bd" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.7"/>` +
    `<path d="M0 200 Q320 160 640 200 V320 H0 Z" ${F("#cdd7e5")}/><circle cx="170" cy="230" r="34" fill="none" stroke="var(--color-text-dim)" stroke-width="4"/><path d="M140 230 H200 M170 230 V262" stroke="var(--color-text-dim)" stroke-width="3"/>`,
  travel: wall + `<rect x="30" y="40" width="300" height="150" rx="6" ${F("#e6eef8")}/><path d="M80 130 L210 100 L250 84 Q262 80 260 92 L236 110 L280 140 L268 146 L216 124 L170 140 L176 160 L166 164 L150 142 L92 140 Z" ${F("#ffffff")}/>` +
    `<rect x="400" y="50" width="190" height="96" rx="3" ${F("#34405a")}/><path d="M416 72 H500 M416 92 H560 M416 112 H530 M416 130 H480" stroke="#f0c674" stroke-width="2" stroke-linecap="round" opacity="0.85"/><rect x="520" y="214" width="44" height="54" rx="6" ${F("#9fb3c8")}/><path d="M532 214 V200 H552 V214" ${L}/>`,
  shop: wall + `<path d="M30 70 H250 M30 140 H250 M30 210 H250 M30 50 V268 M250 50 V268" ${L}/>` +
    '<path d="M44 46 h26 v24 h-26z M78 52 h22 v18 h-22z M110 44 h30 v26 h-30z M150 50 h24 v20 h-24z M186 46 h28 v24 h-28z M44 116 h22 v24 h-22z M74 112 h30 v28 h-30z M114 118 h24 v22 h-24z M150 112 h26 v28 h-26z M188 118 h30 v22 h-30z M44 184 h28 v26 h-28z M82 188 h24 v22 h-24z M116 182 h30 v28 h-30z M156 188 h24 v22 h-24z M190 184 h28 v26 h-28z" fill="#eaf0f8" stroke="var(--color-border-strong)" stroke-width="1.2"/>' +
    `<rect x="420" y="190" width="180" height="78" ${F("#e3ebf6")}/><path d="M440 60 H580 V100 H440 Z" ${F("#ffffff")}/><path d="M460 80 H560" stroke="var(--color-accent)" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`,
  party: wall + '<path d="M0 30 Q160 80 320 40 T640 34" ' + L + "/>" +
    [40, 90, 140, 190, 240, 290, 350, 400, 450, 500, 550, 600].map((x, i) => { const y = 30 + Math.sin(i / 1.9) * 18 + 14; return `<path d="M${x - 12} ${y - 8} L${x + 12} ${y - 8} L${x} ${y + 12} Z" fill="${["#e8c9a8", "#c5d3bd", "#c4cfe0", "#e9c4c4"][i % 4]}" stroke="var(--color-border-strong)" stroke-width="1.2"/>`; }).join("") +
    `<ellipse cx="560" cy="120" rx="22" ry="28" ${F("#e9c4c4")}/><path d="M560 148 Q556 180 564 210" ${L}/><ellipse cx="80" cy="130" rx="20" ry="26" ${F("#c4cfe0")}/><path d="M80 156 Q84 186 76 214" ${L}/>` +
    `<rect x="250" y="210" width="140" height="58" ${F("#f1f5fb")}/><path d="M290 210 V190 H350 V210" ${F("#ffffff")}/><path d="M320 190 V178" stroke="var(--color-accent)" stroke-width="2"/>`,
};

export const BACKDROPS = BD as Record<Exclude<Place, "phone">, string>;
