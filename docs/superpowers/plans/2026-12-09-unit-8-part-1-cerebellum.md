# Unit 8, Part 1 (The Cerebellum) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first part of Unit 8:
- several Cases per unit;
- 8 Bites;
- the Finger to nose, Tickle yourself and Prism goggles Labs;
- Case 1, the cerebellar stroke.

**Architecture:**
- **Labs:** each is a pure model plus a view in `src/sims/<id>/`, registered in `src/lab/registry.ts`, using the shared calm view (`src/sims/calm.tsx`).
- **Several Cases:** small rule changes in `src/content/validate.ts`, `src/progress/access.ts` and `src/progress/store.ts`.
- **2D art:** in `src/illustrations/`, registered in `registry.tsx`, with all drawn text in `ART_TEXT`.
- **3D:** no new meshes.

**Tech Stack:** Vite, React 19, TypeScript, zod, Vitest and Testing Library. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-08-unit-8-part-1-cerebellum-design.md`

## Global Constraints

- **Languages:** every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts` (scratchpad `addui.py`); drawn text goes through `ART_TEXT` (check for duplicate keys).
- **Glossary terms:** each new one has `unit: u08` and Wikipedia links (en always; fr and zh where an article exists, looked up with the scratchpad's `wiki.mjs` / `exists.mjs`). Reuse ids that already exist (`cerebellum`, `purkinje-cell`, `vor`-family ids, `stroke`, `corticospinal-tract`, `basal-ganglia`, `contralateral`, etc.: grep first).
- **Wording:** no developer metaphors, British spelling, no medical advice. A treatment is named as a fact, never as instructions to try. "Poking the side of the eye" is named as a fact, never as something to try.
- **Side:** cerebellar signs are on the **same** side as the damage. Every model, drawing, text and the Case agree.
- **Tremors:** a cerebellar tremor grows near the target during movement; a tremor at rest belongs to Parkinson's (Part 2).
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions; match questions have ≥3 pairs with distinct answers.
  - Labs have intro cards, a sim, a goal, a `simplified` note and 2–3 reflection questions.
  - The Case has no top-level `verify` and explains every region of its figure.
- **Motion:** every Lab can be finished in calm view; calm view is on at mount when `prefers-reduced-motion: reduce` matches.
- **Commits:** use the repo-local git config (personal email), and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no errors.

## Review Focus

1. **Earlier units keep their behaviour** under the new Case rules: a unit with one Case at the end unlocks it only when every Bite is done, and its badge comes from that Case. Test over every real unit in Task 1.
2. **Pressing Reach again mid-reach, switching cerebellum or speed mid-reach, or leaving the Lab:** no stacked timers, the drawn path belongs to the current settings, nothing updates after unmount. Test in Task 2.
3. **Tickle step 2 with "someone else" selected:** it must not pass; only a self stroke with enough delay or angle passes. Test in Task 3.
4. **Prism: switching cerebellum or goggles mid-run:** switching the cerebellum resets the learned aim; task 1 counts only healthy goggles-on throws; task 3 needs ten damaged goggles-on throws in a row. Test in Task 4.
5. **The Case's side:** the answer is the right cerebellar hemisphere, and the back-view figure puts the person's right on our right. Test in Task 7.

---

### Task 1: Several Cases per unit

**Files:**
- Modify: `src/content/validate.ts:78`, `src/progress/access.ts`, `src/progress/store.ts`, `src/ui/App.tsx:15`
- Test: `src/content/content.test.ts`, `src/progress/progress.test.ts`, `tests/realContent.test.ts`

**Interfaces:**
- Produces:
  - validation: a Case may sit anywhere in `unit.lessons`, but if a unit has any Case, its last lesson must be a Case (message: `'a unit with a Case must end with a Case'`);
  - `nodeStates` (unchanged signature): every node, Cases included, unlocks when every Bite **before it** is done;
  - `setUnits(units: Unit[], caseIds?: string[])`: the store remembers which lesson ids are Cases; `App.tsx` passes the ids of every lesson with `type === 'case'`;
  - badge: completing a Case gives its unit's badge when every Case of that unit (ids in `caseIds` that the unit lists, plus the one just completed) is in `completed`. Earned badges are never removed.

- [ ] **Step 1: Write the failing tests:**
  - content: rule `13 case is not last` becomes `a unit with a Case must end with a Case` (mutation `['u01-case-x', 'u01-b01', 'u01-lab-x']` still fails with the new message); new `a Case in the middle is allowed when the unit ends with a Case` (passes validation);
  - progress: `a case in the middle waits only for the bites before it`; `the badge waits for every case in the unit`; `a badge already earned stays when a unit gains a case`;
  - realContent: `every unit with one Case at the end still gates it on all its Bites` (for each real unit, `nodeStates` with every Bite done except the last leaves the Case locked, and with all done opens it).
- [ ] **Step 2:** Run `npx vitest run src/content src/progress tests/realContent.test.ts`. Expected: the new tests FAIL.
- [ ] **Step 3:** Implement the three rules and the `App.tsx` call.
- [ ] **Step 4:** Run them again. Expected: PASS. Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(progress): a unit can hold several Cases`.

### Task 2: Finger to nose Lab (`sim: reach`)

**Files:**
- Create: `src/sims/reach/model.ts`, `model.test.ts`, `ReachSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`reach`), the `ui.*.ts` strings, `src/ui/theme.css`

