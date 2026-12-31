# TG Aptitude Practice

A self-contained, browser-based practice app for **pilot aptitude and cognitive tests** — targeting the spatial, perceptual, and numerical reasoning skills assessed in TG-series aviation selection programmes. Progress persists in `localStorage` and, once Firebase is configured, follows a Google account across devices (see *Accounts and sync*).

Inspired by the dark cockpit-instrument aesthetic of flying-geeks.com. Built with React + TypeScript + SVG, Tailwind v4, framer-motion.

---

## Puzzle Modules (12)

### Spatial / 2D

| Module | Description |
|---|---|
| **Rotation** | Identify which of four candidates is the original figure rotated by a non-trivial angle. Distractors are mirror images, element swaps, shifts, or wrong angles. |
| **Matching Parts** | Given a solid reference shape and four two-piece options, pick the option whose pieces reassemble the reference exactly. Includes snap-together animation and full comparison view. |
| **Polygon Assembly** | Identify which multi-piece option silhouettes together into the reference shape. |
| **2D Puzzle** | Square-completion style reasoning — identify the missing piece to complete a pattern. |
| **Jigsaw** | Jigsaw-style shape reconstruction from puzzle pieces. |
| **Finding Rotated Shapes** | Identify which outline in a set is a rotation (not a mirror) of the reference. |
| **Hidden Figures** | Given five labeled shapes (A–E), find which one is embedded (hidden) inside a complex figure. |

### Spatial / 3D

| Module | Description |
|---|---|
| **Block Counting** | Count cubes in a 3D stack viewed from an isometric angle. |
| **Block Touching (Face Contact)** | Count how many faces of a target block are touching other blocks. |
| **Rotated Block** | Identify which of four candidates shows the same 3D block arrangement after a rotation. |
| **Flip Box** | Track a marked face on a cube through a sequence of rotation/flip commands; pick the final orientation. |

### Numerical

| Module | Description |
|---|---|
| **Number Series** | Identify the rule governing a number sequence and find the next term. |
| **Approximate Calculation** | Mental-estimation word problems; pick the closest answer without exact arithmetic. |

---

## Running

```bash
npm install

npm run dev        # Dev server at http://localhost:5173
npm run build      # Type-check (tsc -b) + production bundle → dist/
npm run preview    # Serve the production build locally
npm run test       # Vitest suite (deterministic, seedable PRNG)
npm run test:watch # Vitest in interactive watch mode
```

---

## Architecture

```
src/
  demo/
    App.tsx                      # Home page + puzzle router; score aggregation; localStorage
    LogoMark.tsx                 # Shared brand SVG logo

  shared/
    seed/                        # Seedable mulberry32 PRNG (shared across all modules)
    exportPdf.ts                 # Shared PDF export helper
    coverage/                    # Coverage utilities

  rotation-puzzle/               # 2D rotation identification
  matching-parts-puzzle/         # 2D shape cut-and-reassemble
  polygon-assembly-puzzle/       # 2D multi-piece silhouette assembly
  two-d-puzzle/                  # 2D square-completion pattern
  jigsaw-puzzle/                 # 2D jigsaw reconstruction
  finding-rotated-shapes-puzzle/ # 2D outline rotation identification
  hidden-figures-puzzle/         # 2D hidden shape search
  block-touching-puzzle/         # 3D face-contact counting
  cube-counting-puzzle/          # 3D cube stack counting
  rotated-block-puzzle/          # 3D block rotation recognition
  flip-box-puzzle/               # 3D cube face tracking through flips
  number-series-puzzle/          # Numerical sequence rules
  approximate-calculation-puzzle/# Mental estimation word problems

  main.tsx                       # Vite entry — mounts <App />
  index.css                      # Tailwind v4 import + @theme tokens + fonts
```

Every puzzle module follows the same internal structure:

```
<puzzle>/
  index.tsx          # Main component: state machine, scoring, keyboard nav
  types.ts           # TypeScript types for this module
  HowToPlay.tsx      # In-game help modal
  generate/
    index.ts         # Top-level generator (calls sub-modules)
    ...              # geometry, distractors, angles, etc.
  __tests__/         # Vitest acceptance + unit tests
  exportPdf.ts       # PDF export for this module
```

