# Unit 4 Part 1 (From Stimulus to Retina) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Start Unit 4 with 7 Bites on perception, Weber's law and the eye's optics, plus a Weber's-law Lab and a Focus-the-eye Lab.

**Architecture:** Each Lab is a pure TypeScript model with unit tests plus a React view registered in `src/lab/registry.ts`, following `src/sims/artery/`. New 2D art goes in `src/illustrations/` with drawn text through `ART_TEXT`. Lesson text is YAML in `content/lessons/u04/`.

**Tech Stack:** Vite, React 19, TypeScript, zustand, zod, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-27-unit-4-part-1-stimulus-to-retina-design.md`

## Global Constraints

- Every new text is in en + fr + zh (Simplified).
  - UI strings go in `src/i18n/ui.{en,fr,zh}.ts`.
  - Drawn text goes through `ART_TEXT` (`src/illustrations/artText.ts`). The art-text test scans `<Label>…</Label>`, `label="…"` and `aria-label="…"`.
- Every new glossary term:
  - has `unit: u04`;
  - links to Wikipedia in en, and in fr and zh where an article exists;
  - has its fr and zh links looked up in one batch with the scratchpad `wiki.mjs` and added with `gloss.py`. Edit `gloss.py` so it writes `unit: u04` (it currently hard-codes u03). Check for existing ids first, to avoid duplicates.
- No developer or code metaphors (e.g. no "backup", "process", "input/output" as metaphors). Use British spelling in English.
- Never name the course platform, the course title or the university. `sources:` use the video titles from the spec's table.
- Illusion drawings are original drawings of well-known kinds of illusion.
- Uncertain or simplified claims carry `verify: true`. No medical or eyewear advice.
- Bites have 1–3 cards of ≤80 English words, and 4–8 questions. Mix the kinds: mc, gap, order, match, tfwhy, tap2d, termmatch. Each Bite with a tappable figure uses it at least once.
- Commits use the repo-local git config, and the message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Gate for every task: `npm test`, `npm run typecheck` and `npm run lint` with no errors.

## Review Focus

1. **Weber Lab, someone who always taps the same box.** Every round must still end after its fixed number of trials. The difference must stay within its bounds: never below 1 dot, never above +100%. Test in Task 1.
2. **Weber Lab, leaving and coming back after the goal.** LabScreen remounts the sim with `goalMet`. It shows a finished state without asking for the rounds again (like `ArterySim`). Test in Task 2.
3. **Focus Lab, a correct focus reached by overshooting.** A task counts only when the image is within tolerance of the retina. Pressing "check" while the image is off says which way it is off. Test in Task 3.
4. **Focus Lab, glasses outside their tasks.** In tasks 1–2 there is no glasses choice. In tasks 3–4 the wrong glasses explain why they make things worse. Test in Task 4.
5. **Seeded dot layouts.** Dots never overlap the box edges, and the same seed gives the same layout, so tests stay stable. Test in Task 1.

---

### Task 1: Weber model

**Files:**
- Create: `src/sims/weber/model.ts`
- Test: `src/sims/weber/model.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export const BASES = [10, 40, 160] as const
  export const TRIALS_PER_ROUND = 7
  export type Trial = { base: number; other: number; moreOn: 'left' | 'right' } // other = base + diff
  export type Round = { base: number; diffPct: number; answered: number; threshold: number | null }
  export type WeberState = { round: number; rounds: Round[]; done: boolean }
  export function startWeber(): WeberState
  export function nextTrial(s: WeberState, rand: () => number): Trial
  export function answer(s: WeberState, correct: boolean): WeberState
  export function ratio(r: Round): number | null      // threshold / base
  export function dotLayout(n: number, seed: number, w: number, h: number, r: number): { x: number; y: number }[]
  export function seeded(seed: number): () => number  // small deterministic RNG (mulberry32)
  ```

**Rules:**
- A round starts with `diffPct = 50`.
- A right answer halves the step: `diffPct = max(minPct, diffPct * 0.6)`, where `minPct` gives at least 1 extra dot.
- A wrong answer grows it: `diffPct = min(100, diffPct * 1.5)`.
- After `TRIALS_PER_ROUND` answers:
  - `threshold` = the extra dots at the round's last `diffPct`, rounded and at least 1;
  - then the next round starts;
  - after the third round, `done`.
- `nextTrial` puts the bigger box on a random side.

- [ ] **Step 1: Write the failing tests:**
  - `a round starts at +50%`;
  - `a right answer shrinks the difference, a wrong one grows it`;
  - `the difference never drops below one dot or rises above +100%`: 20 rights on base 10, then 20 wrongs;
  - `each round ends after seven answers and records a threshold`;
  - `after three rounds the experiment is done`;
  - `ratio is threshold over base`;
  - `the same seed gives the same dot layout, and every dot sits inside the box`.
- [ ] **Step 2:** Run `npx vitest run src/sims/weber/model.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `src/sims/weber/model.ts`. `dotLayout` uses rejection sampling with `seeded(seed)`, so dots stay at least `2r` apart; once a try limit is hit, it accepts overlap.
- [ ] **Step 4:** Run the same command. Expected: all pass.
- [ ] **Step 5: Commit** `feat(lab): Weber's law model — rounds, a shrinking difference, thresholds`.