**Interfaces:**
- Consumes: `useCalmView`, `CalmSwitch` from `src/sims/calm.tsx`.
- Produces, in `model.ts` (distances as a share of the nose-to-target distance, 0 at the nose, 1 at the target):
  - `type Cerebellum = 'healthy' | 'damaged'`, `type Speed = 'quick' | 'slow'`;
  - `type ReachPoint = { t: number; x: number; y: number }` (x along the reach, y sideways);
  - `simulateReach(c: Cerebellum, s: Speed): ReachPoint[]`: fixed steps of `DT = 0.01` s for `DURATION = 2.5` s; steering towards the target with a spring-and-brake rule; healthy steers on the current position (a prediction), damaged on the position `DELAY = 0.12` s ago; `slow` uses softer gains. The sideways `y` follows the same delayed steering against a small sideways push, so the wobble grows where the steering is busiest, near the target. Gains are the builder's, chosen so the tests below pass;
  - `overshoot(path): number` = max(x) − 1, at least 0;
  - `wobble(path, from, to): number` = the largest |y| among points with `from ≤ x < to` before the first time x reaches 1, plus any |y| after it for `to ≥ 1`;
  - `landed(path): boolean` = final |x − 1| ≤ `TARGET_R = 0.05` and final |y| ≤ 0.05 and overshoot ≤ 0.08;
  - `type ReachStep = 'healthy' | 'damaged' | 'slow'`, `REACH_STEPS`.
- **View:**
  - a figure's head and arm from the side, a target dot, the fingertip moving along the path one point per frame (about 1.5 s), the path traced; a small speed trace;
  - Reach; cerebellum switch; speed choice; a new reach or a switch cancels the running one; timers cleared on unmount;
  - step 1 passes on a healthy quick reach that lands; step 2 on a damaged reach, then asks "When is the wobble worst?" (at the start / in the middle / near the target), finishing on "near the target"; step 3 on a damaged slow reach that lands;
  - calm view: the whole path drawn at once, with the healthy path as a ghost;
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `a healthy reach lands with almost no overshoot` (overshoot ≤ 0.03, `landed`);
  - `a damaged quick reach overshoots` (overshoot ≥ 0.15, not `landed`);
  - `the damaged wobble is worst near the target` (`wobble(p, 0.7, 2) > 2 × wobble(p, 0, 0.3)`);
  - `a slow damaged reach lands`;
  - `the healthy reach is the same at either speed in where it ends` (both `landed`).
- [ ] **Step 2:** Run `npx vitest run src/sims/reach`. Expected: FAIL. Implement the model. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three steps can be finished in calm view`;
  - `reaching again mid-reach and unmounting leaves no timers` (`vi.getTimerCount() === 0`);
  - `switching to damaged mid-reach draws the damaged path` (fake timers);
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh (a temporary lesson file may be written now; it is finished in Task 6).
- [ ] **Step 6: Commit** `feat(lab): finger to nose — overshoot and the tremor near the target`.

### Task 3: Tickle yourself Lab (`sim: tickle`)

**Files:**
- Create: `src/sims/tickle/model.ts`, `model.test.ts`, `TickleSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`tickle`), the `ui.*.ts` strings, `src/ui/theme.css`

**Interfaces:**
- Produces, in `model.ts`:
  - `type Who = 'self' | 'other'`;
  - `tickle(who: Who, delayMs: number, angleDeg: number): number` in 0–1: `other` → 1; `self` → `BASE = 0.15` + `0.55·min(delayMs, 200)/200` + `0.3·min(angleDeg, 90)/90`, capped at 0.9 (always below `other`);
  - `TICKLES_AT = 0.5`;
  - `type TickleStep = 'self' | 'delay' | 'other'`, `TICKLE_STEPS`.
