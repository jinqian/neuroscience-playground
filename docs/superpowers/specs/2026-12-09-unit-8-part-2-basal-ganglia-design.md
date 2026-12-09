# Unit 8, Part 2: The Basal Ganglia — design

*Written on 2026-12-09. Part 1 (the cerebellum) is merged and live. Earlier in the conversation the learner chose all four Labs and three Cases for Unit 8, split into two parts; Part 2 holds the go/no-go switchboard Lab, Case 2 (Huntington's disease) right after the Lab, and Case 3 (the trembling hand, Parkinson's disease) at the end. The learner approved the design sketched in the conversation on 2026-12-09; this document writes it out. Part 1 already made the app accept several Cases per unit.*

## Intent

Part 2 follows the course's Basal Ganglia and BG Function sections (8 videos). By the end the learner should be able to:
- say what the basal ganglia do: choose which action goes ahead by releasing it from a brake, while holding the others back;
- name the main parts (caudate and putamen, together the striatum; globus pallidus; subthalamic nucleus; substantia nigra) and find three of them in 3D;
- trace the go (direct) and no-go (indirect) pathways, and say what dopamine does to each;
- explain dopamine as a learning signal (better than expected / worse than expected) and how habits and chunked sequences form;
- recognise Parkinson's disease (tremor at rest, slowness, stiffness, small handwriting, shuffling) and Huntington's disease (unwanted dance-like movements, mood and thinking changes), and place each on the circuit;
- tell a basal ganglia tremor (at rest) from a cerebellar one (near a target), and say how the two systems differ and work together.

## Goals

- **8 Bites, 1 Lab and 2 Cases**, appended to `u08` after Part 1's `u08-case-wobble`, in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u08-b09` | action selection: many possible actions compete; the basal ganglia's output holds every one of them on a brake (it inhibits the thalamus all the time); an action goes ahead when its brake is released; a loop: cortex → basal ganglia → thalamus → cortex | Action Selection |
  | `u08-b10` | the anatomy: caudate and putamen (together the striatum, the input), globus pallidus (the output, with the inner part of it and part of the substantia nigra), subthalamic nucleus, substantia nigra (its dopamine cells in the midbrain); `tap3d` on `caudate`, `putamen`, `globus-pallidus` | Anatomy |
  | `u08-b11` | the pathways: go (direct): striatum → inner globus pallidus, releasing the brake on the chosen action; no-go (indirect): striatum → outer globus pallidus → subthalamic nucleus → inner globus pallidus, pressing the brake harder on the others; dopamine excites go cells and quiets no-go cells, so both push towards movement (receptor names D1/D2 as a fact, details `verify`) | Pathways |
  | `u08-lab-switch` | the Lab: the switchboard | Action Selection; Pathways |
  | `u08-case-dance` | Case 2: Huntington's disease | Pathways |
  | `u08-b12` | learning from reward (operant learning): dopamine cells fire more when things go better than expected, less when worse, and not at all for what was predicted; this teaches the striatum which actions to favour (`verify` on the prediction-error framing as taught) | Operational Learning |
  | `u08-b13` | chunking: practised steps fuse into one smooth sequence (tying shoelaces, typing a word, a familiar drive); habits run with little attention; the basal ganglia mark the start and end of a chunk (`verify`) | Chunking |
  | `u08-b14` | Parkinson's disease: dopamine cells in the substantia nigra die; signs: tremor at rest, slowness, stiffness, small handwriting, shuffling, a fixed face; signs often start on one side; treatments named as facts only: levodopa (the brain turns it into dopamine), deep brain stimulation | Parkinson's Disease |
  | `u08-b15` | beyond movement: parallel loops through the basal ganglia for thinking and for motivation and emotion; links (named as facts, `verify`): addiction and the reward signal, obsessive-compulsive disorder, Tourette syndrome | Non-Motor Functions |
  | `u08-b16` | the cerebellum and the basal ganglia together: the cerebellum learns from errors (how), the basal ganglia from reward (whether and which); both loop back to the cortex through the thalamus; two tremors side by side: at rest (basal ganglia) and near a target (cerebellum) | Cerebellum and BG Cooperation |
  | `u08-case-tremor` | Case 3, last lesson of the unit | Parkinson's Disease; Cerebellum and BG Cooperation |

