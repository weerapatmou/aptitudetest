// Words for the review: what the panel says and why a picture fails.
import type { Dim, PanelState, Picture, PitchCat } from '../types';
import { compassPoint, fmtHeading, POINT_TH } from './instruments';
import { readPanel, readPicture } from './index';

export const bankTh = (bank: number) =>
  bank === 0 ? 'ปีกระดับ' : `เอียง${bank > 0 ? 'ขวา' : 'ซ้าย'} ${Math.abs(Math.round(bank))}°`;
export const bankEn = (bank: number) => (bank === 0 ? 'wings level' : `${bank > 0 ? 'right' : 'left'} bank`);

export const PITCH_TH: Record<PitchCat, string> = { up: 'เชิดหัวขึ้น', level: 'หัวระดับ', down: 'กดหัวลง' };
export const PITCH_EN: Record<PitchCat, string> = { up: 'nose up', level: 'nose level', down: 'nose down' };
export const CLIMB_TH: Record<PitchCat, string> = { up: 'ไต่', level: 'บินระดับ', down: 'ร่อนลง' };

export const headingTh = (h: number) => {
  const p = compassPoint(h);
  return `${POINT_TH[p]} (${p})`;
};

export const fmtFpm = (v: number) => (v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString('en-US')}`);

/** One line per instrument, shown under the gauges after the answer is revealed. */
export function panelReadings(panel: PanelState, showVsi: boolean) {
  const want = readPanel(panel, showVsi);
  const pitchWord =
    panel.pitch === 0 ? 'หัวระดับ 0°' : `${panel.pitch > 0 ? 'เชิดหัว' : 'กดหัว'} ${Math.abs(panel.pitch)}°`;
  return {
    ai: `${bankTh(panel.bank)} · ${pitchWord}`,
    hi: `HDG ${fmtHeading(panel.heading)} → ${headingTh(panel.heading)}`,
    alt: `${panel.altitude.toLocaleString('en-US')} ft`,
    vsi: `${fmtFpm(panel.vsi)} ft/min → ${CLIMB_TH[want.pitchCat]}`,
  };
}

/** A picture in words. */
export function describePicture(p: Picture): string {
  const r = readPicture(p);
  return `${bankTh(r.bank)} · ${PITCH_TH[r.pitchCat]} · หันไป${headingTh(r.heading)}`;
}

/** Why a picture fails, one reason per mismatched feature. */
export function reasons(p: Picture, diffs: Dim[], panel: PanelState, showVsi: boolean): string[] {
  const r = readPicture(p);
  const want = readPanel(panel, showVsi);
  const out: string[] = [];
  for (const d of diffs) {
    if (d === 'bank')
      out.push(
        `ภาพ${bankTh(r.bank)} แต่ขอบฟ้าเทียมแสดง${bankTh(want.bank)} (${bankEn(r.bank)}, the instrument shows ${bankEn(want.bank)})`,
      );
    if (d === 'pitch') {
      const src = showVsi ? `VSI ${fmtFpm(panel.vsi)} ft/min = ${CLIMB_TH[want.pitchCat]}` : `ขอบฟ้าเทียมแสดง${PITCH_TH[want.pitchCat]}`;
      out.push(`ภาพ${PITCH_TH[r.pitchCat]} แต่${src} (${PITCH_EN[r.pitchCat]}, the instruments show ${PITCH_EN[want.pitchCat]})`);
    }
    if (d === 'heading')
      out.push(
        `ภาพหันไป${headingTh(r.heading)} แต่เข็มทิศชี้ ${fmtHeading(want.heading)} (${compassPoint(r.heading)} vs heading ${fmtHeading(want.heading)})`,
      );
  }
  return out;
}

export const DIM_TH: Record<Dim, string> = { bank: 'การเอียง', pitch: 'หัวเชิด/กด', heading: 'ทิศ' };
