# Unit 5 (Hearing) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Unit 5:
- sound playback (the app's first);
- 9 Bites;
- the cochlea and tuning-fork Labs;
- the auditory-nerve Case;
- 3D inferior colliculi and medial geniculate nuclei.

**Architecture:**
- **Sound:** synthesised with Web Audio in a small module, `src/sound/`. A fixed registry of named sounds is used by cards (`sound:`) and by the Labs. A global on/off switch is saved with progress.
- **Labs:** each is a pure model plus a view in `src/sims/<id>/`, as before.
- **2D art:** in `src/illustrations/`.
- **3D parts:** added through `sources.yaml`. The colliculi move out of the `brainstem` node; the MGN gets `bounds: false`.

**Tech Stack:** Vite, React 19, TypeScript, zod, Vitest and Testing Library, Web Audio API (no new dependency).

**Spec:** `docs/superpowers/specs/2026-12-01-unit-5-hearing-design.md`

## Global Constraints

- **Languages:** every new text is in en + fr + zh (Simplified). UI strings go in `src/i18n/ui.*.ts`; drawn text goes through `ART_TEXT`.
- **Glossary terms:** each new one has `unit: u05` and Wikipedia links (en always; fr and zh where an article exists). Batch the lookups with the scratchpad's `wiki.mjs` and add the terms with `gloss.py`, switched to `u05`. Reuse ids that already exist (`auditory-cortex`, `sensory-transduction`, `schwann-cell`).
- **Wording:** no developer metaphors, British spelling, and no medical advice. The Weber *test* is never conflated with Weber's *law*.
- **Course identity:** never name the course platform, course title or university. `sources:` use the spec's video titles.
- **Lesson sizes:**
  - Bites have 1–3 cards of ≤80 English words and 4–8 questions.
  - Labs have intro cards, a sim, a goal, a `simplified` note and 2–3 reflection questions.
  - The Case is last in `u05` and explains every region of its figure.
- **Sound safety:**
  - no sound without a tap;
  - peak gain ≤ 0.15;
  - 20 ms fade in and out;
  - every Lab must be finishable with sound off.
- **Commits:** use the repo-local git config, and end every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gate for every task:** `npm test`, `npm run typecheck` and `npm run lint` with no errors.

## Review Focus

1. **No Web Audio** (`AudioContext` missing) or audio blocked: play buttons show "sound unavailable" and nothing throws. Test in Task 1.
2. **Sound switched off:** no sound is started. The cochlea mystery task shows the pitch as a number, and both Labs can still be finished. Tests in Tasks 1, 3 and 4.
3. **Cochlea map at the edges:** 100 and 8,000 Hz map inside (0, 1), and `freqAt(placeOf(f)) ≈ f`. Test in Task 3.
4. **Tuning forks, a wrong answer with no test run yet:** the feedback suggests a deciding test and doesn't reveal an unseen result. Test in Task 4.
5. **The existing 3D brain doesn't move** after the colliculi are split out of `brainstem`. A `tap3d` asking for the brainstem still accepts a tap on a colliculus, and one asking for the thalamus accepts a tap on the MGN. Test in Task 2.

---

### Task 1: Sound

**Files:**
- Create:
  - `src/sound/engine.ts`;
  - `src/sound/sounds.ts`;
  - `src/sound/SoundButton.tsx`;
  - `src/sound/SoundSwitch.tsx`;
  - `src/sound/sound.test.tsx`.
- Modify:
  - `src/progress/storage.ts` and `store.ts` (`sound: boolean`, default `true`, with `setSound`);
  - `src/content/schema.ts` (Card gets `sound: z.string().optional()`);
  - `validate.ts` and `registries.ts` (a `sounds` option; unknown id → error `unknown sound "x"`);
  - `src/lesson/CardView.tsx` (shows a `SoundButton` when `card.sound` is set);
  - `src/ui/Header.tsx` and `src/lesson/LessonFrame.tsx` (add `SoundSwitch` next to the language switcher);
  - the `ui.*.ts` strings;
  - `theme.css`.

**Interfaces:**
- Produces:
  - `engine.ts`:
    - `audioAvailable(): boolean`;
    - `playTone(freq: number, ms: number, opts?: { fade?: 'fork' }): boolean`. It returns false when unavailable. It uses one lazily created `AudioContext` (resumed on call), an `OscillatorNode` and a `GainNode` with peak `MAX_GAIN = 0.15` and 20 ms ramps; `fade: 'fork'` decays exponentially over `ms`.
    - `playGlide(from: number, to: number, ms: number): boolean`;
    - `playShepard(ms: number): boolean`: about 6 octave-spaced partials rising, with bell-shaped loudness over pitch;
    - `stopAll(): void`;
    - `__setAudioContextFactory(f: (() => AudioContextLike) | null)`, for tests.
  - `sounds.ts`: `SOUNDS: Record<string, { play(): boolean; label: LocalText }>`, with ids:
    - `tone-low` (250 Hz, 1.2 s);
    - `tone-high` (4,000 Hz, 1.2 s);
    - `glide-question` (180→300 Hz);
    - `glide-statement` (300→170 Hz);
    - `rising-illusion` (Shepard, 8 s).
  - `useSoundOn(): boolean`, read from the store.
  - `SoundButton({ id })` (from the registry) and `SoundButton({ onPlay, label })` (generic, used by the Labs). When sound is off it is disabled and reads `t('soundOff')`. When playing returns false it shows `t('soundUnavailable')`. Before the first play in a session it shows the one-line `t('soundTip')` ("Use a low volume or headphones.").
  - `SoundSwitch`: a toggle button with `aria-pressed`, labelled `t('soundLabel')`.
- New strings: `soundLabel`, `soundOff`, `soundUnavailable`, `soundTip`, `playSound`.

- [ ] **Step 1: Write failing tests** in `sound.test.tsx`, with a fake factory that records `frequency` values and gain ramps:
  - `playTone uses one context, caps gain at 0.15, and ramps in and out`;
  - `with no AudioContext, playTone returns false and the button says sound is unavailable`;
  - `the switch turns sound off: the button is disabled and nothing plays` (also check the setting persists through `saveProgress`/`loadProgress`);
  - `a card with sound: tone-high shows a play button that plays 4000 Hz`.
  - In `content.test.ts`: `a card with an unknown sound is an error`.
- [ ] **Step 2: Run** `npx vitest run src/sound src/content`. Expected: FAIL.
- [ ] **Step 3: Implement.** A saved progress without `sound` must load as `true` (zod default; no version bump).
- [ ] **Step 4: Run** the gate. Expected: green. Screenshot the header in en and zh at 1400 px and 390 px: the switch fits and nothing wraps badly.
- [ ] **Step 5: Commit** `feat(sound): synthesised sounds, a sound switch and play buttons on cards`.

### Task 2: 3D hearing relays

**Files:**
- Modify:
  - `scripts/models/sources.yaml`:
    - remove `FMA73434` and `FMA73435` from `brainstem`;
    - add `inferior-colliculus_L: { files: [FMA73435] }` and `inferior-colliculus_R: { files: [FMA73434] }`;
    - add `mgn_L: { files: [FMA73310], bounds: false }` and `mgn_R: { files: [FMA73309], bounds: false }`;
  - `content/structures.yaml`: `inferior-colliculus` (`partOf: brainstem`) and `mgn` (`partOf: thalamus`), `units: [u05]`, with en/fr/zh names and notes;
  - `src/brain/visual.ts` (colours);
  - `docs/models/MODELS.md`;
  - `public/models/brain.glb` (rebuilt).
- Test: `tests/hearingParts.test.ts`, modelled on `tests/opticParts.test.ts`:
  - both nodes exist in the glb;
  - `resolvePick(structures, 'inferior-colliculus', 'brainstem') === 'brainstem'`;
  - `resolvePick(structures, 'mgn', 'thalamus') === 'thalamus'`.

- [ ] **Step 1:** Record every existing node's box and the overall box from the current glb, using the scratchpad script from Unit 4.
- [ ] **Step 2:** Write the test. Run it. Expected: FAIL.
- [ ] **Step 3:** Implement and rebuild.
- [ ] **Step 4:** Run the test (expected: PASS). Compare the boxes:
  - the overall box and every node except `brainstem` must match to 1e-4;
  - `brainstem`'s box may shrink;
  - the union of `brainstem` and both colliculi must equal the old `brainstem` box.
- [ ] **Step 5:** Screenshot the Explorer with the cortex see-through.
- [ ] **Step 6: Commit** `feat(brain): inferior colliculi and medial geniculate nuclei in 3D`.

### Task 3: Cochlea Lab

**Files:**
- Create: `src/sims/cochlea/model.ts`, `model.test.ts`, `CochleaSim.tsx`, `cochlea.test.tsx`
- Modify: `src/lab/registry.ts` (`cochlea`), the `ui.*.ts` strings, `theme.css`

**Interfaces:**
- Produces, in `model.ts`:
  - `placeOf(freq: number): number`: x measured from the apex, `log10(freq/165.4 + 0.88) / 2.1`;
  - `freqAt(x: number): number`: `165.4 × (10^(2.1x) − 0.88)`;
  - `MIN_HZ = 100`, `MAX_HZ = 8000`;
  - `envelope(freq: number, amplifier: boolean, x: number): number`, in 0..1. It rises gently from the base side to the peak at `placeOf(freq)` and falls steeply on the apex side. The peak is 1 with the amplifier and 0.3 without; the width is about 0.06 with the amplifier and 0.2 without.
  - `type Task = 'high' | 'low' | 'mystery' | 'amplifier'`;
  - `TASKS: Task[]`;
  - `HIGH_X = 2/3` and `LOW_X = 1/3`;
  - `TOLERANCE = 0.1`;
  - `MYSTERY_HZ = [500, 1200, 3000]`. The mystery is picked with the seeded `rand` prop (the default takes the middle).
  - `checkPlay(task, freq): boolean` (high: `placeOf ≥ HIGH_X`; low: `≤ LOW_X`);
  - `checkTap(mysteryHz, x): boolean` (`|x − placeOf(mysteryHz)| ≤ TOLERANCE`);
  - `AMP_QUESTION`: options, with the correct one "Quiet sounds fade, and close pitches blur together".
- **View:**
  - The strip is drawn with the base on the left by the oval window and the apex on the right. It has a pitch scale (8k, 4k, 2k, 1k, 500, 250, 125 Hz) and faint end bands labelled "beyond this Lab's range".
  - A log pitch slider (`<input type="range">`), a Play button (`SoundButton` generic) and an amplifier toggle.
  - The task card shows the current task. The goal is met after all 4 tasks.
  - Mystery with sound on: a "Play the mystery tone" button; its wave is not drawn, and tapping the strip answers. With sound off: the pitch is shown as text.
  - Mounting with `goalMet` shows all tasks done.

- [ ] **Step 1: Write the model tests:**
  - `placeOf/freqAt invert each other` (within 0.5% over 100–8,000);
  - `100 and 8000 Hz land inside (0,1)`;
  - `4000 Hz passes high, 600 Hz passes low, 1000 Hz passes neither`;
  - `the envelope peaks at placeOf(freq)` and `without the amplifier the peak is lower and wider`;
  - `a tap within 0.1 of the mystery place passes, 0.15 away fails`.
- [ ] **Step 2: Run** them. Expected: FAIL. Implement the model. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `with sound off the mystery pitch is shown as a number and the Lab can be finished` (drive all 4 tasks with sound off);
  - `with sound on, the mystery's wave is not drawn` (no `[data-wave="mystery"]`);
  - `goalMet mounts finished`.
- [ ] **Step 4: Run** them. Expected: FAIL. Implement the view. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, with real clicks through all tasks. Sound can't be heard there, so check that no errors are thrown.
- [ ] **Step 6: Commit** `feat(lab): the cochlea's piano — pitch to place, with and without the amplifier`.

### Task 4: Tuning-fork Lab

**Files:**
- Create: `src/sims/forks/model.ts`, `model.test.ts`, `ForksSim.tsx`, `forks.test.tsx`, `src/illustrations/forkHead.tsx` (the head from the front, with three tap targets: top of head, behind left ear, behind right ear)
- Modify: `src/lab/registry.ts` (`forks`), `src/illustrations/artText.ts`, the `ui.*.ts` strings

**Interfaces:**
- Produces, in `model.ts`:
  - `type Side = 'left' | 'right'`;
  - `type Kind = 'conductive' | 'sensorineural'`;
  - `type Patient = { id: string; ear: Side; kind: Kind }`;
  - `FORK_PATIENTS`: p1 left conductive, p2 right sensorineural, p3 right conductive, p4 left sensorineural;
  - `type TestId = 'weber' | 'rinne-left' | 'rinne-right'`;
  - `weber(p: Patient): Side`: conductive → `p.ear`, sensorineural → the other ear;
  - `rinne(p: Patient, side: Side): 'air' | 'bone'`: `'bone'` only when conductive and `side === p.ear`;
  - `resultOf(p: Patient, test: TestId)`;
  - `type Verdict = { ok: true } | { ok: false; contradicts: TestId } | { ok: false; suggest: TestId }`;
  - `judge(p: Patient, answer: { ear: Side; kind: Kind }, run: TestId[]): Verdict`:
    - `contradicts` names the first test in `run` where the answer's patient would give a different result;
    - otherwise `suggest` names the first test, not yet run, that tells them apart.
- **View:**
  - `ForkHeadArt` with three buttons;
  - a result log in words, e.g. "Weber: louder in the left ear", "Rinne (right): heard longer next to the ear";
  - a fork tone (`playTone(440, 2500, { fade: 'fork' })`) when sound is on;
  - an answer row: ear, kind, Check;
  - feedback from the `Verdict`, then the next patient;
  - a one-line note that this is the same Weber as Unit 4's law, but a different idea;
  - `goalMet` mounts finished.

- [ ] **Step 1: Write the model tests:**
  - `Weber goes to the bad ear in conductive loss and the good ear in sensorineural loss`;
  - `Rinne is bone-longer only on the conductive ear`;
  - `a correct answer is ok`;
  - `a wrong answer contradicted by a run test names it`;
  - `with nothing run, a wrong answer gets a suggestion, not a contradiction`;
  - `Weber alone can't tell left conductive from right sensorineural: judge suggests a Rinne`.
- [ ] **Step 2:** Run them (expected: FAIL). Implement the model. Expected: PASS.
- [ ] **Step 3: Write the view tests:**
  - `solving all four patients meets the goal, with sound off`;
  - `a wrong answer after only Weber suggests a Rinne`;
  - `goalMet mounts finished`.
- [ ] **Step 4:** Run them (expected: FAIL). Implement the view and art. Expected: PASS.
- [ ] **Step 5:** Headless check at 1400 px and 390 px, in en and zh.
- [ ] **Step 6: Commit** `feat(lab): tuning-fork tests — four patients, which ear and which kind`.

### Task 5: Art for the Bites and the Case

**Files:**
- Create:
  - `src/illustrations/ear.tsx`: `EarAnatomyArt`, a cut through the outer, middle and inner ear (pinna, canal, eardrum, the three ossicles, cochlea, auditory nerve, Eustachian tube), labelled.
  - `src/illustrations/cochleaStrip.tsx`: `CochleaStripArt`, the cochlea unrolled, base narrow and stiff, apex wide, with high and low pitch marks. Reused as the visual inside `CochleaSim` if convenient.
  - `src/illustrations/hearingPathway.tsx`: `EarPathwayArt` and `EAR_PATHWAY_REGIONS`:
    - regions `ear-canal`, `middle-ear`, `cochlea`, `auditory-nerve`, `brainstem-nuclei`, `auditory-cortex`;
    - a schematic from the ear to both sides of the brain, showing both ears reaching both sides.
  - `src/illustrations/hearingLoss.tsx`: `HearingLossArt`, two panels: conductive (blocked before the cochlea) and sensorineural (cochlea or nerve).
- Modify: `registry.tsx`:
  - ILLUSTRATIONS `ear-anatomy`, `cochlea-strip`, `ear-pathway`, `hearing-loss`;
  - FIGURES `ear-pathway` with the six regions, and `ear-anatomy` with regions `pinna`, `ear-canal`, `eardrum`, `ossicles`, `cochlea`, `auditory-nerve`.
- Modify: `artText.ts`.

- [ ] **Step 1:** Draw, register and translate. Run `npm test`, which includes the art-text scan. Expected: pass.
- [ ] **Step 2:** Render each drawing in en and zh and check for clipping and overlap.
- [ ] **Step 3: Commit** `feat(art): the ear, the unrolled cochlea, the hearing pathway and two kinds of loss`.

### Task 6: Glossary, Bites and Lab lessons

**Files:**
- Modify: `content/glossary.yaml`, `content/units/u05.yaml`, `content/lessons/u04/u04-b03.yaml` (add `sound: rising-illusion` to the sound-illusion card)
- Create: `content/lessons/u05/u05-b01.yaml` … `u05-b09.yaml`, `u05-lab-cochlea.yaml`, `u05-lab-forks.yaml`

**Glossary:** add the spec's list, skipping existing ids. Use the ids `pinna`, `ear-canal`, `eardrum`, `ossicles`, `eustachian-tube`, `cochlea`, `basilar-membrane`, `tonotopy`, `inner-hair-cell`, `outer-hair-cell`, `cochlear-amplifier`, `otoacoustic-emission`, `auditory-nerve`, `inferior-colliculus`, `medial-geniculate-nucleus`, `conductive-hearing-loss`, `sensorineural-hearing-loss`, `presbycusis`, `tinnitus`, `weber-test`, `rinne-test`, `cochlear-implant`, `prosody`, `vestibular-schwannoma`, `shepard-tone`.

**Unit order:** `u05-b01, u05-b02, u05-b03, u05-b04, u05-b05, u05-lab-cochlea, u05-b06, u05-b07, u05-b08, u05-lab-forks, u05-b09, u05-case-nerve`. Add the Case in Task 7.

**Bites:**
- Each follows the spec's topic table.
- **b02:** a `tap2d` on `ear-pathway` (where the two ears' signals first meet → `brainstem-nuclei`), plus a `tap3d` on `inferior-colliculus`.
- **b03:** a `tap2d` on `ear-anatomy`.
- **b05:** `sound: tone-low` and `sound: tone-high` on two cards, and illustration `cochlea-strip`.
- **b08:** illustration `hearing-loss`.
- **b09:** `sound: glide-question`, `glide-statement` and `rising-illusion`.

**Labs:** each has 1–2 intro cards, its sim, a goal, a `simplified` note per the spec, and 2–3 reflection questions. `u05-lab-forks` says in its intro that it is the same Weber as Unit 4's law, but a different idea.

- [ ] **Step 1:** Look up and add the glossary terms. Run the content test. Expected: pass.
- [ ] **Step 2:** Write the 11 lesson files and the unit list (without the Case). Run `npm test`. Expected: pass.
- [ ] **Step 3:** Click through each lesson in headless Chrome, checking the sound buttons render.
- [ ] **Step 4: Commit** `content(u05): hearing — nine Bites, the cochlea Lab and the tuning-fork Lab`.

### Task 7: The Case

**Files:**
- Create: `content/lessons/u05/u05-case-nerve.yaml`
- Modify: `content/units/u05.yaml` (append it)

**Content:** the story, 4 clues with unlock questions and the final call, all per the spec: `tap2d` on `ear-pathway`, answer `auditory-nerve`, with explanations for all six regions, plus the solved text. Clinical simplifications are marked `verify`.

- [ ] **Step 1:** Write it in all three languages. Run `npm test`. Expected: pass.
- [ ] **Step 2:** Play it end to end in headless Chrome, with one wrong tap.
- [ ] **Step 3: Commit** `content(u05): the unit's Case — ringing on one side`.

### Task 8: Final checks

- [ ] **Step 1:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: clean.
- [ ] **Step 2:** Grep for the course platform, course title and university names. Expected: no hits.
- [ ] **Step 3:** The desktop path shows Unit 5 with 12 lessons and the Case last, and Unit 5's list entry shows "0/12".