- **View:**
  - a palm, a brush on a small robot arm, a control stick; "Stroke" moves the brush across the palm (about 1 s) and sets the "How ticklish?" gauge;
  - who choice; delay slider 0–300 ms (step 10); angle slider 0–90° (step 15);
  - step 1 passes on a self stroke with delay 0 and angle 0; step 2 on a self stroke with `tickle ≥ TICKLES_AT`; step 3 on an `other` stroke, then asks "Why can't you tickle yourself?" (your skin is used to your hand / your brain predicts the touch from a copy of your command and dulls it / your hand is too slow), finishing on the second;
  - calm view: no moving brush; each stroke shows as a still with the gauge value;
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `your own stroke tickles less than someone else's` (for every delay 0–300 and angle 0–90);
  - `ticklishness rises with delay up to 200 ms, then levels off`;
  - `ticklishness rises with the angle`;
  - `no delay and no angle stays below the tickle level`, `200 ms of delay passes it`.
- [ ] **Step 2:** Run `npx vitest run src/sims/tickle`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three steps can be finished in calm view`;
  - `step 2 doesn't pass with someone else stroking`;
  - `stroking and unmounting leaves no timers`;
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh.
- [ ] **Step 6: Commit** `feat(lab): tickle yourself — the copy of the command`.

### Task 4: Prism goggles Lab (`sim: prism`)

**Files:**
- Create: `src/sims/prism/model.ts`, `model.test.ts`, `PrismSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`prism`), the `ui.*.ts` strings, `src/ui/theme.css`

**Interfaces:**
- Produces, in `model.ts` (angles in degrees; positive = right of the target):
  - `SHIFT = 15`, `HIT = 3`, `SCATTER = 1.5`; learning share per throw `RATE = { healthy: 0.3, damaged: 0.02 }`;
  - `type PrismState = { goggles: boolean; cerebellum: 'healthy' | 'damaged'; adapt: number; throws: Throw[]; seed: number }`, `type Throw = { error: number; goggles: boolean; cerebellum: 'healthy' | 'damaged' }`;
  - `initial(seed?: number): PrismState`;
  - `throwDart(s): PrismState`: error = (goggles ? SHIFT : 0) − adapt + scatter (seeded, within ±SCATTER); then `adapt += RATE·(error)` without the scatter part;
  - `setGoggles(s, on)` keeps `adapt`; `setCerebellum(s, c)` resets `adapt` to 0 and clears `throws`;
  - `hit(t: Throw)` = |error| ≤ HIT;
  - `adapted(s)`: the last three throws are healthy, goggles on, and hits;
  - `afterEffect(s)`: the last throw is healthy, goggles off, error ≤ −5;
  - `noLearning(s)`: the last ten throws are damaged and goggles on;
  - `type PrismStep = 'adapt' | 'after' | 'damaged'`, `PRISM_STEPS`.
- **View:**
  - a dartboard with the dart landing at its error; goggles drawn on or off; a row of past throws as a small learning curve (error per throw);
  - Throw; Goggles on / off; Cerebellum healthy / damaged;
  - step 1 passes on `adapted`; step 2 on `afterEffect`, then asks "Which way does it miss, and why?" (left, because the aim is still corrected for the goggles / right, because the goggles are still on / it hits, nothing changed), finishing on the first; step 3 on `noLearning`, then asks what is different (it never learns, so there would be no after-effect either / it learns faster / it misses the other way), finishing on the first;
  - the dart lands without flight animation in either view, so calm view only hides any flourish;
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `with goggles on, a healthy thrower's miss shrinks to a hit within 12 throws`;
  - `taking the goggles off misses the other way, then fades`;
  - `a damaged cerebellum still misses after 10 throws` (|error| ≥ 8 on the tenth);
  - `switching the cerebellum forgets the learned aim`;
  - `the same seed gives the same throws`.
- [ ] **Step 2:** Run `npx vitest run src/sims/prism`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three steps can be finished in calm view`;
  - `damaged throws don't count towards step 1`;
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh.
- [ ] **Step 6: Commit** `feat(lab): prism goggles — learning from misses, and the after-effect`.

### Task 5: Art for the Bites and the Case

**Files:**
- Create in `src/illustrations/`:
  - `cerebellumParts.tsx`: `CerebellumPartsArt`, the cerebellum from behind and below with the vermis, the parts beside it, the hemispheres and the flocculonodular lobe, each with what it handles;
  - `purkinjeCircuit.tsx`: `PurkinjeCircuitArt`, mossy fibre → granule cells → parallel fibres across a Purkinje cell's fan; one climbing fibre from the inferior olive wrapping it; output to a deep nucleus marked as inhibiting;
  - `doubleCrossing.tsx`: `DoubleCrossingArt`, right cerebellum → left thalamus and motor cortex → back across in the corticospinal tract → right arm;
  - `efferenceCopy.tsx`: `EfferenceCopyArt`, command → muscles; copy → prediction; senses → comparison; what is left over is felt;
  - `cerebellumBack.tsx`: `CerebellumBackArt` and `CEREBELLUM_BACK_REGIONS` (`motor-strip-left`, `motor-strip-right`, `cerebellum-left`, `cerebellum-right`, `vermis`, `brainstem`), the brain from behind, so the person's left is on our left, labelled "their left / their right" (zh 身体左侧 / 身体右侧, as in `motor-path`).