---

## Rotation Puzzle — deep dive

### Validation

Correctness is **structural identity up to rotation**, not angle equality. A pick is correct iff `isPureRotationOf(original, candidate)` returns `true` — the candidate has the same outer shape, the same multiset of internal elements (matching kind, size, fill, center, local rotation), and no mirror flip. The generator's angle is shown after reveal as a learning aid ("Rotation: 73°"), not as the criterion.

The eight rejection conditions cover all six spec fail modes: mirror (`flipX`), swapped elements, missing/extra elements, altered geometry, distorted proportions, and shifted elements. See [src/rotation-puzzle/validation.ts](src/rotation-puzzle/validation.ts).

### Generation pipeline

1. **Outer shape** — one of 8 kinds (irregular polygon, notched rectangle, arrowhead, L-shape, asymmetric ellipse, irregular hexagon, kite, chevron). Each generator is measurably asymmetric; post-checks `minMirrorDistance > 8 px` and retries otherwise.
2. **Angle θ** — sampled continuously inside the difficulty's range. Rejected if below the difficulty floor, or within ±8° of any rotational-symmetry angle of the outer shape. 180° requires ≥ 2 chiral internals.
3. **Internals** — count by difficulty (2 / 3 / 3–4 / 4). Chiral kinds (arrow, crescent, L-shape, parallelogram, right triangle) are biased into harder puzzles so the mirror distractor is visually obvious. Centers placed with margin + pairwise-distance constraints.
4. **Distractors** — 3 kinds chosen from a catalog of 10 (`mirror`, `swap`, `attribute`, `shift`, `inner-rotated`, `kind-changed`, `fillstyle-changed`, `missing`, `extra`, `resized`). `mirror` is forced into ≥ ~78% of puzzles (spec requires ≥ 60%). Each distractor is post-checked against `isPureRotationOf` — accidental passes trigger regeneration.
5. **Shuffle & emit** — Fisher-Yates shuffle; record `correctIndex`. Slot distribution is chi-square tested for uniformity.

Generator is seedable: `generatePuzzle('medium', { seed: 1234 })`.

### Adding a new outer-shape kind

1. Add to `OuterShape` union in [src/rotation-puzzle/types.ts](src/rotation-puzzle/types.ts).
2. Add a generator in [src/rotation-puzzle/generate/outerShapes.ts](src/rotation-puzzle/generate/outerShapes.ts) — vertices within ±80 of origin; verify `minMirrorDistance > 8`.
3. Register in `OUTER_KINDS` and the `generateOuter` switch.
4. Add a rendering branch in [src/rotation-puzzle/OuterShape.tsx](src/rotation-puzzle/OuterShape.tsx).
5. Run `npm run test` — the asymmetry suite will catch shapes that fail the guarantee.

### Adding a new internal-element kind

1. Add to `InternalElementKind` and `ALL_INTERNAL_KINDS` in `types.ts`.
2. If chiral, add to `CHIRAL_KINDS`.
3. Add a rendering branch in `ShapePrimitive.tsx`. Center at (0,0), sized to `size`.
4. If chiral, encode chirality in `sampleInternal` in `generate/symmetry.ts` so Hausdorff sees the mirror differ.
5. Add a `SIMILAR_KIND_MAP` entry in `generate/distractors.ts` for `kind-changed` distractors.

### Adding a new distractor kind

1. Add to `DistractorKind` in `types.ts`.
2. Implement `(figure, theta, rng) → Candidate | null` in `generate/distractors.ts`. Add a `case` in `buildDistractor`.
3. Add to the `pool` in `pickDistractorKinds`; add `isViable` branch if it has prerequisites.
4. Add a label in `labelForKind` in `index.tsx`.
5. Write a test in `__tests__/distractors.test.ts` asserting the expected mutation.

---

## Matching Parts — module details

**Reference shapes (6):** hexagon, square, circle, oval, kite, triangle. Curves sampled at 64 verts; all shapes are centroid-centered on origin.

