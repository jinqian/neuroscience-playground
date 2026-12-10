# Unit 9 (Homeostasis) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Unit 9:
- 10 Bites;
- the thermostat Lab;
- the Case "Growing again";
- no new 3D parts.

**Architecture:**
- **3D:** only `units` on existing structures in `content/structures.yaml`.
- **Lab:** a pure model plus a view in `src/sims/thermostat/`, registered in `src/lab/registry.ts`, using the shared calm view (the switchboard pattern).
- **2D art:** in `src/illustrations/`, registered in `registry.tsx`, with drawn text in `ART_TEXT`.
- **Content:** YAML in `content/lessons/u09/` and `content/units/u09.yaml`.

**Tech Stack:** Vite, React 19, TypeScript, zod, Vitest and Testing Library. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-10-unit-9-homeostasis-design.md`

## Global Constraints

- **Languages:** every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts` (scratchpad `addui.py`); drawn text goes through `ART_TEXT` (check for duplicate keys, including unquoted keys).
- **Glossary terms:** each new one has `unit: u09` and Wikipedia links (en always; fr and zh where an article exists, looked up one title at a time with the scratchpad's `wiki.mjs`, minding the rate limit). Reuse ids that exist (`hypothalamus`, `pituitary-gland`, `pituitary-adenoma`, `optic-chiasm`, `brainstem`, `autonomic-nervous-system`, `sympathetic-nervous-system`, `parasympathetic-nervous-system`, `spinal-cord`, `visual-field`, `bitemporal-hemianopia`: grep first).
- **Wording:** no developer metaphors, British spelling, no medical advice. Treatments and help are named as facts, never as instructions. b04 (after childbirth) is factual and kind.
- **Fever:** the target rises, so the person shivers and feels cold while the temperature climbs. **Heatstroke:** the target is normal and the body cannot keep up. **Hot flash:** the comfortable band narrows; the target is unchanged.
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions; match questions have ≥3 pairs with distinct answers.
  - The Lab has intro cards, a sim, a goal, a `simplified` note and 2–3 reflection questions.
  - The Case has no top-level `verify` and explains every candidate.
- **Motion:** the Lab can be finished in calm view; calm view is on at mount when `prefers-reduced-motion: reduce` matches.
- **Commits:** use the repo-local git config (personal email), and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no new errors or warnings.

## Review Focus

1. **Changing a setting or pressing Run again mid-run, or leaving the Lab:** no stacked timers; the readout and step check belong to the current settings. Test in Task 2.
2. **Settings at their extremes (coldest room at rest, hottest room with hard work, target at its highest):** the model gives finite numbers and the responses stay within 0–1. Test in Task 2.
3. **A fever run judged in calm view:** step 2 is judged on the run's result (the body shivered and felt cold while above 37 °C and below the target), not on an animation frame. Test in Task 2.
4. **A hot flash does not change the target**, and sweating stops once it ends. Test in Task 2.
5. **The Case's 3D taps:** the pituitary can be tapped, and a wrong tap on a distractor explains it. Checked headlessly in Task 1 and pinned in Task 5.

---

### Task 1: Unit 9 in the 3D brain (no new meshes)

**Files:**
- Modify: `content/structures.yaml` (add `u09` to `units` of `hypothalamus`, `pituitary`, `optic-chiasm`, `thalamus`)

- [ ] **Step 1:** Add `u09` to the four structures. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Headless check (dev server, scratchpad `shot.mjs` with `@click`): in a temporary `tap3d` question (or the Explorer's "Unit 9 only" filter with the translucent cortex), tap each of `hypothalamus`, `pituitary`, `optic-chiasm`, `thalamus` at desktop and phone width. Record in the ledger which are reliably tappable. This decides b02, b03 and the Case's final call (spec's fallback rules).
- [ ] **Step 3: Commit** `feat(3d): Unit 9 uses the hypothalamus, pituitary, optic chiasm and thalamus`.

### Task 2: The thermostat Lab (`sim: thermostat`)

**Files:**
- Create: `src/sims/thermostat/model.ts`, `model.test.ts`, `ThermostatSim.tsx`, `sim.test.tsx`
- Modify: `src/lab/registry.ts` (`thermostat`), the `ui.*.ts` strings, `src/ui/theme.css`, `content/lessons/u09/u09-lab-thermostat.yaml` (written now so the Lab can be checked in the app), `content/units/u09.yaml` (temporarily `[u09-lab-thermostat]`)

**Interfaces:**
- Consumes: `useCalmView`, `CalmSwitch` from `src/sims/calm.tsx`.
- Produces, in `model.ts`:
  - `type Effort = 'rest' | 'hard'`;
  - `type ThermoSettings = { room: number; effort: Effort; target: number; flash: boolean }` (room in °C, about 0–45; target 37–40, normal 37);
  - `type Responses = { shiver: number; sweat: number; skinFlow: number }` (each 0–1; `skinFlow` 0 narrow, 0.5 normal, 1 wide);
  - `responses(core, s): Responses`: below the band around the target → narrow vessels, then shivering, harder further below; above → wide vessels and sweating, harder further above; the band is narrow normally (about ±0.2 °C) and much narrower during a flash (so 37 °C counts as above);
  - `feels(core, s): 'cold' | 'comfortable' | 'hot'`: from the difference from the target, not the temperature;
  - `step(core, s, dt): number`: heat from effort + shivering, minus heat lost to the room through the skin (scaled by `skinFlow`; negative when the room is hotter than the skin) and by sweating (capped); returns the new core;
  - `type ThermoRun = { trace: number[]; final: number; maxSweat: number; shiveredAbove37: boolean; feltColdAbove37: boolean; flushedAt37: boolean }`;
  - `run(start, s, minutes): ThermoRun`: fixed steps;
  - `type ThermoStep = 'hold' | 'fever' | 'heatstroke'`, `THERMO_STEPS`;
  - exact constants are the builder's, chosen so the tests pass.
- **View:**
  - a figure in a room: skin colour from `skinFlow`, sweat drops, a shiver wobble (none in calm view), a "feels" label, and a core thermometer with the target marker; a temperature trace below;
  - controls: room slider, effort choice, target slider (37–40 °C, step 0.5), a "hot flash" button, Run;
  - a run animates the trace over a few seconds; calm view shows the finished trace at once; judging happens when the run finishes, in the handler;
  - step 1 (`hold`) passes after one run in a cold room (≤10 °C) and one in a hot room (≥32 °C), both with target 37 at rest, with the core staying within 0.5 °C of 37; step 2 (`fever`) passes on a run with target ≥38.5 in a mild room where `shiveredAbove37` and `feltColdAbove37`, then asks "Why does the body shiver at 38 °C?" (the target is higher / the room is cold / the muscles are weak), finishing on the target; step 3 (`heatstroke`) passes on a run with target 37, room ≥38 °C and hard effort where `final > 40` and `maxSweat` is 1, then asks "What is different from the fever?" (the target is still 37 °C and the body is overwhelmed / the target rose / the body stopped sweating), finishing on the first;
  - a hint when the settings don't fit the current step (`thNeed…` strings, the switchboard pattern);
  - Run again or a setting change cancels the running run; timers cleared on unmount; `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `with a normal target the core stays within half a degree in a cold room and a hot room`;
  - `cold brings shivering and narrow vessels; heat brings sweating and wide vessels`;
  - `a raised target makes the body shiver and feel cold above 37 °C`;
  - `a hot room with hard work passes 40 °C with sweating at its maximum`;
  - `a hot flash brings flushing and sweating at 37 °C without changing the target, and stops when it ends`;
  - `the extremes give finite numbers and responses within 0 to 1`.
- [ ] **Step 2:** Run `npx vitest run src/sims/thermostat`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `all three steps can be finished in calm view`;
  - `the fever step is not passed with a normal target`;
  - `running twice and unmounting leaves no timers`;
  - `changing the room mid-run shows the new settings' result`;
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them. Expected: FAIL. Implement the view and the lesson. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, both views, en and zh.
- [ ] **Step 6: Commit** `feat(lab): the thermostat — holding 37 °C, fever and heatstroke`.

### Task 3: Art

**Files:**
- Create in `src/illustrations/`:
  - `homeostasisLoop.tsx`: set point, sensor, comparison, correction, with temperature as the example;
  - `hypothalamusPituitary.tsx`: `HypothalamusPituitaryArt` (illustration with labels and a tappable figure) and `HYP_PIT_REGIONS` (`hypothalamus`, `pituitary`, `optic-chiasm`, `thalamus`): the hypothalamus above the stalk, axons into the back lobe, portal vessels to the front lobe, the chiasm in front, the thalamus above;
  - `heatBalance.tsx`: ways of gaining and losing heat;
  - `feverVsHeatstroke.tsx`: two traces against the target;
  - `breathingControl.tsx`: brainstem rhythm, carbon dioxide sensors near the brainstem, oxygen sensors in the neck, the diaphragm;
  - `bladderControl.tsx`: cortex, pons centre, spinal cord, bladder muscle, sphincter;
  - `sleepNight.tsx`: a hypnogram over about 8 hours;
  - `sleepClock.tsx`: sleep pressure and the 24-hour clock wave, with light reaching the clock above the chiasm.
- Modify: `registry.tsx` (ILLUSTRATIONS `homeostasis-loop`, `hypothalamus-pituitary`, `heat-balance`, `fever-vs-heatstroke`, `breathing-control`, `bladder-control`, `sleep-night`, `sleep-clock`; FIGURES `hypothalamus-pituitary`), `artText.ts`.

- [ ] **Step 1:** Draw, register and translate. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Render each in en, fr and zh (temporary `src/zz-render-art.test.tsx`, deleted after) and fix clipping and overlap.
- [ ] **Step 3: Commit** `feat(art): homeostasis, the hypothalamus and pituitary, heat, breathing, the bladder and sleep`.

### Task 4: Glossary and Bites b01–b10

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u09.yaml`
- Create: `content/lessons/u09/u09-b01.yaml` … `u09-b10.yaml`

**Glossary:** the spec's list, ids such as `homeostasis`, `negative-feedback`, `oxytocin`, `vasopressin`, `growth-hormone`, `gigantism`, `acromegaly`, `hypophyseal-portal-system`, `postpartum-depression`, `maternity-blues`, `postpartum-psychosis`, `thermoregulation`, `fever`, `hyperthermia`, `hot-flash`, `shivering`, `perspiration`, `preoptic-area`, `respiratory-centre`, `central-chemoreceptor`, `urinary-bladder`, `pontine-micturition-centre`, `urinary-incontinence`, `rem-sleep`, `nrem-sleep`, `circadian-rhythm`, `suprachiasmatic-nucleus`, `melatonin`, `adenosine`, `caffeine`, `narcolepsy`, `jet-lag`. A term without an English article is left out; a term whose article redirects to another's is folded into it.

**Unit order (final):** `u09-b01, u09-b02, u09-b03, u09-b04, u09-b05, u09-lab-thermostat, u09-b06, u09-b07, u09-b08, u09-b09, u09-b10, u09-case-growing`. Until Task 5, the list ends at b10 (a unit without a Case may end with a Bite).

**Bites:** each follows the spec's topic table, with:
- **b01:** illustration `homeostasis-loop`;
- **b02:** `tap3d` on `hypothalamus` (or `tap2d` on `hypothalamus-pituitary` if Task 1 found it unreliable); size `verify`;
- **b03:** illustration `hypothalamus-pituitary`; `tap3d` on `pituitary` (same fallback);
- **b04:** facts only; either-parent claim `verify`;
- **b05:** illustration `heat-balance`; preoptic area and brown fat `verify`;
- **b06:** illustration `fever-vs-heatstroke`; the 40 °C threshold and the hot-flash band `verify`;
- **b07:** illustration `breathing-control`; `verify` on sleep and brainstem breathing problems;
- **b08:** illustration `bladder-control`; problems `verify`; refers to Unit 2's spinal injury Bite;
- **b09:** illustration `sleep-night`; parasomnias `verify`;
- **b10:** illustration `sleep-clock`.

- [ ] **Step 1:** Look up and add the glossary terms. Run `npx vitest run tests/realContent.test.ts`. Expected: pass.
- [ ] **Step 2:** Write the 10 Bites and update the unit list. Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each Bite in headless Chrome, including the 3D taps.
- [ ] **Step 4: Commit** `content(u09): homeostasis — ten Bites`.

### Task 5: The Case "Growing again"

**Files:**
- Create: `content/lessons/u09/u09-case-growing.yaml`
- Modify: `content/units/u09.yaml` (final order)
- Test: `tests/u09Case.test.tsx` (new)

**Content:** per the spec: Marc, 46 (he/him); 5 clues (hands, feet and jaw → growth hormone; too old to grow taller → acromegaly not gigantism; growth hormone not falling after sugar, `verify` → made in the front of the pituitary, signalled by the hypothalamus; outer vision narrowing → recall Nadia, crossing fibres; the scan, `verify`); final `tap3d`, candidates `pituitary`, `hypothalamus`, `optic-chiasm`, `thalamus` (dropping any distractor Task 1 found untappable), answer `pituitary`, each explained; or `tap2d` on `hypothalamus-pituitary` if the pituitary failed; solved text with treatments named as facts.

- [ ] **Step 1: Write the failing tests:**
  - `the case's answer is the pituitary and every candidate is explained`;
  - `in the real unit the case opens only when every Bite is done, and gives the badge`.
- [ ] **Step 2:** Run them. Expected: FAIL. Write the Case and set the final unit order. Expected: PASS; `npm test` passes.
- [ ] **Step 3:** Play it end to end in headless Chrome, with one wrong tap first.
- [ ] **Step 4: Commit** `content(u09): Case — growing again`.

### Task 6: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** The home page shows Unit 9 with "0/12", and the Brain Explorer's "Unit 9 only" lists the four structures.