- Modify: `registry.tsx` (ILLUSTRATIONS `cerebellum-parts`, `purkinje-circuit`, `double-crossing`, `efference-copy`, `cerebellum-back`; FIGURES `cerebellum-back`), `artText.ts`.

- [ ] **Step 1:** Draw, register and translate. Run `npm test` (includes the art-text scan). Expected: pass.
- [ ] **Step 2:** Render each in en, fr and zh (temporary `src/zz-render-art.test.tsx`, deleted after) and check clipping and overlap, and that `double-crossing` ends on the same side it started.
- [ ] **Step 3: Commit** `feat(art): the cerebellum's parts, the Purkinje circuit, the double crossing, the efference copy and the brain from behind`.

### Task 6: Glossary, Bites and Lab lessons

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u08.yaml`
- Create: `content/lessons/u08/u08-b01.yaml` … `u08-b08.yaml`, `u08-lab-reach.yaml`, `u08-lab-tickle.yaml`, `u08-lab-prism.yaml`

**Glossary:** the spec's list, ids such as `granule-cell`, `parallel-fibre`, `climbing-fibre`, `mossy-fibre`, `inferior-olive`, `deep-cerebellar-nuclei`, `vermis`, `flocculonodular-lobe`, `ataxia`, `dysmetria`, `intention-tremor`, `dysdiadochokinesia`, `efference-copy`, `reafference`, `long-term-depression`, `prism-adaptation`, `eyeblink-conditioning`. A term without an English article is left out; `corollary discharge` is folded into `efference-copy` if they share an article.

**Unit order:** `u08-b01, u08-b02, u08-b03, u08-lab-reach, u08-b04, u08-b05, u08-b06, u08-lab-tickle, u08-b07, u08-b08, u08-lab-prism, u08-case-wobble`. The Case is added in Task 7.

**Bites:** each follows the spec's topic table, with:
- **b01:** `explore3d: [cerebellum]`; the neuron count `verify`;
- **b02:** illustration `purkinje-circuit`;
- **b03:** the list of signs; alcohol named as a fact;
- **b04:** illustration `cerebellum-parts`;
- **b05:** illustration `double-crossing`; a `tap3d` on `cerebellum`;
- **b06:** illustration `efference-copy`; "the cerebellum makes the prediction" `verify`;
- **b07:** links back to Unit 6's glasses; the long-term depression details `verify`;
- **b08:** prism goggles, eyeblink conditioning, skill.

**Labs:** `simplified` notes per the spec (reach: many causes, vision also helps; tickle: a rough rating of a feeling, curve `verify`; prism: also eyes and arm, not just the cerebellum, Thach `verify`). All three intros mention the calm view.

- [ ] **Step 1:** Look up and add the glossary terms. Run `npx vitest run tests/realContent.test.ts`. Expected: pass.
- [ ] **Step 2:** Write the 11 lesson files and the unit list (without the Case). Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each lesson in headless Chrome.
- [ ] **Step 4: Commit** `content(u08): the cerebellum — eight Bites, finger to nose, tickle yourself and prism goggles`.

### Task 7: Case 1

**Files:**
- Create: `content/lessons/u08/u08-case-wobble.yaml`
- Modify: `content/units/u08.yaml` (append it)
- Test: `tests/u08Case.test.ts`

**Content:** per the spec: the story (63, sudden dizziness and vomiting, right hand misses the cup, veers right, slurred speech), 4 clues (clue 1: strength, reflexes and toes normal; clue 2: right finger-to-nose overshoot and wobble, irregular tapping; clue 3: same side; clue 4: the scan, leading to the final call), and the final `tap2d` on `cerebellum-back`, answer `cerebellum-right`, with explanations for all six regions, plus the solved text. Clinical specifics are marked `verify`.

- [ ] **Step 1: Write the failing test** `tests/u08Case.test.ts`: `the wobble Case's answer is the right cerebellar hemisphere and every region is explained`; `the figure puts their right on our right` (the `cerebellum-right` region's centre lies right of `cerebellum-left`'s).
- [ ] **Step 2:** Run it. Expected: FAIL (no Case file). Write the Case in all three languages. Expected: PASS; `npm test` passes.
- [ ] **Step 3:** Play it end to end in headless Chrome, with one wrong tap.
- [ ] **Step 4: Commit** `content(u08): Case 1 — the wobble`.

### Task 8: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** The desktop path shows Unit 8 with 12 lessons and the Case last, and its list entry shows "0/12".
