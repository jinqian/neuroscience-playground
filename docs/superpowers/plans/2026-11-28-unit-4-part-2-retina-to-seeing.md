# Unit 4 Part 2 (From Retina to Seeing) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish Unit 4 with:
- 7 Bites: retina, rods and cones, central vision, colour, visual fields, edges and learning to see;
- a "Cut the pathway" Lab;
- the pituitary/chiasm Case;
- 3D optic nerve, chiasm, tract, LGN and pituitary.

**Architecture:** The Lab is a pure model plus a tap-only view, like `src/sims/artery/`. New 2D art goes in `src/illustrations/`. The 3D parts are added through `scripts/models/sources.yaml` with a new `bounds: false` option, so the existing brain's size and position don't change. Content is YAML.

**Tech Stack:** Vite, React 19, TypeScript, Vitest, three/glTF build script.

**Spec:** `docs/superpowers/specs/2026-11-28-unit-4-part-2-retina-to-seeing-design.md`

## Global Constraints

- Every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts`; drawn text goes through `ART_TEXT`.
- **Every new glossary term:** has `unit: u04` and Wikipedia links (en always; fr and zh where an article exists). Batch the lookups with `wiki.mjs`, add with `gloss.py` (already writing u04), and skip ids that already exist.
- **Wording:** no developer metaphors, British spelling, and no medical advice.
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Field drawings:** always drawn as what the person sees. The left eye's circle is on the left, and the left of the view is on the left of each circle.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions.
  - The Case is last in `u04` and has an explanation for every region of its figure.
- **Commits:** use the repo-local git config, and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no errors.

## Review Focus

1. **The existing 3D brain must not move or resize** once the optic parts are added. Compare the node bounding boxes before and after. Test in Task 1.
2. **Field loss must be drawn from the person's point of view.**
   - Left visual field = the left half of each circle.
   - A right-pathway cut darkens the *left* half of both circles.
   - Test in Task 2 and Task 3.
3. **The chiasm cut must darken the *outer* halves:** the left half of the left eye and the right half of the right eye. Test in Task 2.
4. **Fields Lab: leaving and coming back after the goal** shows all patients solved. Test in Task 3.
5. **3D tap on a part of the thalamus:** a `tap3d` "find the thalamus" question must still accept a tap on `lgn` (`partOf: thalamus`). Test in Task 1.

---

### Task 1: 3D optic parts

**Files:**
- Modify: `scripts/models/build-brain.mjs` (a node with `bounds: false` is left out of the union bounding box)
- Modify: `scripts/models/sources.yaml`. Add these nodes, each with `bounds: false`:
  - `optic-nerve_L: [FMA50878]`, `optic-nerve_R: [FMA50875]`
  - `optic-chiasm: [FMA62045]`
  - `optic-tract_L: [FMA67936]`, `optic-tract_R: [FMA62382]`
  - `lgn_L: [FMA73304]`, `lgn_R: [FMA73303]`
  - `pituitary: [FMA13889]`
- Modify: `content/structures.yaml`. Add `optic-nerve`, `optic-chiasm`, `optic-tract`, `lgn` (`partOf: thalamus`) and `pituitary`:
  - names and notes in en/fr/zh;
  - `units: [u04]`;
  - `meshNodes`.
- Modify: `src/brain/visual.ts`: STRUCTURE_COLORS for the new ids.
- Modify: `docs/models/MODELS.md`.
- Rebuild `public/models/brain.glb` (`npm run build:brain`).
- Test: `tests/brainModel.test.ts` (existing). Add to `src/brain/visual.test.ts` (or the existing structure-helper test):
  - `a tap on the LGN counts as the thalamus`, using `resolvePick`.

**Steps:**
- [ ] **Step 1:** Before changing anything, record each existing node's bounding box from the current `brain.glb` into the scratchpad, using a short node script with `@gltf-transform/core`.
- [ ] **Step 2:** Write the `resolvePick` test. Run it. Expected: FAIL (no `lgn` structure).
- [ ] **Step 3:** Implement the `bounds` option and the sources, structures and colours. Rebuild.
- [ ] **Step 4:** Run `npx vitest run tests/brainModel.test.ts src/brain`. Expected: pass. Then compare the bounding boxes: every pre-existing node must match to 1e-4.
- [ ] **Step 5:** Screenshot the Explorer with the cortex see-through. The optic parts must sit under the brain, in front of the brainstem.
- [ ] **Step 6: Commit** `feat(brain): optic nerves, chiasm, tracts, LGN and pituitary in 3D`.

### Task 2: Fields model

**Files:**
- Create: `src/sims/fields/model.ts`
- Test: `src/sims/fields/model.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export const CUTS = ['nerve-left', 'nerve-right', 'chiasm', 'behind-left', 'behind-right'] as const
  export type Cut = (typeof CUTS)[number]
  export type Half = 'left' | 'right'                 // half of the view, as the person sees it
  export type EyeLoss = { left: boolean; right: boolean } // which halves of that eye's view are lost
  export function fieldLoss(cut: Cut | null): { leftEye: EyeLoss; rightEye: EyeLoss }
  export type FieldPatient = { id: 'f1' | 'f2' | 'f3' | 'f4'; answer: Cut }
  export const FIELD_PATIENTS: FieldPatient[]          // f1 nerve-right, f2 chiasm, f3 behind-right, f4 behind-left
  export type FieldsState = { index: number; solved: FieldPatient['id'][] }
  export function cutAt(s: FieldsState, cut: Cut): { state: FieldsState; correct: boolean }
  export function allSolved(s: FieldsState): boolean
  ```

**Rules:**
- **A nerve cut** loses that eye's whole field.
- **A chiasm cut** loses each eye's outer half: the left eye's left half and the right eye's right half.
- **A cut behind the chiasm on one side** loses the opposite half of view in both eyes. For example, `behind-right` → left half lost in both eyes.

- [ ] **Step 1: Write the failing tests:**
  - `no cut, nothing lost`;
  - `a nerve cut blinds that eye only`;
  - `a chiasm cut takes each eye's outer half`;
  - `a right cut behind the chiasm takes the left half of view in both eyes`;
  - `patients follow the spec`;
  - `a right cut solves and moves on; a wrong cut changes nothing`;
  - `after all four, nothing changes`.
