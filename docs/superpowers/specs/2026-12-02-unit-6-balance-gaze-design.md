# Unit 6: Balance & Gaze — design

*Written on 2026-12-02. The learner asked for the next unit, agreed to one part with the outline below, and picked "Spin the chair" as the second Lab. Extends `2026-11-19-neuro-playground-design.md`, whose Lab list names a "VOR gain tuner" for U6.*

## Intent

Unit 6 follows the course module Vestibular Sense & Gaze (about 1h20m, 15 videos). By the end the learner should be able to:
- say what the inner ear's balance organs detect, and how a hair cell reports direction by firing faster or slower;
- explain why the two ears work as a push–pull pair, and why losing one side makes the world spin;
- explain how the vestibulo-ocular reflex (VOR) keeps the eyes steady, what nystagmus is, and how the cerebellum retunes the reflex;
- name the kinds of eye movement, and say what steers a saccade.

## Goals

- **10 Bites, 2 Labs and the Case**, forming `u06` in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u06-b01` | the balance sense: it detects head turning and tilting, linear acceleration and gravity; we only notice it when it fails (vertigo, unsteadiness) | Intro; The Vestibular Stimulus |
  | `u06-b02` | the parts: three semicircular canals at right angles, for turning; two otolith organs (utricle, saccule), with crystals (otoconia) on a gel, for tilt and straight-line movement; the vestibular nerve | Canals and Otoconial Masses |
  | `u06-b03` | hair cells: at rest they fire steadily; bent one way they fire faster, the other way slower, so one cell signals two directions; in the canals all cells face the same way, in the otolith organs they face many directions | Hair Cell Orientation |
  | `u06-b04` | yoked end organs: the left and right horizontal canals form a push–pull pair (and each vertical canal pairs with one on the other side); the brain reads the difference; losing one side looks to the brain like constant turning, so the world spins (vertigo) until the brain compensates | Yoked End Organs 1–2 |
  | `u06-lab-chair` | Lab B: Spin the chair | Yoked End Organs 1–2; Nystagmus |
  | `u06-b05` | otoconial disorders: crystals that break loose and drift into a canal make it respond to gravity, giving brief spins when the head moves; benign paroxysmal positional vertigo (BPPV); it can be treated by a guided series of head positions | Otoconial Disorders |
  | `u06-b06` | visual integration: the brain combines inner ear, eyes and body sense; motion sickness as a clash between them; a moving train beside yours that makes you feel you're moving | Visual Integration |
  | `u06-b07` | the VOR is fast: as the head turns, the eyes turn the other way by the same amount, within about 10 ms; a three-neuron arc (canal → vestibular nucleus → eye-muscle nuclei); why you can read while shaking your head but not when the page shakes | The VOR Is Fast; Horizontal VOR Circuitry |
  | `u06-b08` | nystagmus: a slow drift one way and a quick reset back, named by its quick phase; after spinning; with a one-sided loss | Nystagmus |
  | `u06-lab-vor` | Lab A: The reflex tuner | The VOR Is Fast; Adapting the VOR |
  | `u06-b09` | adapting the VOR: the cerebellum compares where the eyes went with whether the image slipped, and slowly retunes the gain, e.g. after new glasses | Adapting the VOR |
  | `u06-b10` | eye movements: saccades (quick jumps), smooth pursuit, vergence, and the VOR; saccades are planned by the frontal eye fields and triggered via the superior colliculus; you can't make a smooth movement without something to follow | Eye Movements; Saccades; Saccade Circuits; Controlling Saccades |
  | `u06-case-crystals` | the unit's Case, last on the path | Otoconial Disorders; Canals and Otoconial Masses |

- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u06` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named. No medical advice: a treatment can be named as a fact, never described as instructions to try.

## Lab A: The reflex tuner (`sim: vor`)

- **The view:**
  - a head seen from above, turning left and right in a steady rhythm, with the eyes inside it;
  - beside it, "what the eye sees": a target letter.
  - The eyes counter-turn by `gain × head turn`. When the image moves on the retina ("slip"), the letter smears and drifts. When the gain is right, it stays sharp and still.