### Task 2: Weber view

**Files:**
- Create: `src/sims/weber/WeberSim.tsx`
- Modify: `src/lab/registry.ts` (add `weber`), `src/i18n/ui.{en,fr,zh}.ts`, `src/ui/theme.css`
- Test: `src/sims/weber/sim.test.tsx`

**Behaviour:**
- **Header:** `weberRound` ("Round {n} of 3"), `weberTrial` ("Trial {n} of {total}") and `weberPrompt` ("Which box has more dots?").
- **The two boxes:** each is an SVG of dots in a `<button>`, named `weberLeft` / `weberRight` ("Left box" / "Right box").
  - A tap answers the trial and shows `weberRight` or `weberWrong` in a `role="status"` area, with the true counts ("{a} and {b} dots").
  - Then a new trial: the seed comes from the round and trial, and the side is random.
- **When the experiment is done:**
  - a result SVG chart: x = base count, y = threshold (extra dots), three points joined by a line, axis labels through ART_TEXT;
  - a ratio line per round: `weberRatio` ("At {base} dots you noticed about +{diff} ({pct}%)");
  - a closing note: `weberDone` ("The difference you can notice grows with the amount, while the ratio stays roughly the same.").
- **Goal:** `onGoalMet` fires once, when done.
- **Mounting with `goalMet`:** show the `weberDone` text and no boxes. The thresholds aren't saved, so no chart is shown.
- **Tests** inject randomness through an optional `rand?: () => number` prop. The default is `Math.random`.

- [ ] **Step 1: Write the failing tests:**
  - `it starts on round 1, trial 1`;
  - `a tap reports right or wrong with the counts` (with a deterministic rand);
  - `21 taps finish the experiment, show the chart and reach the goal once`;
  - `coming back after the goal shows the finished note`;
  - `it works in Chinese`.
- [ ] **Step 2:** Run `npx vitest run src/sims/weber`. Expected: the sim tests fail.
- [ ] **Step 3:** Implement the view, the strings, the registry entry and the CSS. Reuse `.sim`, `.bench__eyebrow`, `.sim__readout` and `.sim__wrong`.
- [ ] **Step 4:** Run `npm test && npm run typecheck`. Expected: clean.
- [ ] **Step 5: Commit** `feat(lab): Weber's law — which box has more dots?`.

### Task 3: Focus model

**Files:**
- Create: `src/sims/focus/model.ts`
- Test: `src/sims/focus/model.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Glasses = 'none' | 'minus' | 'plus'
  export type EyeKind = 'normal' | 'long' | 'short'   // long eye = short sight; short eye = long sight
  export type FocusTask = { id: 't1' | 't2' | 't3' | 't4'; eye: EyeKind; object: 'far' | 'near'; glasses: boolean; fix: Glasses }
  export const TASKS: FocusTask[]
  export const LENS_MIN = 0, LENS_MAX = 10           // extra lens power from accommodation, dioptres
  export function imageOffsetMm(eye: EyeKind, object: 'far' | 'near', lens: number, glasses: Glasses): number // >0 behind retina, <0 in front
  export function sharp(offsetMm: number): boolean   // |offset| <= 0.15 mm
  export function taskSolvable(t: FocusTask, lens: number, glasses: Glasses): boolean
  export type Where = 'front' | 'on' | 'behind'
  export function where(offsetMm: number): Where
  ```

**Optics (reduced eye):**
- Base power is `P0 = 60` D. Eye lengths: normal 16.67 mm, long 17.8 mm, short 15.6 mm.
- Object vergence is `V = 0` for far and `−1/0.25 = −4` D for near (25 cm).
- Glasses add −3 D (minus) or +3 D (plus), lumped with the eye.
- Image distance is `1000 / (P0 + lens + G + V)` mm. The offset is image distance minus eye length.
- The tasks:
  - t1: normal eye, far object;
  - t2: normal eye, near object;
  - t3: long eye, far object, with glasses (fix: minus);
  - t4: short eye, near object, with glasses (fix: plus).
