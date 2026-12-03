# Unit 6 (Balance & Gaze) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Unit 6:
- 10 Bites;
- the "Spin the chair" and "Reflex tuner" Labs, both with a calm view;
- the loose-crystals Case;
- the superior colliculi in 3D.

**Architecture:**
- **Labs:** each is a pure model plus a view in `src/sims/<id>/`, as before. Both Labs run on a fixed tick. A shared hook, `useCalmView`, decides whether the tick runs on a timer or one "Next second" press at a time.
- **2D art:** in `src/illustrations/`.
- **3D:** the superior colliculi move out of the `brainstem` node, as Unit 5 did with the inferior colliculi.

**Tech Stack:** Vite, React 19, TypeScript, zod, Vitest and Testing Library. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-02-unit-6-balance-gaze-design.md`

## Global Constraints

- **Languages:** every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts`; drawn text goes through `ART_TEXT`.
- **Glossary terms:** each new one has `unit: u06` and Wikipedia links (en always; fr and zh where an article exists, looked up with the scratchpad's `wiki.mjs`). Reuse ids that already exist (grep first; e.g. `vestibular-schwannoma`, `cranial-nerve`, `inner-hair-cell`).
- **Wording:** no developer metaphors, British spelling, no medical advice. A treatment is named as a fact, never as instructions to try.
- **Nystagmus is named by its quick phase.** Every model, drawing and text agrees.
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions; match questions have ≥3 pairs with distinct answers.
  - Labs have intro cards, a sim, a goal, a `simplified` note and 2–3 reflection questions.
  - The Case is last in `u06`, has no top-level `verify`, and explains every region of its figure.
- **Motion:** both Labs can be finished in calm view; calm view is on at mount when `prefers-reduced-motion: reduce` matches.
- **Commits:** use the repo-local git config, and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no errors.

## Review Focus

1. **Reduced motion at mount:** calm view is on and no timer runs until the learner switches it off. Test in Task 2.
2. **Leaving a Lab while it runs:** the timer is cleared on unmount; nothing updates afterwards. Test in Task 2 (hook) and Task 3 (chair).
3. **Spin left, then right, without stopping:** the canal signal jumps by twice the speed, both rates stay ≥ 0, and the sensed turn follows the floored rates. Test in Task 3.
4. **Stop pressed too early or with no spin:** step 2 doesn't pass, and the beat question isn't asked until a settled stop. Test in Task 3.
5. **Reflex tuner, task 1 passed by the wrong route:** gain 1.5 with glasses on must not pass "steady" (glasses must be off). Slider extremes 0 and 2 give finite slip with the right sign. Test in Task 4.

---

### Task 1: 3D superior colliculi

**Files:**
- Modify:
  - `scripts/models/sources.yaml`: remove `FMA73422` and `FMA73423` from `brainstem`; add `superior-colliculus_L: { files: [FMA73423] }` and `superior-colliculus_R: { files: [FMA73422] }`;
  - `content/structures.yaml`: `superior-colliculus` (`partOf: brainstem`, `units: [u06]`, en/fr/zh names and a note on steering the eyes' quick jumps);
  - `src/brain/visual.ts` (colour), `docs/models/MODELS.md`, `public/models/brain.glb` (rebuilt).
- Test: `tests/gazeParts.test.ts`, modelled on `tests/hearingParts.test.ts`:
  - `superior-colliculus` has `meshNodes: [superior-colliculus_L, superior-colliculus_R]`, both in the glb;
  - `resolvePick(structures, 'superior-colliculus', 'brainstem') === 'brainstem'`;
  - `resolvePick(structures, 'superior-colliculus', 'superior-colliculus') === 'superior-colliculus'`.

- [ ] **Step 1:** Record every node's box and the overall box from the current glb (scratchpad `bb.mjs`, copied into the repo to run, then removed).
- [ ] **Step 2:** Write the test. Run `npx vitest run tests/gazeParts.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement and run `npm run build:brain`.
- [ ] **Step 4:** Run the test. Expected: PASS. Compare boxes: overall and every node except `brainstem` match to 1e-4; the union of `brainstem` and both colliculi equals the old `brainstem` box.
- [ ] **Step 5:** Screenshot the Explorer with the cortex see-through.
- [ ] **Step 6: Commit** `feat(brain): superior colliculi in 3D`.

### Task 2: Calm view

**Files:**
- Create: `src/sims/calm.ts`, `src/sims/calm.test.tsx`
- Modify: the `ui.*.ts` strings (`calmView`, `calmNext` "Next second", `calmNote`)

**Interfaces:**
- Produces:
  - `useCalmView(): [calm: boolean, setCalm: (on: boolean) => void]`: initial value is `window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false`;
  - `useTicker(onTick: () => void, running: boolean, ms: number): void`: a `setInterval` while `running`, cleared when `running` turns false or on unmount; always calls the latest `onTick`;
  - `CalmSwitch({ calm, onChange })`: a labelled checkbox switch;
  - `TICK_MS = 100` and `TICK_S = 0.1`; "Next second" advances 10 ticks.

- [ ] **Step 1: Write the tests:**
  - `calm view starts on when the device asks for reduced motion` (stub `matchMedia`);
  - `calm view starts off otherwise`;
  - `the ticker runs while running and stops on unmount` (fake timers: 3 ticks in 300 ms; none after unmount).
- [ ] **Step 2:** Run them. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Commit** `feat(lab): a calm view for Labs built on motion`.

### Task 3: Spin the chair Lab

**Files:**
- Create: `src/sims/chair/model.ts`, `model.test.ts`, `ChairSim.tsx`, `chair.test.tsx`
- Modify: `src/lab/registry.ts` (`chair`), the `ui.*.ts` strings, `theme.css`

**Interfaces:**
- Consumes: `useCalmView`, `useTicker`, `CalmSwitch`, `TICK_S` (Task 2).
- Produces, in `model.ts` (positive velocity = turning left):
  - `SPIN = 120` (deg/s), `REST = 90` (spikes/s), `K = 0.6` (spikes/s per deg/s), `TAU = 3` (s, the Lab's shortened fade), `EYE_LIMIT = 15` (deg), `SETTLED = 0.1`;
  - `type Side = 'left' | 'right'`;
  - `type ChairState = { chair: number; canal: number; eye: number; t: number; patient: boolean; lastSpin: Side | null; trace: number[] }`;
  - `initial(patient = false): ChairState`;
  - `setSpin(s, v: number): ChairState`: `canal += v − s.chair`, `chair = v`, `lastSpin` set when `v ≠ 0`; a no-op when `s.patient`;
  - `step(s, dt): ChairState`: `canal *= exp(−dt/TAU)`; eye drifts at `−sensed(s)` deg/s; when `|eye| > EYE_LIMIT` it jumps back to `−sign(drift)·EYE_LIMIT/2` (the quick phase); pushes `eye` onto `trace` (kept to the last 80);
  - `rates(s): { left: number; right: number }`: healthy `left = max(0, REST + K·canal)`, `right = max(0, REST − K·canal)`; patient `left = 0` always, `right` as healthy (so `REST` at rest, since the patient's chair never turns);
  - `sensed(s): number` = `(left − right) / (2K)`;
  - `beat(s): Side | null`: the quick phase's side, i.e. `sensed > 2 → 'left'`, `< −2 → 'right'`, else `null`;
  - `settled(s): boolean` = `|canal| ≤ SETTLED·SPIN`;
  - `expectedBeatAfterStop(lastSpin: Side): Side` = the opposite side;
  - `type Step = 'spin-left' | 'stop-settled' | 'which-beat' | 'patient-ear'`, `STEPS`.
- **View:**
  - a person on a chair from above, rotated by the integrated chair angle (calm view: drawn at the current angle, no smooth spin);
  - two rate bars (left, right ear) with the resting rate marked;
  - the eye-position trace as a polyline (left/right labelled); in calm view it is redrawn only on "Next second";
  - Spin left, Spin right, Stop; a patient switch (healthy / left inner ear not working) with a note that the patient is only examined sitting still; spin buttons disabled for the patient;
  - step 1 passes on Spin left once the left bar is higher; step 2 passes on Stop when `settled` (earlier: "keep spinning until the eyes settle"); step 3 asks left/right/none and checks `expectedBeatAfterStop(lastSpin)`; step 4 switches to the patient and asks which ear (left/right);
  - `goalMet` mounts finished; the timer stops when the Lab unmounts.

- [ ] **Step 1: Write the model tests:**
  - `spinning left raises the left canal and lowers the right`;
  - `steady spinning fades: after 5·TAU the canal is settled`;
  - `stopping after a left spin makes the eyes beat right` (and the mirror for a right spin);
  - `the slow phase drifts against the sensed turn and the quick phase resets with it` (trace shows a jump in the beat's direction);
  - `left spin straight into right spin: canal jumps by 2·SPIN, rates stay ≥ 0, sensed follows the floored rates`;
  - `the patient's left canal is silent, the eyes beat right, and spinning does nothing`.
- [ ] **Step 2:** Run `npx vitest run src/sims/chair`. Expected: FAIL. Implement the model. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all four steps can be finished in calm view` (Spin left, Next second until settled, Stop, answer, patient, left ear);
  - `stopping before the eyes settle doesn't pass step 2`;
  - `the beat question isn't shown before a settled stop`;
  - `with the timer running, unmounting stops it` (fake timers, no act warnings);
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh. A temporary `u06-lab-chair.yaml` may be written now (it is finished in Task 6).
- [ ] **Step 6: Commit** `feat(lab): spin the chair — push–pull canals and nystagmus`.

### Task 4: Reflex tuner Lab

**Files:**
- Create: `src/sims/vor/model.ts`, `model.test.ts`, `VorSim.tsx`, `vor.test.tsx`
- Modify: `src/lab/registry.ts` (`vor`), the `ui.*.ts` strings, `theme.css`

**Interfaces:**
- Consumes: Task 2's calm view and ticker.
- Produces, in `model.ts`:
  - `HEAD_AMP = 20` (deg), `HEAD_HZ = 0.5`, `TOL = 0.05`, `LEARN = 0.3`, `GAIN_MIN = 0`, `GAIN_MAX = 2`;
  - `headAngle(t)`, `headSpeed(t)` (sine and its derivative);
  - `neededGain(glasses: boolean): number` → 1 or 1.5;
  - `eyeAngle(t, gain) = −gain·headAngle(t)`;
  - `slip(t, gain, glasses) = headSpeed(t)·(neededGain(glasses) − gain)`; `peakSlip(gain, glasses)` uses the peak head speed;
  - `practise(gain, glasses): number` = `gain + LEARN·(needed − gain)`;
  - `type VorTask = 'steady' | 'glasses' | 'learn'`, `VOR_TASKS`;
  - `checkTask(task, gain, glasses): boolean`: steady needs no glasses and `|gain − 1| ≤ TOL`; glasses and learn need glasses and `|gain − 1.5| ≤ TOL`.
- **View:**
  - a head from above, turning, with eyes counter-turning by the gain; beside it "what the eye sees": a letter that drifts and blurs with slip (calm view: an arrow and a number instead, stepped with "Next second");
  - a gain slider (0–2, step 0.01), a glasses toggle (none / magnifying), and a Check button for tasks 1–2;
  - task 2 starts with glasses on and the gain left where it was; task 3 locks the slider, resets the gain to 1 with glasses on, and shows Practise; it passes automatically once within `TOL` of 1.5;
  - a note that everyday glasses change the needed gain by only a few percent;
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `at the needed gain there is no slip`;
  - `too low a gain lets the image slip with the head, too high against it` (sign);
  - `magnifying glasses need gain 1.5`;
  - `each practice closes 30% of the gap; seven presses from 1 reach 1.5 within 0.05`;
  - `steady doesn't pass at 1.5 with glasses on, or at 1 with glasses on`;
  - `gain 0 and 2 give finite slip`.
- [ ] **Step 2:** Run `npx vitest run src/sims/vor`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three tasks can be finished in calm view`;
  - `the slider is locked in task 3 and Practise brings the gain to 1.5`;
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh.
- [ ] **Step 6: Commit** `feat(lab): the reflex tuner — gain, slip and a cerebellum that learns`.

### Task 5: Art for the Bites and the Case

**Files:**
- Create:
  - `src/illustrations/labyrinth.tsx`: `LabyrinthArt` and `LABYRINTH_REGIONS` (`anterior-canal`, `posterior-canal`, `horizontal-canal`, `utricle`, `saccule`, `cochlea`, `vestibular-nerve`), the right inner ear;
  - `src/illustrations/hairCell.tsx`: `HairCellArt`, one hair cell bent each way and at rest, with a firing-rate tick train under each;
  - `src/illustrations/canalPair.tsx`: `CanalPairArt`, both horizontal canals seen from above, head turning left, left side faster, right slower;
  - `src/illustrations/vorArc.tsx`: `VorArcArt`, the three neurons labelled (nerve cell from the inner ear, vestibular nucleus cell, eye-muscle motor neuron), head turning one way and eyes the other;
  - `src/illustrations/nystagmus.tsx`: `NystagmusArt`, a sawtooth eye trace with slow and quick phases labelled and "beats right" by the quick phase;
  - `src/illustrations/eyeMovements.tsx`: `EyeMovementsArt`, four panels: saccade, smooth pursuit, vergence, VOR.
- Modify: `registry.tsx` (ILLUSTRATIONS `labyrinth`, `hair-cell-direction`, `canal-pair`, `vor-arc`, `nystagmus-trace`, `eye-movements`; FIGURES `labyrinth` with its seven regions), `artText.ts`.

- [ ] **Step 1:** Draw, register and translate. Run `npm test` (includes the art-text scan). Expected: pass.
- [ ] **Step 2:** Render each in en and zh (temporary `src/zz-render-art.test.tsx`, deleted after) and check clipping and overlap, and that the nystagmus drawing's quick phase points the way its label says.
- [ ] **Step 3: Commit** `feat(art): the labyrinth, hair cells, the canal pair, the reflex arc, nystagmus and eye movements`.

### Task 6: Glossary, Bites and Lab lessons

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u06.yaml`
- Create: `content/lessons/u06/u06-b01.yaml` … `u06-b10.yaml`, `u06-lab-chair.yaml`, `u06-lab-vor.yaml`

**Glossary:** the spec's list with ids `vestibular-system`, `semicircular-canal`, `otolith-organ`, `utricle`, `saccule`, `otoconia`, `cupula`, `vestibular-nerve`, `vertigo`, `bppv`, `motion-sickness`, `vestibulo-ocular-reflex`, `vestibular-nucleus`, `abducens-nucleus`, `nystagmus`, `saccade`, `smooth-pursuit`, `vergence`, `superior-colliculus`, `frontal-eye-field`, `dix-hallpike-test`, `epley-manoeuvre`, `vestibular-neuritis`, `vection`; plus `cerebellum` if not already there. Skip ids that exist.

**Unit order:** `u06-b01, u06-b02, u06-b03, u06-b04, u06-lab-chair, u06-b05, u06-b06, u06-b07, u06-b08, u06-lab-vor, u06-b09, u06-b10, u06-case-crystals`. The Case is added in Task 7.

**Bites:** each follows the spec's topic table, with:
- **b02:** illustration `labyrinth` and a `tap2d` on it (which part senses turning → a canal: ask for `horizontal-canal`);
- **b03:** illustration `hair-cell-direction`;
- **b04:** illustration `canal-pair`;
- **b05:** no instructions for head positions, only that a guided series exists;
- **b07:** illustration `vor-arc`;
- **b08:** illustration `nystagmus-trace`, and a question that the beat is named by the quick phase;
- **b09:** reuses `cerebellum`, and says that real adaptation takes hours to days (`verify`);
- **b10:** illustration `eye-movements` and a `tap3d` on `superior-colliculus`.

**Labs:** `simplified` notes per the spec; `u06-lab-vor` says that everyday glasses change the needed gain by a few percent and 1.5 is exaggerated (`verify`); both intros mention the calm view.

- [ ] **Step 1:** Look up and add the glossary terms. Run `npx vitest run tests/realContent.test.ts`. Expected: pass.
- [ ] **Step 2:** Write the 12 lesson files and the unit list (without the Case). Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each lesson in headless Chrome.
- [ ] **Step 4: Commit** `content(u06): balance and gaze — ten Bites, the chair Lab and the reflex tuner`.

### Task 7: The Case

**Files:**
- Create: `content/lessons/u06/u06-case-crystals.yaml`
- Modify: `content/units/u06.yaml` (append it)

**Content:** per the spec: the story, 4 clues with unlock questions (clue 3 states the upbeat torsional nystagmus toward the lower right ear, `verify`), and the final `tap2d` on `labyrinth`, answer `posterior-canal`, with explanations for all seven regions, plus the solved text. Clinical simplifications are marked `verify`.

- [ ] **Step 1:** Write it in all three languages. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Play it end to end in headless Chrome, with one wrong tap.
- [ ] **Step 3: Commit** `content(u06): the unit's Case — spins when rolling over`.

### Task 8: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** The desktop path shows Unit 6 with 13 lessons and the Case last, and its list entry shows "0/13".