- **The rule (the model):**
  - slip speed = head speed × (needed gain − eye gain);
  - the needed gain is 1 without glasses and 1.5 with **strong magnifying glasses**, like those used in experiments. Magnifying glasses make the world move more for each turn of the head, so the eyes must turn more. Everyday prescription glasses change the needed gain by only a few percent. *(My call, after the builder check.)*
- **Controls:**
  - a gain slider (0 to 2);
  - a glasses toggle (none / magnifying);
  - in task 3, a "Practise" button. Each press is one session of head turns: the cerebellum moves the gain a fraction of the way towards what is needed.
- **Goal: three tasks:**
  1. **Steady the image:** set the gain so the letter stays still (within ±0.05 of 1).
  2. **New glasses:** with magnifying glasses on, the old gain now lets the image slip. Set it by hand to the new value.
  3. **Let the brain learn:** the slider is locked and the gain resets to 1, glasses on. Press Practise until the cerebellum has brought the gain within ±0.05 of 1.5, watching the slip shrink.
- **Model:** pure TypeScript for the head motion, eye angle, slip, the needed gain, the adaptation step (30% of the remaining gap per session) and the task checks, with unit tests.
- **Simplified:** the real VOR works in three dimensions, its gain also depends on how fast the head moves, and adaptation takes hours to days of wearing the glasses, not a few presses. Everyday glasses need only a few percent of change; 1.5 is exaggerated so the effect is visible. The Lab says so, and these claims are marked `verify`.

## Lab B: Spin the chair (`sim: chair`)

- **The view:**
  - a person on a swivel chair, seen from above, with the eyes visible;
  - two firing-rate bars, one per horizontal canal (left and right ear), around a resting rate;
  - a running trace of eye position over time, which shows the sawtooth of nystagmus.
- **Controls:** Spin left, Spin right, Stop. A patient switch: "healthy" / "left inner ear not working". **With the patient, spinning is switched off**, and a note says the Lab only examines them sitting still. *(My call.)*
- **The rules (the model):**
  - **Push–pull:** turning towards one side raises the firing of that side's horizontal canal and lowers the other's. The brain reads the difference as turning.
  - **Spinning steadily:** the sense of turning fades over about 15–20 seconds. The canal's own signal fades faster, in about 6 seconds, and the brain stretches it. In the Lab both are shortened to a few seconds.
  - **Stopping:** the canals report a turn the other way. The eyes drift and reset, and the person feels they're spinning the other way.
  - **Nystagmus:** the slow phase drifts against the sensed turn and the quick phase resets with it. Nystagmus is named after its quick phase, so it "beats" towards the sensed turn.
  - **One side not working (left):** at rest, the right canal fires at its resting rate and the left is silent. The brain reads that as turning right, so there is nystagmus with its quick phase to the right, beating away from the bad ear.
- **Goal: four steps:**
  1. Spin left and watch which canal's bar rises (the left).
  2. Keep spinning until the eyes settle, then stop.
  3. Say which way the nystagmus beats after stopping. The right answer is worked out from the last spin before stopping: after a left spin it beats to the right, after a right spin to the left.
  4. Switch to the patient. With the chair still, the eyes beat to the right. Tap which ear has stopped working (the left).
- **Model:** pure TypeScript for the canal rates, sensed turn, the decay over time, the nystagmus phases, the patient, and the step checks, with unit tests. Firing rates never go below zero. Time runs in fixed ticks, so tests don't depend on real time.
- **Simplified:** the real system also has vertical canals and a central "velocity storage" that stretches the canal signal. The brain gradually compensates for a lost side over days to weeks. The Lab says so.

## Calm view (both Labs)

*My call, after the builder check.* Both Labs are built on motion, and some learners in a unit about vertigo may be prone to it.
- **The switch:** each Lab has a "Calm view" switch. It is on automatically when the device asks for reduced motion.
- **What changes:** in calm view nothing animates on its own. A "Next second" button advances the model one step. Slip is shown as an arrow and a number instead of a smear, and the eye trace is drawn in place without scrolling.
- **Everything else stays the same:** both Labs can be finished in calm view, and tests cover it.

