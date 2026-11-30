# Unit 4, Part 2: From Retina to Seeing — design

*Written on 2026-11-28. The learner approved Unit 4's two-part split, the visual-field Lab and the pituitary Case on 2026-11-27, and asked for all of Unit 4 to be built and merged. Extends `2026-11-19-neuro-playground-design.md`. Follows Part 1, `2026-11-27-unit-4-part-1-stimulus-to-retina-design.md`.*

## Intent

Part 1 brought light to the retina. This part covers four things:
- how the retina turns light into signals (rods and cones, the fovea, colour);
- how the brain reads those signals (visual fields, edges);
- how seeing is learned in early life;
- the unit's Case.

By the end the learner should be able to look at a pattern of lost vision and say where along the pathway the damage is. That ties Part 1's pathway drawing to Unit 3's lesion reasoning.

## Goals

- **7 Bites, 1 Lab and the Case**, appended to `u04` in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u04-b08` | the light path through the retina: light crosses the inner layers to reach the photoreceptors at the back; signals flow back out (photoreceptor → bipolar cell → ganglion cell → optic nerve); the blind spot | Light Path |
  | `u04-b09` | rods and cones: rods for dim light, no colour, mostly in the periphery; cones for bright light, colour and detail, packed in the fovea; adapting to the dark | Rods and Cones |
  | `u04-b10` | central vision: the fovea's cones each have their own line to the brain, so detail is sharp; in the periphery many rods share one line, so it is sensitive but blurry; macular degeneration | Central Vision |
  | `u04-b11` | colour: three kinds of cone, short, medium and long wavelength; colour comes from comparing them; red–green colour blindness and why it is commoner in men | Color Vision |
  | `u04-b12` | visual fields: each half of the view goes to the opposite hemisphere; the pattern of loss shows where the pathway is damaged (one eye, both outer halves, the same half in both eyes) | Visual Fields |
  | `u04-lab-fields` | Lab | Visual Fields |
  | `u04-b13` | edges: neighbouring cells hold each other back, so contrast at borders is boosted; centre–surround cells; cells in the visual cortex that respond to lines at a given angle; perception builds from edges up | The Importance of Edges; Visual Perception |
  | `u04-b14` | learning to see: an early sensitive period; a cloudy lens or a turned eye in childhood can leave lasting weak vision (amblyopia); albinism, where an underdeveloped fovea and miswired crossing at the chiasm reduce sharpness | Learning to See; Clinical Vignette: Albinism |
  | `u04-case-chiasm` | the unit's Case, last on the path | Visual Fields; The Visual Pathway |

- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u04` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named. No medical advice.

## Lab: Cut the pathway (`sim: fields`)

- **The view:** Part 1's visual-pathway drawing, seen from above, with tappable cut points along it:
  - the left optic nerve and the right optic nerve;
  - the chiasm (its middle);
  - the left pathway behind the chiasm and the right pathway behind the chiasm. This covers tract, relay, radiation and cortex: the loss they cause is the same in this model.
- **What you see:** tap a cut point and two circles show what each eye still sees. The lost parts are dark: the left eye's field on the left, the right eye's on the right.
- **Goal:** four patients, one at a time. For each, tap where the damage is:
  1. "Sees nothing with the right eye; the left eye is fine" → right optic nerve.
  2. "Bumps into things on both sides; each eye has lost its outer half" → chiasm.
  3. "Can't see anything to the left, with either eye" → right pathway behind the chiasm.
  4. "Can't see anything to the right, with either eye" → left pathway behind the chiasm.
- **Feedback:** a wrong tap shows the field loss that cut *would* cause, and says why it doesn't match.
- **Model:** a pure TypeScript model of cut → lost half-fields per eye, with patients, answers and per-cut explanations, and unit tests.
- **Simplified:** real damage is often partial, e.g. a quarter of the field. The cortex can spare the very centre. The Lab says so in its "Simplified model" note.

## Case: `u04-case-chiasm`

- **Story:** an original patient. A 45-year-old keeps clipping door frames and once didn't see a car coming from the side. Their headaches have grown over months. Reading is fine.
- **Clues,** each unlocked by a question:
  1. Each eye has lost its outer half of view. (Unlock question: which retina fibres cross at the chiasm.)
  2. The loss crept in over months. (Unlock question: sudden means a stroke, slow means something growing, from Unit 3.)
  3. Hormone tests are abnormal. (Unlock question: the pituitary sits just below the chiasm.)
  4. A scan shows a mass growing up from below. (Unlock question: why pressing from below hits the crossing fibres first.)
- **Final call:** `tap2d` on `visual-pathway`. The right answer is the optic chiasm. Every other region (optic nerve, tract, relay, radiation, cortex) gets its own explanation.
- **Solved text:** a pituitary tumour pressing up on the chiasm. Mark simplifications as `verify`.

## 3D brain additions

| Structure | Meshes | Notes |
|-----------|--------|-------|
| `optic-nerve` | FMA50878 (L), FMA50875 (R) | reaches forward towards the eyes |
| `optic-chiasm` | FMA62045 | |
| `optic-tract` | FMA67936 (L), FMA62382 (R) | |
| `lgn` (lateral geniculate nucleus) | FMA73304 (L), FMA73303 (R) | `partOf: thalamus` |
| `pituitary` | FMA13889 | just below the chiasm |

- These parts **do not count in the model's sizing.** A `bounds: false` option in `sources.yaml` leaves them out of the centring and scaling, so the existing brain keeps its exact size and position.
- They are 3D for the Explorer and a `tap3d` question. The Lab and the Case use 2D.
- `docs/models/MODELS.md` is updated.

## Non-goals

- Motion and depth perception, and the "what" and "where" streams beyond a mention.
- Eye diseases other than those named here.
- Quarter-field losses and macular sparing in the Lab (mentioned in its "Simplified model" note only).

## Anti-goals

- Field-loss patterns drawn from the eye's point of view but labelled as the brain's, or the reverse. Fields are always drawn as what the person sees: left eye on the left, the left of the view on the left.
- Implying colour blindness is "seeing in black and white".

## Approaches considered

- **Lab:**
  - **Tap where to cut and see the loss, with patients as the goal. Chosen.** It matches the master plan's "visual-field cutter" and the Unit 3 lesion Lab.
  - Drawing the lost area yourself was rejected: it is hard on a phone and hard to check.
- **Case final call:**
  - **2D pathway figure. Chosen.** It is the figure the learner has been tapping.
  - 3D chiasm was rejected: it is small and hidden under the brain.
- **Sizing:** leaving the new parts out of the bounds keeps every earlier 3D question and view unchanged.

## Left to the builder

- Card wording, question mix, glossary entries:
  - retina cells: photoreceptor, rod, cone, bipolar cell, retinal ganglion cell;
  - blind spot, dark adaptation, macular degeneration;
  - colour vision: trichromacy, colour blindness;
  - fields: visual field, bitemporal hemianopia, homonymous hemianopia;
  - edges: lateral inhibition, receptive field;
  - learning to see: critical period, amblyopia, albinism;
  - pituitary: pituitary gland, pituitary adenoma.
- The field-circle drawing, a retina-layers drawing, a cone-sensitivity drawing, an edge (light and dark bands) drawing.
