/**
 * Picture Grammar lesson data. Shapes follow the original site's schema
 * (English-Grammar/_data/SCHEMA.md). In English text `[x]` marks the key form
 * and `**x**` is bold. In EN mode the `th` fields hold plain-English paraphrases.
 */
export type Lang = 'th' | 'en';
export type Tone = 'pen' | 'ink' | 'muted' | 'text';

export type TimelineItem =
  | { k: 'point'; t: number; label?: string; note?: string; row?: number; at?: number; tone?: Tone }
  | { k: 'span' | 'state' | 'arrow'; from: number; to: number; label?: string; note?: string; row?: number; at?: number; tone?: Tone }
  | { k: 'repeat'; from: number; to: number; n?: number; label?: string; note?: string; row?: number; at?: number; tone?: Tone }
  | { k: 'ref'; t: number; label?: string; at?: number; tone?: Tone; row?: number; note?: string };

export type TimelineDiagram = {
  type: 'timeline';
  axis?: { left?: string; right?: string; now?: string };
  noNow?: boolean;
  items: TimelineItem[];
};
export type ScaleDiagram = {
  type: 'scale';
  left?: string;
  right?: string;
  title?: string;
  items: { v: number; label: string; note?: string; at?: number; tone?: Tone }[];
};
export type MorphDiagram = { type: 'morph'; rows: { s: string; note?: string }[] };
export type SetsDiagram = {
  type: 'sets';
  groups: { label?: string; n?: number; pick?: number[]; ghost?: number[]; ring?: boolean; fluid?: boolean; note?: string; at?: number }[];
};
export type CardsDiagram = { type: 'cards'; items: { h?: string; p?: string; at?: number }[] };
export type Diagram = TimelineDiagram | ScaleDiagram | MorphDiagram | SetsDiagram | CardsDiagram;

export type ChooseQ = { type: 'choose'; q: string; options: string[]; answer: number; why?: string };
export type FeelQ = { type: 'feel'; en: string; q?: string; options: string[]; answer: number; why?: string };
export type BuildQ = { type: 'build'; q: string; words: string[]; answer: string; also?: string[]; why?: string };
export type Question = ChooseQ | FeelQ | BuildQ;

export type SceneLine = { who: string; en: string; th?: string };

export type Lesson = {
  id: string;
  title: string;
  th?: string;
  core?: string;
  /** "check" = the Native Check that closes a stage (practice only). */
  kind?: 'check';
  scene?: { where?: string; lines: SceneLine[] };
  picture?: { diagram: Diagram | Diagram[]; steps: string[] };
  contrast?: { a: string; af: string; b: string; bf: string; tip?: string }[];
  notice?: { examples?: { en: string; th?: string }[]; form?: { label: string; pattern: string }[]; tip?: string };
  traps?: { wrong: string; right: string; why?: string }[];
  practice?: Question[];
};

export type CatalogStage = {
  stage: number;
  slug: string;
  title: string;
  titleTh: string;
  intro: string;
  introEn: string;
  lessons: { id: string; title: string }[];
};

export const MOODS = ['neutral', 'happy', 'laugh', 'surprised', 'curious', 'thinking', 'sorry', 'annoyed', 'worried', 'excited'] as const;
export type Mood = (typeof MOODS)[number];
export const PLACES = ['office', 'meeting', 'cafe', 'kitchen', 'living', 'phone', 'street', 'restaurant', 'car', 'travel', 'shop', 'party'] as const;
export type Place = (typeof PLACES)[number];
export const DESIGN_IDS = ['f1', 'f2', 'f3', 'f4', 'f5', 'm1', 'm2', 'm3', 'm4', 'm5', 'om', 'od'] as const;
export type DesignId = (typeof DESIGN_IDS)[number];

export type Staging = { place: Place; cast: Record<string, DesignId>; moods: Mood[] };

/**
 * Real-life Phrases. In `en`, `[x]` marks the chunk to learn. `th` is the
 * natural Thai meaning; `use`/`useEn` say when to use it. `avoid` is the
 * Thai-literal version a native speaker wouldn't say. `hear` marks a line you
 * mostly hear (then `back` is your answer); otherwise `back` is a typical reply.
 */
export type Chunk = { en: string; th: string; use?: string; useEn?: string; alt?: string[]; avoid?: string; hear?: boolean; back?: string };
export type Situation = {
  id: string;
  title: string;
  th: string;
  place: Place;
  cast: Record<string, DesignId>;
  moods?: Mood[];
  scene: SceneLine[];
  chunks: Chunk[];
};
export type PhraseGroup = { id: string; title: string; th: string; situations: Situation[] };

/**
 * Picture Vocab card. `en` is the example sentence with the word marked `[x]`;
 * `def` a plain-English meaning, `th` the Thai hint (hidden until asked),
 * `col` common word partners, `you` a "your turn" prompt. `jp` are the search
 * words for いらすとや; `img` is set once a picture is chosen (`by` says where it came
 * from), `emoji` stands in until then.
 */
export type VocabCard = {
  id: string;
  word: string;
  pos: string;
  en: string;
  def: string;
  th: string;
  col: string[];
  you: string;
  emoji: string;
  /** The drawing, as a scene line (see parseScene in vocab/art.tsx). */
  art?: string;
  /** The pack's background, added when the pack loads. */
  bg?: string;
  /** Picture search words for scripts/vocab-images.mjs. */
  jp?: string;
  img?: string;
  by?: 'irasutoya' | 'ai';
  src?: string;
};
export type VocabPack = { id: string; title: string; th: string; emoji: string; bg: string; section?: string; cards: VocabCard[] };
export type CatalogPack = { id: string; title: string; th: string; emoji: string; bg: string; n: number; cover: string };
export type Catalog = { sections: { id: string; title: string; th: string; packs: CatalogPack[] }[]; where: Record<string, string> };
