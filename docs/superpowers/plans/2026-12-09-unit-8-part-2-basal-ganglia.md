# Unit 8, Part 2 (The Basal Ganglia) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish Unit 8:
- the caudate, putamen and globus pallidus in the 3D brain;
- 8 Bites;
- the switchboard Lab;
- Case 2 (Huntington's) and Case 3 (the trembling hand).

**Architecture:**
- **3D:** six new nodes in `scripts/models/sources.yaml` (`bounds: false`), rebuilt with `npm run build:brain`, plus three structures in `content/structures.yaml`.
- **Lab:** a pure model plus a view in `src/sims/switch/`, registered in `src/lab/registry.ts`, using the shared calm view.
- **2D art:** in `src/illustrations/`, registered in `registry.tsx`, with all drawn text in `ART_TEXT`.
- **Content:** YAML in `content/lessons/u08/`, appended to `content/units/u08.yaml`.

**Tech Stack:** Vite, React 19, TypeScript, zod, Vitest and Testing Library, gltf-transform and meshoptimizer for the model build. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-09-unit-8-part-2-basal-ganglia-design.md`

## Global Constraints

- **Languages:** every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts` (scratchpad `addui.py`); drawn text goes through `ART_TEXT` (check for duplicate keys, including unquoted keys).
- **Glossary terms:** each new one has `unit: u08` and Wikipedia links (en always; fr and zh where an article exists, looked up with the scratchpad's `wiki.mjs`). Reuse ids that exist (`basal-ganglia`, `neurotransmitter`, `thalamus`, `cerebellum`, `intention-tremor`, …: grep first).
- **Wording:** no developer metaphors, British spelling, no medical advice. Treatments (levodopa, deep brain stimulation, medicines that calm chorea) are named as facts, never as something to try.
- **Tremors:** basal ganglia tremor is at rest; cerebellar tremor grows near a target.
- **Dopamine:** loss of dopamine means less movement (Parkinson's); loss of no-go cells means too much movement (Huntington's).
- **Side:** the basal ganglia work with the cortex of the same side, which moves the opposite body; right-sided Parkinson's signs go with the left substantia nigra.
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions; match questions have ≥3 pairs with distinct answers.
  - The Lab has intro cards, a sim, a goal, a `simplified` note and 2–3 reflection questions.
  - Cases have no top-level `verify` and explain every candidate or region.
- **Motion:** the Lab can be finished in calm view; calm view is on at mount when `prefers-reduced-motion: reduce` matches.
- **Commits:** use the repo-local git config (personal email), and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no new errors or warnings.

## Review Focus

1. **The rebuilt brain model moves nothing that existed:** every old node keeps its bounds (checked node by node before and after, to 1e-4), and the new nodes sit on the correct side. Test in Task 1.
2. **Pressing Go again mid-round, changing dopamine or the no-go switch mid-round, or leaving the Lab:** no stacked timers; the readout belongs to the current settings. Test in Task 2.
3. **Dopamine at its extremes (0% and 100%) and with no-go removed at low dopamine:** the model never lets the wanted action's brake rise because of dopamine, and never crashes or gives NaN. Test in Task 2.
4. **Case 2 opens before Case 3:** with b01–b11 done, Case 2 is open and Case 3 locked; the badge comes only after all three Cases. Test in Task 6.
5. **Case 3's side:** the answer is `substantia-nigra-left`, and the back-view figure puts their left on our left. Test in Task 6.

---

### Task 1: The basal ganglia in the 3D brain

**Files:**
- Modify: `scripts/models/sources.yaml`, `public/models/brain.glb` (rebuilt), `content/structures.yaml`, `docs/models/MODELS.md`
- Test: `tests/brainModel.test.ts` (existing; it already checks names and sides)

**Interfaces:**
- Produces: structures `caudate` (`caudate_L` FMA72827, `caudate_R` FMA72826), `putamen` (`putamen_L` FMA72829, `putamen_R` FMA72828), `globus-pallidus` (`globus-pallidus_L` FMA72831, `globus-pallidus_R` FMA72830), each with `units: [u08]`, names and notes in three languages.

- [ ] **Step 1:** Save the current node bounds (a scratch script with gltf-transform). Add the three structures to `structures.yaml`. Run `npx vitest run tests/brainModel.test.ts`. Expected: FAIL (nodes missing from the GLB).
- [ ] **Step 2:** Add the six nodes to `sources.yaml` with `bounds: false`. Run `npm run build:brain`. Run the test. Expected: PASS. Compare every old node's bounds with the saved ones. Expected: unchanged to 1e-4.
- [ ] **Step 3:** Headless check in the Brain Explorer with the translucent cortex: the three structures show and can be picked; try the globus pallidus tap in a `tap3d` question. Record in the ledger whether it can be tapped reliably (decides b10 in Task 5).
- [ ] **Step 4:** Add the rows to `MODELS.md`. Commit `feat(3d): the caudate, putamen and globus pallidus`.

### Task 2: The switchboard Lab (`sim: switch`)

**Files:**
- Create: `src/sims/switch/model.ts`, `model.test.ts`, `SwitchSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`switch`), the `ui.*.ts` strings, `src/ui/theme.css`, `content/lessons/u08/u08-lab-switch.yaml` (written now so the Lab can be checked in the app), `content/units/u08.yaml`

**Interfaces:**
- Consumes: `useCalmView`, `CalmSwitch` from `src/sims/calm.tsx`.
- Produces, in `model.ts`:
  - `type Action = 'cup' | 'nose' | 'foot'`, `ACTIONS`;
  - `type SwitchState = { wanted: Action; dopamine: number; noGoLost: boolean }` (dopamine 0–1, normal 1);
  - `brakes(s): Record<Action, number>`: each brake starts at 1; the wanted action's brake falls by `WANT_DRIVE × go(dopamine)`; the others fall by `OTHER_DRIVE` (a weak, constant pull from the cortex) and are pressed back up by `OTHER_DRIVE × noGo(dopamine)` unless `noGoLost`; clamped 0–1. `go` rises and `noGo` falls with dopamine. Exact constants are the builder's, chosen so the tests pass;
  - `THROUGH = 0.4`: an action gets through when its brake is at or below it;
  - `through(s): Action[]`;
  - `startDelay(s): number | null` (ms for the wanted action, larger as its brake is higher; `null` if it doesn't get through);
  - `type SwitchStep = 'select' | 'low-dopamine' | 'no-go'`, `SWITCH_STEPS`.
- **View:**
  - a circuit drawing: three cortex lamps, three brakes on their paths through the thalamus, the striatum's go and no-go cells, and dopamine from the substantia nigra; lamps light for actions that get through;
  - choose the wanted action; dopamine slider (0–100%, step 5); "lose the no-go cells" switch; Go runs a round (brakes slide over about 1 s; calm view shows the end state at once);
  - step 1 passes on a round at 100% dopamine, no-go intact, where only the wanted action gets through; step 2 on a round with no-go intact where the wanted action is through but slow (`startDelay` above `SLOW_MS`) or not through, then asks what this looks like in a person (slowness: Parkinson's / extra movements / weakness), finishing on slowness; step 3 on a round at dopamine ≥ 80% with no-go lost where an unwanted action gets through, then asks which disease (Huntington's / Parkinson's / a stroke), finishing on Huntington's;
  - a new round or a setting change cancels the running one; timers cleared on unmount; `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `with normal dopamine only the wanted action gets through`;
  - `less dopamine makes the wanted action slower, and below some level it doesn't get through`;
  - `less dopamine never lets an unwanted action through while no-go cells work`;
  - `losing the no-go cells lets an unwanted action through`;
  - `dopamine never raises the wanted action's brake` (sweep 0–1);
  - `the extremes give numbers, not NaN`.
- [ ] **Step 2:** Run `npx vitest run src/sims/switch`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three steps can be finished in calm view`;
  - `step 3 doesn't pass at low dopamine`;
  - `pressing Go twice and unmounting leaves no timers`;
  - `changing dopamine mid-round shows the new settings' result`;
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view and the lesson. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh.
- [ ] **Step 6: Commit** `feat(lab): the switchboard — go, no-go and dopamine`.

### Task 3: Art

**Files:**
- Create in `src/illustrations/`:
  - `bgBrake.tsx`: `BgBrakeArt`, the loop cortex → striatum → globus pallidus (output) → thalamus → cortex, with the brake on;
  - `bgCircuit.tsx`: `BgCircuitArt` (shared by `bg-anatomy` with labels and `bg-circuit` as the tappable figure) and `BG_CIRCUIT_REGIONS` (`striatum`, `globus-pallidus`, `thalamus`, `subthalamic-nucleus`, `substantia-nigra-left`, `substantia-nigra-right`, `motor-strip`, `cerebellum`), a section seen from behind (their left on our left);
  - `bgPathways.tsx`: `BgPathwaysArt`, go and no-go pathways with dopamine exciting go and quieting no-go;
  - `dopamineSignal.tsx`: `DopamineSignalArt`, three firing traces (better than expected: burst; as expected: no change; worse than expected: pause);
  - `twoTremors.tsx`: `TwoTremorsArt`, a hand trembling at rest that stills on reaching, beside a hand that trembles more near a target.
- Modify: `registry.tsx` (ILLUSTRATIONS `bg-brake`, `bg-anatomy`, `bg-pathways`, `dopamine-signal`, `two-tremors`; FIGURES `bg-circuit`), `artText.ts`.

- [ ] **Step 1:** Draw, register and translate. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Render each in en, fr and zh (temporary `src/zz-render-art.test.tsx`, deleted after) and fix clipping and overlap.
- [ ] **Step 3: Commit** `feat(art): the brake, the basal ganglia circuit, go and no-go, the dopamine signal and two tremors`.

### Task 4: Glossary and Bites b09–b16

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u08.yaml`
- Create: `content/lessons/u08/u08-b09.yaml` … `u08-b16.yaml`

**Glossary:** the spec's list, ids such as `striatum`, `caudate-nucleus`, `putamen`, `globus-pallidus`, `subthalamic-nucleus`, `substantia-nigra`, `dopamine`, `direct-pathway`, `indirect-pathway`, `reward-prediction-error`, `operant-conditioning`, `chunking`, `habit`, `parkinsons-disease`, `levodopa`, `deep-brain-stimulation`, `bradykinesia`, `micrographia`, `huntingtons-disease`, `chorea`, `huntingtin`, `obsessive-compulsive-disorder`, `tourette-syndrome`. A term without an English article is left out; a term whose article redirects to another term's is folded into it.

**Unit order (final):** Part 1's 12, then `u08-b09, u08-b10, u08-b11, u08-lab-switch, u08-case-dance, u08-b12, u08-b13, u08-b14, u08-b15, u08-b16, u08-case-tremor`. Cases are added in Tasks 5–6.

**Bites:** each follows the spec's topic table, with:
- **b09:** illustration `bg-brake`;
- **b10:** illustration `bg-anatomy`; `tap3d` on `caudate` and `putamen`; the globus pallidus as `tap3d` if Task 1 found it tappable, else `tap2d` on `bg-circuit`;
- **b11:** illustration `bg-pathways`; D1/D2 `verify`;
- **b12:** illustration `dopamine-signal`; the prediction-error framing `verify`;
- **b13:** chunk start/end marking `verify`;
- **b14:** levodopa and deep brain stimulation named as facts; one-sided start `verify`;
- **b15:** addiction, OCD and Tourette links `verify`;
- **b16:** illustration `two-tremors`.

- [ ] **Step 1:** Look up and add the glossary terms. Run `npx vitest run tests/realContent.test.ts`. Expected: pass.
- [ ] **Step 2:** Write the 8 Bites and update the unit list. Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each Bite in headless Chrome, including the 3D taps.
- [ ] **Step 4: Commit** `content(u08): the basal ganglia — eight Bites`.

### Task 5: Case 2

**Files:**
- Create: `content/lessons/u08/u08-case-dance.yaml`
- Modify: `content/units/u08.yaml`
- Test: `tests/u08Cases.test.tsx` (new; Task 6 adds to it)

**Content:** per the spec: the story (41, fidgety dance-like movements, irritability, mother affected), 4 clues (chorea and the no-go pathway; normal strength and coordination; the inheritance, one in two, `verify`; the shrunken caudate), and the final `tap3d` with candidates `caudate`, `putamen`, `globus-pallidus`, `thalamus`, `cerebellum`, answer `caudate`, each explained, plus a short factual solved text.

- [ ] **Step 1: Write the failing test** `case 2's answer is the caudate and every candidate is explained`.
- [ ] **Step 2:** Run it. Expected: FAIL. Write the Case. Expected: PASS; `npm test` passes.
- [ ] **Step 3:** Play it end to end in headless Chrome, with one wrong tap.
- [ ] **Step 4: Commit** `content(u08): Case 2 — the dance`.

### Task 6: Case 3

**Files:**
- Create: `content/lessons/u08/u08-case-tremor.yaml`
- Modify: `content/units/u08.yaml`, `tests/u08Cases.test.tsx`

**Content:** per the spec: the story (68, right hand trembles at rest and stops on reaching, small handwriting, short steps, less expressive face), 4 clues (tremor at rest, finger to nose accurate; slowness that shrinks with repetition and stiffness, strength normal; started on the right, `verify`; reduced dopamine worse on the left, and why), the final `tap2d` on `bg-circuit`, answer `substantia-nigra-left`, every region explained, and the solved text with treatments named as facts.

- [ ] **Step 1: Write the failing tests:**
  - `case 3's answer is the left substantia nigra and every region is explained`;
  - `the circuit figure puts their left on our left` (the left nigra's drawn centre lies left of the right one's);
  - `in the real unit, Case 2 opens before Case 3` (with b01–b11 done: `u08-case-dance` open, `u08-case-tremor` locked; with every Bite done: both open).
- [ ] **Step 2:** Run them. Expected: FAIL. Write the Case. Expected: PASS; `npm test` passes.
- [ ] **Step 3:** Play it end to end in headless Chrome, with a tap on the right substantia nigra first.
- [ ] **Step 4: Commit** `content(u08): Case 3 — the trembling hand`.

### Task 7: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** The home page shows Unit 8 with "0/23", and the Brain Explorer lists the three new structures.