- Check with tests that t3 cannot be made sharp with no glasses (lens ≥ 0 only makes it worse), and that t4 cannot be made sharp with no glasses even at `LENS_MAX`. If the numbers don't give that, adjust the eye lengths and ledger a Ruling.

- [ ] **Step 1: Write the failing tests:**
  - `a normal eye sees far with a relaxed lens`: offset ≈ 0 at lens 0;
  - `a normal eye needs about +4 D for a near object`;
  - `a long eye can't focus far without glasses, but can with minus glasses`;
  - `a short eye can't focus near even at full effort, but can with plus glasses`;
  - `where() says front, on or behind`;
  - `the wrong glasses make the long eye worse`.
- [ ] **Step 2:** Run `npx vitest run src/sims/focus/model.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement it.
- [ ] **Step 4:** Run the same command. Expected: all pass.
- [ ] **Step 5: Commit** `feat(lab): focus model — a reduced eye in dioptres`.

### Task 4: Focus view and eye art

**Files:**
- Create: `src/illustrations/eyeRays.tsx`: `EyeRaysArt({ eye, object, offsetMm, glasses })`. It is a side view:
  - the eye outline, which is longer for the `long` eye and shorter for the `short` one;
  - the cornea, the lens (drawn rounder as the lens power rises), the retina, and glasses in front when chosen;
  - 3 rays that converge at the image point, whether in front of, on or behind the retina;
  - labels: "cornea", "lens", "retina", "far object" / "near object".
- Create: `src/sims/focus/FocusSim.tsx`
- Modify: `src/lab/registry.ts` (add `focus`), `src/i18n/ui.{en,fr,zh}.ts`, `artText.ts`, CSS
- Test: `src/sims/focus/sim.test.tsx`

**Behaviour:**
- **Task header:** `focusTask` ("Task {n} of 4"), plus a description `focusT1`..`focusT4`.
- **Lens slider:** `<input type="range" aria-label={t('focusLens')}>` ("Lens shape: flatter ↔ rounder"), 0–10 in 0.5 steps.
- **Glasses chips:** in tasks 3–4 only, a `role="group"` of three chips (`glassesNone`, `glassesMinus`, `glassesPlus`).
- **Live line** (`aria-live="polite"`), from `where()`: `focusFront` ("The rays meet in front of the retina: blurry."), `focusOn` ("The rays meet on the retina: sharp!") or `focusBehind`.
- **The "This is sharp" button** (`focusCheck`):
  - if sharp: `focusSolvedT1..T4` (why it works), then the next task with the slider reset to 0;
  - if not sharp: `focusNotYet`;
  - in tasks 3–4 with the wrong glasses: `whyMinusWrong` / `whyPlusWrong`.
- **When all are solved:** `focusAllSolved` and `onGoalMet` once. Mounting with `goalMet` shows the all-solved state.

- [ ] **Step 1: Write the failing tests:**
  - `it starts on task 1 with no glasses choice`;
  - `moving the slider changes the live line from sharp to in front`;
  - `checking when blurry says not yet`;
  - `task 1 solves at a relaxed lens and moves to task 2`;
  - `task 3 offers glasses; the wrong glasses explain themselves`;
  - `solving all four reaches the goal once`;
  - `coming back after the goal shows all solved`;
  - `it works in French`.
- [ ] **Step 2:** Run `npx vitest run src/sims/focus`. Expected: the sim tests fail.
- [ ] **Step 3:** Implement the art, the view, the strings, the registry and the CSS.
- [ ] **Step 4:** Run `npm test && npm run typecheck`. Then screenshot the Lab in headless Chrome for every task and fix any clipping or overlap.
- [ ] **Step 5: Commit** `feat(lab): focus the eye — four tasks from relaxed lens to glasses`.

### Task 5: Art for the Bites

**Files:**
- Create:
  - `src/illustrations/perceptionRoad.tsx`: `PerceptionRoadArt`. A row of five steps: stimulus → receptor → nerve signal → brain → perception, with labels.
  - `src/illustrations/illusions.tsx`: `IllusionsArt`. Three original panels:
    - two equal lines with arrow ends pointing in and out;
    - two equal grey squares on a light and a dark background;
    - three notched discs that suggest a triangle that isn't drawn.
    - Short captions.
  - `src/illustrations/eyeAnatomy.tsx`:
    - `EYE_REGIONS = ['cornea','pupil','lens','retina','fovea','optic-nerve']`;
    - `EyeAnatomyArt(art)`: a cross-section of the eye with tappable regions.
  - `src/illustrations/visualPathway.tsx`:
    - `PATHWAY_REGIONS = ['optic-nerve','optic-chiasm','optic-tract','lgn','optic-radiation','visual-cortex']`;
    - `VisualPathwayArt(art)`: the brain seen from below, both eyes → chiasm → LGN → back of the brain;
    - left-field fibres in one colour and right-field fibres in another.
- Modify: `registry.tsx`:
  - ILLUSTRATIONS: `perception-road`, `illusions`, `eye-anatomy`, `visual-pathway`;
  - FIGURES: `eye-anatomy`, `visual-pathway`.
- Modify: `artText.ts`.
- Test: `src/illustrations/vision.test.tsx`:
  - `the eye offers six named parts`;
  - `the pathway offers six named parts`.
  - The art-text scan covers translations.

- [ ] **Step 1:** Write the test. Run it. Expected: FAIL.
- [ ] **Step 2:** Draw, register and translate.
- [ ] **Step 3:** Run `npm test`. Expected: all pass.
- [ ] **Step 4:** Render each figure in en and zh (static markup + headless Chrome, as in Unit 3 Part 3). Fix any clipping or overlap. Check that the two squares in the shade illusion are the same grey in the code.
- [ ] **Step 5: Commit** `feat(art): perception road, illusions, eye and visual pathway`.

### Task 6: Glossary, Bites, Labs, unit

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u04.yaml`
- Create: `content/lessons/u04/u04-b01.yaml` … `u04-b07.yaml`, `u04-lab-weber.yaml`, `u04-lab-focus.yaml`