**Cut strategies:**
- `straight-chord` (easy/medium) — two boundary points ≥ 28% of perimeter apart, split along the chord.
- `polyline` (hard/expert) — same boundary endpoints but the cut passes through an interior bend point.

Both strategies produce two closed polygons whose areas sum to the reference area within 0.5 px² (asserted in `cuts.test.ts`).

**Distractor kinds (4):**
- `proportion-mismatch` — pieces cut from a near-twin shape (circle ↔ oval, square ↔ rectangle, etc.).
- `incompatible-cut` — piece A from the original cut, piece B from a second cut; retries until cut-edge lengths differ by ≥ 4 px and areas differ by ≥ 30 px².
- `scale-error` — both pieces uniformly scaled by `s ∈ [0.78, 0.88] ∪ [1.14, 1.26]`.
- `overlaps-gaps` — a vertex inserted at the cut-chord midpoint, offset perpendicular by ±4–7 px.

**Strictness guarantee.** Every distractor's combined area differs from the reference by ≥ 30 px² (assertion-checked; failures regenerate). Since area is invariant under rigid motion, no rearrangement can make a distractor tile the reference.

**Snap animation.** On selection, pieces animate from scrambled poses to identity (500 ms, 50 ms stagger). A `ComparisonView` panel fades in 550 ms later showing all four options snapped at the same 220×220 scale — correct option ringed green, wrong pick ringed red, others neutral. `prefers-reduced-motion` collapses all timing to 0 ms.

---

## Tests

```bash
npm run test
```

The suite uses a seedable PRNG so every run is deterministic. Acceptance tests assert:

1. Correct candidate is a geometric identity of the original
2. All 4 candidates are distinct
3. Uniform slot distribution (chi-square)
4. Outer shape and full figure are measurably asymmetric
5. Angle meets difficulty floor
6. Mirror distractor ratio ≥ 60%
7. No distractor accidentally passes `isPureRotationOf`
8. All 16 internal kinds appear on Hard ∪ Expert

N is set to 250–300 per difficulty to keep the suite under a minute. Bump `N` in any test file to run the spec's full 1000 — all guarantees hold.

---

## Accessibility

- Every candidate is a real `<button>` with `aria-label="Option A: figure"`.
- Arrow keys move focus; Enter selects; **N** advances; Esc closes the help modal.
- `role="status" aria-live="polite"` announces correctness.
- `prefers-reduced-motion: reduce` disables stagger, scale, and rotation animations.
- Correct/incorrect state is conveyed by ✓ / ✗ icons in addition to colour rings.

---

## Tech stack

| | |
|---|---|
| Framework | React 18.3 |
| Language | TypeScript 5.7 (strict) |
| Build | Vite 6 |
| CSS | Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme`) |
| Animation | framer-motion 11 |
| Tests | Vitest 2 + jsdom + @testing-library/react |
| Fonts | Space Grotesk (display), JetBrains Mono (numbers/labels) |
| Persistence | `localStorage`, mirrored to Firestore per Google account (`src/shared/sync`) |
| Auth | Firebase Auth, Google sign-in; PIN gate while Firebase isn't configured |

---

## Accounts and sync

Everyone signs in with Google; each account's progress is copied to Firestore so it is the same on a computer, phone and iPad.

- **Pages don't change.** Every module keeps reading and writing `localStorage`. `src/shared/sync/install.ts` routes each write to the sync engine, which records when the key changed and pushes it about 2 s later (immediately when the tab is hidden or closed).
- **What syncs.** Every key except device-only ones listed in `src/shared/sync/keys.ts` (current page, generator seeds, anti-repeat history, an exam run in progress). New modules sync without registering.
- **Where.** `users/{uid}/sections/{english|bk|interview|scores|settings}` in Firestore, one document per section. `firestore.rules` lets only the owner read or write.
- **Conflicts.** A three-way merge in `src/shared/sync/merge.ts`: if only one side changed since the last sync, it wins. If both changed (offline on two devices, or the first sign-in on a browser that already had progress), per-key rules combine them, for example English lessons from both devices, the best exam score, or the newest interview answer.
- **Opening the site** pulls the cloud copy (up to 3 s) before the pages render. Coming back to a tab pulls again and offers a reload if another device made progress.
- **Sign-out** pushes pending edits, then clears the account's data from the browser. *Delete account* removes the cloud copy and the Firebase user. The privacy policy is at `#/privacy` and opens without signing in.