- [ ] **Step 2:** Run `npx vitest run src/sims/fields/model.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the same command. Expected: pass.
- [ ] **Step 5: Commit** `feat(lab): visual-field model — where a cut leaves the view dark`.

### Task 3: Field art and Lab view

**Files:**
- Create: `src/illustrations/visualFields.tsx`:
  - `VisualFieldsArt({ leftEye, rightEye }: { leftEye: EyeLoss; rightEye: EyeLoss })`;
  - two circles labelled "left eye" and "right eye", with the lost halves filled dark and marked `data-lost="left|right|both|none"`;
  - a small cross at each centre.
- Create: `src/sims/fields/FieldsSim.tsx`:
  - a pathway drawing with five tappable cut buttons. Reuse `VisualPathwayArt` without labels, plus an overlay of five `<button>`s positioned over the drawing, each named in words (`cutNerveLeft`, …);
  - below it, `VisualFieldsArt` for the tapped cut;
  - a patient text (`fieldsP1..4`) and an eyebrow ("Patient n of 4", reusing `lesionCase`);
  - feedback in `role="status"`: `fieldsSolvedP1..4` when right, or `whyCut*` when wrong, which describes the loss that cut causes and why it doesn't fit;
  - `fieldsAllSolved` and `onGoalMet` once at the end. Mounting with `goalMet` shows the all-solved state.
- Modify: `src/lab/registry.ts` (`fields`), the i18n files, `artText.ts`, and the CSS.
- Test: `src/sims/fields/sim.test.tsx`:
  - `it starts on patient 1`;
  - `tapping a cut shows its loss`: tap "Right pathway behind the crossing" → `[data-lost]` for the left eye is `left` and for the right eye is `left`;
  - `a wrong cut explains itself and stays`;
  - `solving all four reaches the goal once`;
  - `coming back after the goal shows all solved`;
  - `it works in Chinese`.
- [ ] **Step 1:** Write the tests. Run them. Expected: FAIL.
- [ ] **Step 2:** Implement the art, the view, the strings and the registry. Run `npm test` and the typecheck. Expected: clean.
- [ ] **Step 3:** Screenshot the Lab in headless Chrome. The overlay buttons must sit on the nerve, chiasm and behind-chiasm paths at the card's real width.
- [ ] **Step 4: Commit** `feat(lab): cut the pathway — four patients, four patterns of lost view`.

### Task 4: Art for the Bites

**Files:**
- Create:
  - `src/illustrations/retinaLayers.tsx` (`RetinaLayersArt`):
    - light arriving from the left through ganglion cells and bipolar cells, reaching rods and cones at the back;
    - a "signal" arrow going back out;
    - labels.
  - `src/illustrations/coneSensitivity.tsx` (`ConeSensitivityArt`):
    - three smooth curves for short, medium and long cones over 400–700 nm, with the rod curve dashed;
    - a colour band under the axis.
  - `src/illustrations/edges.tsx` (`EdgesArt`):
    - a row of grey steps (the stairs look scalloped at each border);
    - below them, a line chart of "what the cells report", overshooting at each border.
- Modify: `registry.tsx` (ILLUSTRATIONS `retina-layers`, `cone-sensitivity`, `edges`; the visual fields figure as `visual-fields`, showing the chiasm loss), and `artText.ts`.
- Test: the art-text scan.
- [ ] **Step 1:** Draw, register and translate. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Render each drawing in en and zh and check for clipping and overlap.
- [ ] **Step 3: Commit** `feat(art): retina layers, cone sensitivity, edges and field circles`.

### Task 5: Glossary, Bites, Lab lesson

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u04.yaml`
- Create: `content/lessons/u04/u04-b08.yaml` … `u04-b14.yaml`, `u04-lab-fields.yaml`