**Glossary** (`unit: u04`; skip ids that already exist):
- `perception`, `sensory-receptor`, `sensory-transduction`, `proprioception`, `nociception`, `optical-illusion`
- `webers-law`, `just-noticeable-difference`
- `cornea`, `pupil`, `lens-eye`, `retina`, `fovea`
- `optic-chiasm`, `lateral-geniculate-nucleus`, `primary-visual-cortex`
- `accommodation-eye`, `near-triad`, `presbyopia`, `myopia`, `hyperopia`, `emmetropization`
- `optic-nerve` and `visual-cortex` already exist: reuse them.

**Unit order:** `[u04-b01, u04-b02, u04-b03, u04-b04, u04-lab-weber, u04-b05, u04-b06, u04-b07, u04-lab-focus]`.

**Bite contents** (cards per the spec's table; questions at the builder's choice within the Global Constraints):
- **b01:** illustration `perception-road`; an order question on the road. The visible light range is `verify`.
- **b02:** a match question, sense → what it detects.
- **b03:** illustration `illusions`; a tfwhy question, "illusions mean the brain is broken" → false.
- **b04:**
  - a worked example: 100 g vs 102 g is hard to tell, while 10 g vs 12 g is easy;
  - a gap question;
  - an mc question that computes a just-noticeable difference.
- **b05:** illustration `visual-pathway`; tap2d on `eye-anatomy` (retina) and on `visual-pathway` (chiasm); an order question, eye → cortex.
- **b06:**
  - the cornea does most of the bending (`verify`);
  - accommodation;
  - the near triad as an order or match question;
  - presbyopia, the lens stiffening with age.
- **b07:** myopia, hyperopia and emmetropization (`verify` on the role of outdoor light, if mentioned); termmatch.

**Labs:**
- **`u04-lab-weber`:** 1 intro card, `sim: weber`, goal "Finish all three rounds.", a `simplified` note per the spec, and 2–3 reflection questions.
- **`u04-lab-focus`:** 1 intro card, `sim: focus`, goal "Solve all four tasks.", a `simplified` note, and 2–3 reflection questions.

- [ ] **Step 1:** Update `gloss.py` so it writes `unit: u04`. Batch the wiki lookups, add the terms, then run `npx vitest run tests/realContent.test.ts`. Expected: pass.
- [ ] **Step 2:** Write the 9 lesson files (en, fr, zh) and the unit list. Run the content test. Expected: pass.
- [ ] **Step 3:** Run `npm test`. Expected: all pass.
- [ ] **Step 4:** Click through each Bite and both Labs in headless Chrome. Check the art, the tap2d questions, and Back on an answered question.
- [ ] **Step 5: Commit** `content(u04): part 1 — perception, Weber's law and the eye's optics`.

### Task 7: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: all clean.
- [ ] **Step 2:** Grep `content`, `src` and `docs` for the course platform, the course title and the university names. Expected: no hits.
- [ ] **Step 3:** Check that the path shows Unit 4 with its 9 lessons, and that the first lesson opens once Unit 3's Case is solved (or per the existing unlock rules).