## Case: `u06-case-crystals`

- **Story:** an original patient. A 61-year-old wakes several nights in a row with the room violently spinning as they roll onto their right side. It stops within a minute. Looking up at a high shelf does it too. Between the spells they feel fine, and they hear normally.
- **Clues,** each unlocked by a question:
  1. **Each spell is brought on by a head position and lasts under a minute.** Unlock question: loose crystals in a canal move with gravity, then settle.
  2. **Hearing is normal on both sides.** Unlock question: the cochlea shares the inner ear but is a separate organ. This contrasts with Unit 5's Case.
  3. **A positional test sets off a burst of nystagmus after a few seconds' delay.** The test lies them back quickly with the head turned to the right. The eyes beat upwards while twisting so that their tops turn towards the lower, right ear. Unlock question: which canal lies lowest when you lie back with the head turned (the posterior canal of that side). Marked `verify`. *(My call: the direction is stated, because it is what rules out the horizontal and anterior canals.)*
  4. **A guided series of head positions stops the spells.** Unlock question: the positions roll the crystals out of the canal, back to the utricle where they belong.
- **Final call:** `tap2d` on a labyrinth figure (`labyrinth`, the right inner ear). Its regions are the anterior canal, posterior canal, horizontal canal, utricle, saccule, cochlea and vestibular nerve. The right answer is the posterior canal, and every other region gets its own explanation.
- **Solved text:** benign paroxysmal positional vertigo of the right posterior canal. Clinical simplifications are marked `verify`.

## 3D brain additions

| Structure | Meshes | Notes |
|-----------|--------|-------|
| `superior-colliculus` | FMA73423 (L), FMA73422 (R) | already inside the `brainstem` node: moved out into its own nodes; `partOf: brainstem` |

- **Nothing may move**, as for Unit 5's inferior colliculi.
- The anatomy source has no inner-ear labyrinth, eye muscles or vestibular nuclei, so these stay 2D.
- The existing `cerebellum` structure is reused for adaptation.
- `u06-b10` has a `tap3d` question on `superior-colliculus`. A pick of `brainstem` in older questions still resolves through `partOf`, as for Unit 5.

## Non-goals

- Vertical canals and torsional eye movements beyond the Case's mention.
- Detailed saccade circuitry (burst neurons, the paramedian pontine reticular formation) beyond a mention.
- Treatment instructions of any kind.

## Anti-goals

- Getting the nystagmus direction wrong. It is named by its quick phase. Every drawing, model and text must agree, and the model tests pin it.
- A Lab that implies the vestibular system feels constant motion. Steady spinning fades. That is the point of step 2.

## Approaches considered

- **Lab B:**
  - **"Spin the chair" (chosen by the learner):** makes the push–pull pairing and nystagmus tangible.
  - **A saccade game:** rejected, because it measures taps, not eyes.
- **Lab A:** the master plan's VOR gain tuner, with a learning step added so adaptation is felt, not just described.
- **Case:** positional vertigo (loose crystals), because it fits the course's "otoconial disorders" and asks the learner to locate a canal. A sudden one-sided loss (vestibular neuritis) is covered in Lab B instead.
- **One part** (agreed): the module is about the same length as Unit 5.

## Left to the builder

- Card wording, the question mix, glossary entries: vestibular system, semicircular canal, otolith organ, utricle, saccule, otoconia, cupula, vestibular nerve, vertigo, BPPV, motion sickness, vestibulo-ocular reflex, vestibular nucleus, abducens nucleus, nystagmus, saccade, smooth pursuit, vergence, superior colliculus, frontal eye field, Dix–Hallpike test, Epley manoeuvre, vestibular neuritis, vection.
- Drawings:
  - the labyrinth (`labyrinth`, with the seven regions);
  - a hair cell bent both ways with its firing rate;
  - the push–pull canal pair;
  - the three-neuron VOR arc: the neurons are labelled (the nerve cell from the inner ear, a vestibular nucleus cell, an eye-muscle motor neuron), not the organs;
  - a nystagmus trace;
  - the eye-movement types.
- The Labs' exact layout, tick rate, decay time and rates.