**Glossary** (skip ids that already exist):
- retina cells: `photoreceptor`, `rod-cell`, `cone-cell`, `bipolar-cell`, `retinal-ganglion-cell`;
- `blind-spot`, `dark-adaptation`, `macular-degeneration`;
- colour: `trichromacy`, `color-blindness`;
- fields: `visual-field`, `bitemporal-hemianopia`, `homonymous-hemianopia`;
- edges: `lateral-inhibition`, `receptive-field`;
- learning to see: `critical-period`, `amblyopia`, `albinism`;
- pituitary: `pituitary-gland`, `pituitary-adenoma`.

**Unit order:** append `u04-b08, u04-b09, u04-b10, u04-b11, u04-b12, u04-lab-fields, u04-b13, u04-b14`.

**Bites** (per the spec table; questions at the builder's choice within the Global Constraints):
- **b08:** a tap2d on `eye-anatomy` (optic nerve leaves = blind spot); an order question for the signal path.
- **b09:** a match, rods versus cones.
- **b10:** an explore3d card `[optic-nerve, optic-chiasm]` *if* the Explorer shows them well; otherwise 2D only.
- **b11:** colour blindness is commoner in men because the genes are on the X chromosome (`verify`).
- **b12:** illustration `visual-fields`; a tap2d on `visual-pathway` (where does the left half of view go first after crossing → `optic-tract`?); a tap3d on `optic-chiasm`.
- **b13:** illustration `edges`.
- **b14:** amblyopia and albinism, `verify` where they simplify.

**`u04-lab-fields`:**
- 1 intro card;
- `sim: fields`;
- goal "Find where the pathway is damaged for all four patients.";
- a `simplified` note per the spec;
- 2–3 reflection questions.

- [ ] **Step 1:** Look up and add the glossary terms. Run the content test. Expected: pass.
- [ ] **Step 2:** Write the 8 lesson files and update the unit list. Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each lesson in headless Chrome.
- [ ] **Step 4: Commit** `content(u04): part 2 — retina, colour, fields, edges, learning to see, and the field Lab`.

### Task 6: The Case

**Files:**
- Create: `content/lessons/u04/u04-case-chiasm.yaml`
- Modify: `content/units/u04.yaml` (append it last)

**Content:**
- Story, 4 clues with unlock questions, and the final call: tap2d `visual-pathway`, answer `optic-chiasm`, per the spec.
- Explanations for all six regions.
- Solved text.

- [ ] **Step 1:** Write it in all three languages. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Play it end to end in headless Chrome, with one wrong tap.
- [ ] **Step 3: Commit** `content(u04): the unit's Case — a crossing under pressure`.

### Task 7: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** Check that the path shows Unit 4 with 18 lessons and the Case last.
