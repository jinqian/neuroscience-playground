# Unit 7 (Voluntary Movements) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Unit 7:
- 10 Bites;
- the "Squeeze" and "Reflex hammer" Labs;
- the slipped-disc Case.

**Architecture:**
- **Labs:** each is a pure model plus a view in `src/sims/<id>/`, registered in `src/lab/registry.ts`. Both use the shared calm view from `src/sims/calm.tsx` (`useCalmView`, `useTicker`, `CalmSwitch`, `TICK_S`, `TICKS_PER_SECOND`).
- **2D art:** in `src/illustrations/`, registered in `registry.tsx`. All drawn text goes through `ART_TEXT`.
- **3D:** no new meshes.

**Tech Stack:** Vite, React 19, TypeScript, zod, Vitest and Testing Library. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-04-unit-7-voluntary-movements-design.md`

## Global Constraints

- **Languages:** every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts` (scratchpad `addui.py`); drawn text goes through `ART_TEXT` (check for duplicate keys).
- **Glossary terms:** each new one has `unit: u07` and Wikipedia links (en always; fr and zh where an article exists, looked up with the scratchpad's `wiki.mjs` / `exists.mjs`). Reuse ids that already exist (`motor-neuron`, `spinal-cord`, `primary-motor-cortex`, `internal-capsule`, `cerebellum`, `stroke`, `proprioception`, `neuromuscular-junction`, `peripheral-neuropathy`, `contralateral`).
- **Wording:** no developer metaphors, British spelling, no medical advice. A treatment is named as a fact, never as instructions to try.
- **Reflex reading:** lower motor neuron damage → weak or absent reflex (with wasting); upper → brisk (with Babinski sign). Every model, drawing and text agrees.
- **Recruitment:** in normal order small, slow units join first; fast units tire, slow ones barely.
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions; match questions have ≥3 pairs with distinct answers.
  - Labs have intro cards, a sim, a goal, a `simplified` note and 2–3 reflection questions.
  - The Case is last in `u07`, has no top-level `verify`, and explains every region of its figure.
- **Motion:** both Labs can be finished in calm view; calm view is on at mount when `prefers-reduced-motion: reduce` matches.
- **Commits:** use the repo-local git config, and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no errors.

## Review Focus

1. **Effort dragged quickly up and down:** no unit's force is ever negative, force is 0 at effort 0 in both orders, and a unit below its threshold gives nothing. Test in Task 1.
2. **Leaving the egg band:** the 3-second hold restarts when the force leaves 5–10%; calm view's "Next second" counts as 10 ticks of holding. Test in Task 1.
3. **Rest after the squeeze:** tired units recover at rest; task 3 passes only on a real fall below 70% during a full hold, never on letting go of the slider. Test in Task 1.
4. **Tapping again mid-kick, switching patient mid-kick, or leaving the Lab:** no stacked timers; the readout belongs to the current patient; nothing updates after unmount. Test in Task 2.
5. **A reinforced healthy kick is never "brisk":** test in Task 2.

---

### Task 1: Squeeze Lab (`sim: recruit`)

**Files:**
- Create: `src/sims/recruit/model.ts`, `model.test.ts`, `RecruitSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`recruit`), the `ui.*.ts` strings, `src/theme.css`

**Interfaces:**
- Consumes: `useCalmView`, `useTicker`, `CalmSwitch`, `TICK_MS`, `TICK_S`, `TICKS_PER_SECOND` from `src/sims/calm.tsx`.
- Produces, in `model.ts` (effort and force in %, unit 0 smallest):
  - `N_UNITS = 10`; `RATIO = 50` (biggest / smallest); `STRENGTHS: number[]` geometric, summing to 100;
  - `THRESHOLDS: number[]` = `2 + 9·i` for normal order (2 … 83); reversed order gives unit `i` the threshold of unit `9 − i`;
  - `MIN_FRAC = 0.3`, `RAMP = 17`; `unitForce(i, effort, order, fatigue)` = 0 below threshold, else `STRENGTHS[i]·fatigue[i]·(MIN_FRAC + (1 − MIN_FRAC)·min(1, (effort − thr)/RAMP))`;
  - `FAST_FROM = 6` (units 6–9 are fast and pale; 0–3 slow and red; 4–5 in between); fatigue rates per second while active: fast `0.08`, middle `0.03`, slow `0.003`; `FATIGUE_FLOOR = 0.2`; recovery `0.1`/s when inactive, up to 1;
  - `EGG_MIN = 5`, `EGG_MAX = 10`, `EGG_HOLD_S = 3`, `TIRED_BELOW = 0.7`;
  - `type Order = 'small-first' | 'big-first'`;
  - `type RecruitState = { effort: number; order: Order; fatigue: number[]; inBandTicks: number; peak: number; t: number; trace: number[] }`;
  - `initial(): RecruitState`; `setEffort(s, e)` (clamped 0–100); `setOrder(s, o)` (resets fatigue, band count and peak);
  - `force(s): number`, `active(s): boolean[]`;
  - `step(s, dt): RecruitState`: fatigue and recovery, `inBandTicks` (+1 in band, else 0), `peak` = highest force seen since effort last reached 100 (reset when effort < 100), trace (last 80);
  - `eggHeld(s)` = `inBandTicks·TICK_S ≥ EGG_HOLD_S` in small-first order;
  - `eggBroken(s)` = `force(s) > EGG_MAX && s.effort ≤ EGG_MAX`;
  - `squeezeTired(s)` = `s.effort === 100 && s.peak > 0 && force(s) < TIRED_BELOW·s.peak`;
  - `type RecruitTask = 'egg' | 'big-first' | 'squeeze'`, `RECRUIT_TASKS`.
- **View:**
  - a hand with a grip that tightens with force; an effort slider; a "Big units first" switch (shown from task 2);
  - 10 motor units drawn by size, red to pale; active ones lit with firing ticks;
  - a force bar with the egg band in tasks 1–2; a force trace;
  - task 1 passes on `eggHeld`; task 2 passes on `eggBroken` in big-first order ("the egg breaks"), then the order returns to small-first; task 3 passes on `squeezeTired`, then asks which units tired (small red / big pale / all the same) and finishes on "big pale";
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `strengths rise steeply and add up to 100`;
  - `small units join first: at 30% effort only the smallest units are active`;
  - `no force below threshold, none at effort 0 in either order, never negative` (sweep 0→100→0 in both orders);
  - `a unit joins at 30% of its strength`;
  - `the egg can be held with small units first` (some effort gives force within 5–10%);
  - `with big units first the first unit already breaks the egg` (lowest effort with force > 0 gives force > 10);
  - `fast units tire, slow ones barely` (10 s at 100%: unit 9's fatigue ≤ 0.4, unit 0's ≥ 0.95);
  - `a full squeeze falls below 70% within 8 s`;
  - `tired units recover at rest`;
  - `the egg hold restarts when the force leaves the band`.
- [ ] **Step 2:** Run `npx vitest run src/sims/recruit`. Expected: FAIL. Implement the model. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three tasks can be finished in calm view`;
  - `letting go of a full squeeze doesn't pass task 3`;
  - `goalMet mounts finished`;
  - `unmounting with the timer running stops it` (fake timers).
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh (a temporary lesson file may be written now; it is finished in Task 4).
- [ ] **Step 6: Commit** `feat(lab): squeeze — motor units recruited smallest first`.

### Task 2: Reflex hammer Lab (`sim: hammer`)

**Files:**
- Create: `src/sims/hammer/model.ts`, `model.test.ts`, `HammerSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`hammer`), the `ui.*.ts` strings, `src/theme.css`

**Interfaces:**
- Consumes: `useCalmView`, `CalmSwitch` from `src/sims/calm.tsx`.
- Produces, in `model.ts`:
  - `type Patient = 'healthy' | 'a' | 'b'`;
  - `kickAngle(p, reinforced): number`: healthy 20 / 30, A 0 / 0, B 50 / 55 (degrees);
  - `type Grade = 'absent' | 'reduced' | 'normal' | 'brisk'`; `grade(angle)`: 0 → absent, < 10 → reduced, ≤ 35 → normal, else brisk;
  - `spreads(p)`: true only for B (the other thigh twitches);
  - `type LoopStep = 'spindle' | 'sensory' | 'synapse' | 'motor' | 'muscle' | 'relax' | 'kick'`, `LOOP: LoopStep[]` in that order;
  - `reached(p): LoopStep[]`: all for healthy and B; A stops at `motor` (the break is on the motor fibre to the thigh muscle);
  - `type Level = 'lower' | 'upper'`; `damageLevel(p: 'a' | 'b'): Level` → A lower, B upper;
  - `type HammerStep = 'tap-healthy' | 'reinforce' | 'classify'`, `HAMMER_STEPS`.
- **View:**
  - a seated leg from the side and a hammer; the loop drawing beside it, lighting `reached(p)` one step every 150 ms after a tap (calm view: all at once, the kick shown as a before-and-after still); a break mark on A's loop;
  - Tap; "Hook fingers and pull"; patient picker; readout of grade (and "the other thigh twitches too" for B);
  - a new tap or patient switch cancels the running animation; the timer is cleared on unmount;
  - step 1 passes on a healthy tap; step 2 on a reinforced healthy tap; step 3 shows, for each patient once tapped, "nerve or motor neurons (lower)" / "brain or spinal cord above (upper)", and passes when both are right;
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `a healthy kick is normal, and stays normal when reinforced but bigger`;
  - `patient A has no kick, even reinforced, and the loop stops at the motor neuron`;
  - `patient B's kick is brisk and spreads`;
  - `grade boundaries` (0, 9, 10, 35, 36);
  - `A is lower and B upper motor neuron damage`.
- [ ] **Step 2:** Run `npx vitest run src/sims/hammer`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three steps can be finished in calm view`;
  - `switching patient mid-kick shows the new patient's readout` (fake timers);
  - `tapping twice mid-kick and unmounting leaves no timers` (`vi.getTimerCount() === 0`);
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh.
- [ ] **Step 6: Commit** `feat(lab): the reflex hammer — the stretch reflex and where damage lies`.

### Task 3: Art for the Bites and the Case

**Files:**
- Create in `src/illustrations/`:
  - `motorHierarchy.tsx`: `MotorHierarchyArt`, levels from cortex (motor strip, areas in front) to brainstem, spinal cord, motor neuron, muscle; upper and lower motor neurons marked; side arrows for cerebellum and basal ganglia;
  - `motorPath.tsx`: `MotorPathArt` and `MOTOR_PATH_REGIONS` (`motor-strip`, `internal-capsule`, `brainstem`, `spinal-cord`, `front-horn`, `nerve-root`, `thigh-muscle`): from the left motor strip, crossing in the lower brainstem, to the right thigh;
  - `fibreTypes.tsx`: `FibreTypesArt`, slow (red) and fast (pale) fibres side by side with "tires slowly / quickly";
  - `motorUnits.tsx`: `MotorUnitsArt`, a small motor neuron with few fibres and a big one with many;
  - `stretchReflex.tsx`: `StretchReflexArt`, spindle → sensory fibre → one synapse → motor neuron → thigh muscle, and an interneuron relaxing the back of the thigh;
  - `gammaLoop.tsx`: `GammaLoopArt`, a spindle going slack as the muscle shortens without gamma, and staying taut with gamma;
  - `walkingRhythm.tsx`: `WalkingRhythmArt`, two half-centres holding each other back, with alternating left/right bursts.
- Modify: `registry.tsx` (ILLUSTRATIONS `motor-hierarchy`, `motor-path`, `fibre-types`, `motor-units`, `stretch-reflex`, `gamma-loop`, `walking-rhythm`; FIGURES `motor-path`), `artText.ts`.

- [ ] **Step 1:** Draw, register and translate. Run `npm test` (includes the art-text scan). Expected: pass.
- [ ] **Step 2:** Render each in en and zh (temporary `src/zz-render-art.test.tsx`, deleted after) and check clipping and overlap, and that `motor-path` crosses sides in the brainstem.
- [ ] **Step 3: Commit** `feat(art): the motor hierarchy, the motor path, fibres, motor units, the stretch reflex, the gamma loop and the walking rhythm`.

### Task 4: Glossary, Bites and Lab lessons

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u07.yaml`
- Create: `content/lessons/u07/u07-b01.yaml` … `u07-b10.yaml`, `u07-lab-recruit.yaml`, `u07-lab-hammer.yaml`

**Glossary:** the spec's list, ids such as `upper-motor-neuron`, `lower-motor-neuron`, `corticospinal-tract`, `premotor-cortex`, `supplementary-motor-area`, `basal-ganglia`, `slow-twitch-fibre`, `fast-twitch-fibre`, `myoglobin`, `motor-unit`, `size-principle`, `muscle-hypertrophy`, `muscle-atrophy`, `stretch-reflex`, `patellar-reflex`, `muscle-spindle`, `alpha-motor-neuron`, `gamma-motor-neuron`, `interneuron`, `reciprocal-inhibition`, `spasticity`, `babinski-sign`, `jendrassik-manoeuvre`, `central-pattern-generator`, `apraxia`, `duchenne-smile`, `radiculopathy`, `disc-herniation`. A term without an English article is left out.

**Unit order:** `u07-b01, u07-b02, u07-b03, u07-b04, u07-lab-recruit, u07-b05, u07-b06, u07-b07, u07-lab-hammer, u07-b08, u07-b09, u07-b10, u07-case-disc`. The Case is added in Task 5.

**Bites:** each follows the spec's topic table, with:
- **b01:** illustration `motor-hierarchy`, a `tap3d` on `motor-strip`;
- **b03:** illustration `fibre-types`; "only the fastest type is truly pale" `verify`;
- **b04:** illustration `motor-units`;
- **b07:** illustration `stretch-reflex`;
- **b08:** illustration `gamma-loop`; reinforcement's mechanism `verify`;
- **b09:** illustration `walking-rhythm`; a `tap2d` on `cns-pns` answer `spinal-cord`; the CPG claim "in animals", human evidence `verify`;
- **b10:** a `tap3d` on `motor-strip` (the planning areas lie just in front of it); the smile-at-a-joke claim `verify`.

**Labs:** `simplified` notes per the spec (hammer: 0–4 scale, 20–30 ms `verify`, reflexes absent right after sudden damage; squeeze: hundreds of units, sped-up fatigue). The hammer Lab doesn't name gamma motor neurons. Both intros mention the calm view.

- [ ] **Step 1:** Look up and add the glossary terms. Run `npx vitest run tests/realContent.test.ts`. Expected: pass.
- [ ] **Step 2:** Write the 12 lesson files and the unit list (without the Case). Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each lesson in headless Chrome.
- [ ] **Step 4: Commit** `content(u07): voluntary movements — ten Bites, the squeeze Lab and the reflex hammer`.

### Task 5: The Case

**Files:**
- Create: `content/lessons/u07/u07-case-disc.yaml`
- Modify: `content/units/u07.yaml` (append it)

**Content:** per the spec: the story (six weeks of back pain), 4 clues with unlock questions (clue 3: the back pain separates a root from the thigh nerve; clue 4: roots around L3–L4, `verify`), and the final `tap2d` on `motor-path`, answer `nerve-root`, with explanations for all seven regions, plus the solved text. Clinical specifics are marked `verify`.

- [ ] **Step 1:** Write it in all three languages. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Play it end to end in headless Chrome, with one wrong tap.
- [ ] **Step 3: Commit** `content(u07): the unit's Case — the knee that gives way`.

### Task 6: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** The desktop path shows Unit 7 with 13 lessons and the Case last, and its list entry shows "0/13".