- Unit 8 ends with 23 lessons (12 from Part 1, 11 here). Case 2 opens once Bites b01–b11 are done; Case 3 once every Bite is done; the badge comes when all three Cases are done (Part 1's rules).
- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u08` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named. No medical advice: treatments are named as facts, never as something to try.

## 3D brain

- Add six nodes from the BodyParts3D files already downloaded, built with `bounds: false` so nothing else moves: `caudate_L` (FMA72827), `caudate_R` (FMA72826), `putamen_L` (FMA72829), `putamen_R` (FMA72828), `globus-pallidus_L` (FMA72831), `globus-pallidus_R` (FMA72830).
- Three structures in `content/structures.yaml`: `caudate`, `putamen`, `globus-pallidus`, with names and notes in three languages, `units: [u08]`, and their mesh nodes. `docs/models/MODELS.md` gets their rows.
- The structures must be findable inside the brain (the translucent cortex view already used for the thalamus). `tests/brainModel.test.ts` checks the new nodes exist.
- *My call, after the builder check:* the globus pallidus sits inside the putamen's curve and may be hard to tap in 3D. The builder checks it headlessly; if it can't be tapped reliably, b10 asks for it with a `tap2d` on `bg-anatomy` instead, and the shared 3D picker is not changed. The caudate and putamen keep their `tap3d` questions.
- The substantia nigra and the subthalamic nucleus have no mesh: drawings only.

## Lab: The switchboard (`sim: switch`)

- **The view:** a simple circuit drawing. Three actions the cortex is considering, each a lamp: "reach for the cup", "scratch your nose", "tap your foot". Under each, a brake from the basal ganglia's output on its path through the thalamus. The striatum's go and no-go cells, and a dopamine supply from the substantia nigra. A readout of which actions get through, and how strongly.
- **Controls:** choose the wanted action; a dopamine dial (0–100%, normal 100%); a switch "lose the no-go cells" (Huntington's). A "Go" button runs one round of choosing.
- **The rules (the model):**
  - every action starts with the brake fully on; the cortex drives the wanted action strongly and the others weakly;
  - go release for the wanted action = its drive × go strength; no-go press on the others = their drive × no-go strength;
  - dopamine scales go up and no-go down (both towards movement); at low dopamine the wanted action's release is too weak to get through quickly: it starts late and small (slowness);
  - without no-go cells, the brake on the other actions is not pressed harder, so weakly driven actions slip through as unwanted movements;
  - an action gets through when its brake falls below a threshold; the readout shows how far each brake falls and how long the wanted one takes to start. Exact numbers are the builder's.
- **Goal: three tasks:**
  1. With normal dopamine, choose an action and press Go: only that one gets through.
  2. Turn dopamine down until the wanted action barely gets through (slow and small), then answer what this looks like in a person (Parkinson's slowness).
  3. Restore dopamine and remove the no-go cells: unwanted actions slip through; answer which disease this resembles (Huntington's).
- **Calm view:** a round is shown as a before-and-after still instead of brakes sliding.
- **Model:** pure TypeScript for drives, go and no-go, dopamine, the brake levels, which actions get through and how fast, and the task checks, with unit tests pinning: normal → only the wanted action; low dopamine → wanted action slower and weaker, others still held; no no-go → at least one unwanted action gets through; dopamine never makes the brake on the wanted action stronger.
- **Simplified:** real basal ganglia loops have many more parts and the two pathways interact; dopamine's effects on them are more complicated than one dial. The text says so.

## Case 2: `u08-case-dance`

- **Story:** an original patient. A 41-year-old has become fidgety over the past two years: sudden small jerks and twists of the hands and face that look almost like dancing, which they try to turn into deliberate gestures. Their family notices irritability and trouble planning. Their mother had something similar and died in her fifties.
- **Clues,** each unlocked by a question:
  1. **The movements are unwanted, brief and flowing from one body part to another (chorea).** Unlock: too much movement, not too little; which pathway's loss lets unwanted movements through (no-go). Links to the switchboard Lab.
  2. **Strength, reflexes and coordination tests are normal; finger to nose is accurate apart from the extra movements.** Unlock: not the motor path, not the cerebellum.
  3. **Their mother had the same illness; a gene test shows an expanded repeat in the huntingtin gene.** Unlock: a dominant inheritance, so each child of a parent with it has a one-in-two chance (`verify`).
  4. **A scan shows the caudate shrunken on both sides, with the ventricles beside it enlarged.**
- **Final call:** `tap3d`, candidates `caudate`, `putamen`, `globus-pallidus`, `thalamus`, `cerebellum`; answer `caudate`. Each candidate gets its own explanation.
- **Solved text:** Huntington's disease: the striatum's no-go cells are lost early, so unwanted movements slip through; later, more cells are lost and movements become slow and stiff. No cure exists; medicines can calm the movements (named as a fact). Clinical specifics `verify`.

## Case 3: `u08-case-tremor`

- **Story:** an original patient. A 68-year-old's right hand has trembled for a year when resting in their lap; it stops when they reach for a cup. Their handwriting has become small and cramped, they walk with short steps, and friends say their face looks less expressive.
- **Clues,** each unlocked by a question:
  1. **The tremor is at rest and stops on reaching; finger to nose is accurate.** Unlock: not a cerebellar tremor (links to Part 1's reach Lab).
  2. **Movements are slow and get smaller as they repeat (tapping fingers shrinks); the right arm is stiff when moved for them; strength and reflexes are normal.** Unlock: too little movement, not weakness.
  3. **The signs began on the right and are still worse there.** Unlock: Parkinson's often starts on one side (`verify`).
  4. **A scan of dopamine function shows reduced dopamine in the striatum, worse on the left.** Unlock: which cells have been lost (dopamine cells of the substantia nigra), and why the left side for a right-sided start (the basal ganglia work with the cortex of the same side, which moves the opposite body).
- **Final call:** `tap2d` on a new figure `bg-circuit`: a cut through the brain **seen from behind** (their left on our left, as in Part 1's figures, labelled "their left / their right"), showing both hemispheres. Regions: `striatum` (caudate and putamen of both sides, one region), `globus-pallidus` (both sides, one region), `thalamus` (both sides), `subthalamic-nucleus` (both sides), `substantia-nigra-left`, `substantia-nigra-right`, `motor-strip` (both sides), `cerebellum`. The answer is `substantia-nigra-left`; the right one gets its own explanation (it would match left-sided signs). Every region gets its own explanation. *My call, after the builder check: only the substantia nigra is split by side, because clue 4 builds to the side; splitting every structure would add explanations without teaching more.*
- **Solved text:** Parkinson's disease: loss of dopamine cells in the substantia nigra, so the go pathway is weak and the no-go pathway too strong; treatments named as facts (levodopa, deep brain stimulation). Clinical specifics `verify`.

## Drawings

- the brake: cortex → basal ganglia output → thalamus → cortex, with the brake on;
- `bg-anatomy`: a front-view section with caudate, putamen, globus pallidus, thalamus, subthalamic nucleus and substantia nigra labelled;
- the go and no-go pathways with dopamine's effect on each;
- the dopamine learning signal: three firing traces (better than expected, as expected, worse than expected);
- the two tremors side by side (at rest, near a target);
- `bg-circuit` (Case 3's figure, tappable; may share drawing code with `bg-anatomy`).

## Non-goals

- Neurotransmitter details beyond dopamine, GABA (named as the brake's signal) and glutamate (named once).
- The hyperdirect pathway, beyond at most one sentence.
- Treatment details, doses, side effects or instructions of any kind.
- Genetic counselling detail beyond the one-in-two fact.

## Anti-goals

- Getting the tremors backwards: basal ganglia tremor is at rest, cerebellar tremor grows near a target. Text, Lab, drawings and Cases agree, and Case 3's clues pin it.
- Getting dopamine's direction wrong: loss of dopamine means less movement (Parkinson's); loss of no-go cells means too much movement (Huntington's). Model tests pin both.
- Anything that reads as advice to a person with these conditions.
- A Huntington's Case that dwells on prognosis; the solved text is factual and brief.

## Approaches considered

- **Labs:** the master plan's switchboard (chosen earlier). Alternatives such as a reward-learning bandit were not offered; reward learning is covered in a Bite.
- **Cases:** chosen by the learner: Huntington's after the Lab, the trembling hand at the end.
- **3D:** adding the three basal ganglia structures (chosen): the files are already downloaded and earlier units added deep structures the same way. The substantia nigra has no mesh, so Case 3's final call is a 2D figure.

## Left to the builder

- Card wording, the question mix, glossary entries: striatum, caudate nucleus, putamen, globus pallidus, subthalamic nucleus, substantia nigra, dopamine, direct pathway, indirect pathway, action selection (if an article exists), reward prediction error, operant conditioning, chunking (psychology), habit, Parkinson's disease, levodopa, deep brain stimulation, bradykinesia, micrographia, Huntington's disease, chorea, huntingtin, obsessive-compulsive disorder, Tourette syndrome. Reuse ids that exist (`basal-ganglia`, `neurotransmitter`, `thalamus`, `cerebellum`, …).
- The Lab's layout, numbers and timings.
- Drawing layouts.