### Setting up Firebase

1. In the Firebase console, create a project (Spark plan, free) and add a Web app. Copy its config.
2. Authentication → Sign-in method → enable **Google**. Under Settings → Authorized domains, add the Vercel domain.
3. Firestore → Create database (Standard edition, `asia-southeast3` Bangkok, production mode; no backups on the free plan). Paste `firestore.rules` into the Rules tab, or run `npx firebase-tools deploy --only firestore:rules`.
4. Put the config in `.env.local` (see `.env.example`) and in Vercel → Settings → Environment Variables, then redeploy.
5. Google Cloud console → OAuth consent screen: set the app name, the home page and `https://<site>/#/privacy`, then publish. Set `CONTACT` in `src/shared/PrivacyPage.tsx` first.

Until step 4 the site keeps the old PIN gate (`src/shared/PinGate.tsx`).

---

## Progress analytics (`#/progress`)

Every finished round goes into a per-round log (`progress:sessions`, synced with the account) and the progress page turns it into "train more" vs "maintain", per ability and per test.

- **Rounds.** A timed round (`reportResult(id, right, total, { round })`) asks "count this round?" (`RoundConfirm`), so a disturbed round can be left out. Practice items build up on this device (`progress:pending`) and close into one practice round when the user leaves the test or goes idle 20 min; a toast offers "don't count". Leaving a round out also takes it out of the test's running `*:score`. The Pro 1 simulation logs each part under its own test.
- **Domains** (`src/shared/progress/domains.ts`): nine abilities grouped after the SIAP battery (Lager et al. 2024) plus TG's instrument and numerical tests and the captain round. Every `TestId` must map to one (type-checked). Exam-format tests weigh 2, basic tests 1, archived 0.5.
- **Scoring** (`analytics.ts`, pure): a timed round scores `(right − wrong/(k−1)) / items`, so items not reached count 0; practice scores accuracy only. Level = EWMA (α 0.4) of timed rounds (practice when there are none); trend = last 3 vs previous 3 (±5 points); status = focus / improving / maintain / refresh (at target but >7 days idle). Speed vs accuracy is diagnosed from accuracy and completion of the last 3 timed rounds.
- **Target** defaults to 75 and is adjustable. It is a practice goal: SIAP reports standardised scores and publishes no pass mark, and the UI says so.

## English: Phrases and Picture Vocab

Two sub-tabs of the English section, with content written fresh for this site:

- `#/english/phrases`: 23 real-life situations (`src/english/phrases/*.json`). Each one has a scene, chunks with loop/record, and a "what would you say?" drill.
- `#/english/vocab`: 12 picture packs, 238 cards (`src/english/vocab/*.json`). Modes are Learn, See → Say, Hear → Pick and Fill the gap.
- Both use spaced review in `gg.phrases.v1` / `gg.vocab.v1`, and the accent setting (US / UK / AU / Mix) in `gg.accent`.

**Vocab pictures and their licence.** Pictures come from いらすとや (irasutoya.com), downloaded once into `public/vocab/` with `scripts/vocab-images.mjs`. Usage: `search`, then pick in `scripts/out/vocab-candidates.html`, then `apply vocab-picks.json`. Gaps are AI-generated, then `mark-ai`.
いらすとや can be used without a count limit **only while this site has no ads and no payments**. Commercial use is capped at 20 pictures per work. Before adding ads, payments or a paid tier, replace these pictures or get permission. Check https://www.irasutoya.com/p/faq.html for the current terms. Until a card has a picture it shows its emoji. The vocab content test fails if a card names a picture that isn't on disk, or doesn't say where the picture came from (`by`).

## Out of scope (v1)

No server code of our own (Firebase only), no leaderboards, no timer-pressure mode, no multi-figure odd-one-out variant. 
