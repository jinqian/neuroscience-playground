# Unit 8, Part 1: The Cerebellum — design

*Written on 2026-12-08. The learner asked for Unit 8 and wanted every Lab and Case offered: four Labs and three Cases. That is too much for one part, so Unit 8 is split in two, like Unit 3. Part 1 (this document) covers the cerebellum with three Labs and the first Case. Part 2 (a later design) covers the basal ganglia with the go/no-go switchboard Lab, a Huntington's disease Case and a Parkinson's Case ("the trembling hand"), and adds the caudate, putamen and globus pallidus to the 3D brain. Each part gets its own design, plan and review, and is merged before the next starts.*

## Intent

Part 1 follows the course's Cerebellum and Cerebellar Learning sections (8 videos). By the end the learner should be able to:
- say what the cerebellum does (coordination, timing, balance, learning) and what it does not do (it does not command muscles, so damage makes movement clumsy, not weak);
- describe the Purkinje cell and its two inputs, many weak parallel fibres and one strong climbing fibre;
- tell the midline (trunk, balance, gait) from the hemispheres (limbs), and explain why the cerebellum works on the **same** side of the body;
- explain the efference copy: the brain predicts what its own movement will feel like and subtracts it;
- explain how the cerebellum learns from errors, with the VOR, prism goggles and eyeblink conditioning as examples;
- recognise cerebellar signs (overshooting, a tremor that worsens near the target, a wide unsteady walk, slurred speech) and place them on the correct side.

## Goals

- **8 Bites, 3 Labs and Case 1**, forming the first part of `u08` in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u08-b01` | the data-driven cerebellum: small but holds most of the brain's neurons (about 69 of 86 billion: `verify`), mostly tiny granule cells; it takes in far more than it sends out; it compares what was intended with what happened and corrects; it tunes movement but commands no muscle (a link back to Unit 7's b02) | The Data-Driven Cerebellum |
  | `u08-b02` | the Purkinje cell: the only output of the cerebellar cortex, and it inhibits; its flat fan of dendrites (seen in Unit 1); two inputs: parallel fibres (from granule cells, fed by mossy fibres) by the hundred thousand, each weak, and a single climbing fibre from the inferior olive, very strong, firing when something goes wrong; output goes through the deep cerebellar nuclei | The Purkinje Cell |
  | `u08-b03` | cerebellar functions and signs of damage: coordination, timing, balance and eye movements; damage gives ataxia (clumsy, unsteady movement), dysmetria (overshooting or falling short), intention tremor (worse as the hand nears its target), trouble with fast alternating movements, slurred speech and a wide-based walk; strength is normal; alcohol briefly does something similar (named as a fact) | Cerebellar Functions |
  | `u08-lab-reach` | Lab A: Finger to nose | Cerebellar Functions |
  | `u08-b04` | topography: the midline (vermis) handles the trunk, posture and walking; the parts beside it, the limbs; the large outer hemispheres work with the cortex on planning and timing of skilled movements; the small flocculonodular lobe handles balance and the eyes (Unit 6); midline damage makes walking unsteady while the hands stay fine, outer damage makes the arm and hand clumsy | Topography |
  | `u08-b05` | laterality: each half of the cerebellum works on the **same** side of the body, because its pathways cross twice (once to the opposite cortex, once back down in the corticospinal tract); so right cerebellar damage makes the right hand clumsy, unlike a stroke in the motor strip; `tap3d` on `cerebellum` | Laterality |
  | `u08-b06` | the efference copy: when the brain sends a command, it keeps a copy and predicts what the movement will feel like and look like; the prediction is subtracted from what the senses report (reafference), so self-made sensations are dulled and the world stays still when the eyes move; poking the side of your eye moves the world because there is no copy (named as a fact, not as something to try); the cerebellum is thought to make the prediction (`verify`) | Efference Copy and Sensory Reafference |
  | `u08-lab-tickle` | Lab B: Tickle yourself | Efference Copy and Sensory Reafference |
  | `u08-b07` | cerebellar learning and the VOR: back to Unit 6's glasses; the error (the image slipping) arrives through climbing fibres; a climbing fibre firing together with parallel fibres weakens those parallel fibre synapses (long-term depression), so the Purkinje cell learns to answer differently; the flocculus does this for the VOR (`verify` on the mechanism details) | Cerebellar Learning and the VOR |
  | `u08-b08` | more cerebellar learning: prism goggles (adapt, then the after-effect); eyeblink conditioning (a tone before a puff of air, learned blink timing, lost with cerebellar damage); improving a skill by practice; learning is slow and specific to the movement | More Cerebellar Learning |
  | `u08-lab-prism` | Lab C: Prism goggles | More Cerebellar Learning |
  | `u08-case-wobble` | Case 1, last lesson of Part 1 | Cerebellar Functions; Topography; Laterality |

- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u08` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named. No medical advice: a treatment can be named as a fact, never described as instructions to try.

## Several Cases per unit (app change)

Today the app allows one Case per unit, which must be the unit's last lesson; it unlocks when every Bite in the unit is done; finishing it gives the unit's badge. Unit 8 will have three, so:
- **Validation:** a Case may appear anywhere in a unit's lesson list, but the last lesson of a unit that has any Case must still be a Case. (Part 1 ends with Case 1; Part 2 will append its lessons, with Case 2, Huntington's, after the switchboard Lab, and end with Case 3, the trembling hand.)
- **Unlocking:** a Case unlocks when every Bite **before it** in the unit is done (the same rule as other nodes). With one Case at the end, this is the same as today, so no earlier unit changes.
- **Badge:** the unit's badge is given when every Case in the unit is done. With one Case, this is the same as today. While only Part 1 exists, finishing Case 1 gives the Unit 8 badge; a learner who earns it then keeps it when Part 2 adds two more Cases (*my call: taking a badge away is worse than a badge earned early, and this is a personal app*).
- Tests pin each rule, including that every existing unit still behaves as before.

## Lab A: Finger to nose (`sim: reach`)

- **The view:** a figure's arm seen from above or the side (*builder's call*), a fingertip moving from the nose to a target dot held out in front; the fingertip's path is traced. A small speed trace under it.
- **Controls:** Reach; a switch "Cerebellum: healthy / damaged"; a speed choice "Quick / Slow".
- **The rules (the model):**
  - a reach is a movement towards the target with corrections; a **healthy** reach uses a prediction of where the arm will be, so it slows smoothly and stops on the target;
  - a **damaged** reach steers only on what the senses report, which arrives late; it overshoots, corrects too late the other way, and the sideways wobble grows as the finger nears the target (intention tremor); dysmetria and tremor come from the same delayed steering (*my call: one delay-feedback model, so the two signs are linked and not two separate effects*);
  - reaching **slowly** makes the damaged reach much more accurate, which is what patients learn to do (`verify`).
- **Goal: three steps:**
  1. Reach with a healthy cerebellum: the finger lands on the target.
  2. Switch to damaged and reach: it overshoots and wobbles. Then answer: "When is the wobble worst?" (near the target).
  3. Reach slowly with the damaged cerebellum and land within the target.
- **Calm view:** the reach is drawn at once as a finished path (with a ghost of the healthy path), no animation.
- **Model:** pure TypeScript simulation in fixed time steps (path, overshoot, wobble near the target, landing check), with unit tests: healthy overshoot < a small bound, damaged overshoot clearly larger, damaged wobble larger in the last part of the reach than the first, slow damaged reach lands.
- **Simplified:** real cerebellar damage has many causes and patterns, and the brain also uses vision during a reach. Its text says so.

## Lab B: Tickle yourself (`sim: tickle`)

- **The view:** a palm, a soft brush on a small robot arm stroking it, and a control stick the learner moves (drag or a slider). A "How ticklish?" gauge.
- **Controls:** "Who moves the brush?" (you, through the robot / someone else); a delay slider (0–300 ms); an angle slider (0–90°: the robot strokes in a different direction from your hand).
- **The rules (the model):**
  - the brain predicts the touch from the copy of your command; ticklishness grows with the mismatch between prediction and touch;
  - **you, no delay, same direction:** almost no tickle;
  - **delay:** ticklishness rises with the delay and levels off around 200 ms; **angle:** it rises with the angle; **someone else:** full tickle, because there is no command to copy. Based on the robot experiments of Blakemore and colleagues (1999–2000); the exact curve is my simplification and marked `verify`.
- **Goal: three steps:**
  1. Stroke your own palm through the robot with no delay: it barely tickles.
  2. Add delay until it tickles (above a set level on the gauge).
  3. Let someone else stroke, then answer: "Why can't you tickle yourself?" (your brain predicts the touch from the copy of your command and dulls it).
- **Calm view:** no moving brush; each stroke shows as a still with the gauge value.
- **Model:** pure TypeScript for the predicted touch, mismatch and ticklishness, with unit tests pinning: self < other; ticklishness rises with delay up to about 200 ms then levels; rises with angle.
- **Simplified:** ticklishness is a feeling, and the gauge is a rough rating; the text says so.

## Lab C: Prism goggles (`sim: prism`)

- **The view:** a dartboard seen from the thrower's side, a dart that lands where the throw went, and a row of past throws showing how far each missed (a learning curve). Goggles drawn on or off.
- **Controls:** Throw; Goggles on / off; Cerebellum healthy / damaged.
- **The rules (the model):**
  - with goggles on, the world looks shifted sideways (say 15°: *builder's call*), so the first throws miss to that side;
  - each throw, a healthy cerebellum corrects the aim by a share of the miss (trial-by-trial learning), so the throws come back to the centre over about 10 throws;
  - goggles off: the corrected aim now misses the **other** way (the after-effect), then fades over a few throws;
  - **damaged cerebellum:** the aim barely changes, so the throws keep missing and there is no after-effect (from the prism studies of Thach and colleagues, `verify`).
  - Each throw has a little random scatter; the scatter is seeded so tests are repeatable.
- **Goal: three steps:**
  1. Put the goggles on and throw until three throws in a row hit near the centre.
  2. Take them off and throw: see the after-effect, and answer which way the dart misses and why.
  3. Switch to damaged, put the goggles on and throw ten times; answer what is different (no learning, so no after-effect either).
- **Calm view:** throws are already discrete; the dart lands without a flight animation.
- **Model:** pure TypeScript for aim, shift, learning rate, after-effect and step checks, with unit tests: healthy error shrinks with throws; after-effect opposite in sign; damaged error stays large and leaves no after-effect.
- **Simplified:** real adaptation also involves the arm and the eyes and is not just the cerebellum; the text says so.

## Case 1: `u08-case-wobble`

- **Story:** an original patient. A 63-year-old had sudden dizziness and vomiting this morning. Now their right hand misses when reaching for a cup, and they veer to the right when walking. Their speech is a little slurred.
- **Clues,** each unlocked by a question:
  1. **Strength is full on both sides, the knee jerks are normal, and the big toes curl down.** Unlock question: the motor path from Unit 7 is intact, so the problem is coordination, not strength.
  2. **Finger to nose on the right overshoots and wobbles more as the finger nears the nose; the left is normal; fast tapping of the right hand is irregular.** Unlock question: these are cerebellar signs (links to the reach Lab), and a tremor that grows near the target is not one at rest.
  3. **Both the arm and the walk are affected on the right.** Unlock question: which side of the cerebellum? The same side as the signs, because its pathways cross twice.
  4. **A scan shows a small stroke.** No new question; it leads to the final call.
- **Final call:** `tap2d` on a new figure, `cerebellum-back`: the brain from behind with the cerebellum below. Regions: left motor strip, right motor strip, left cerebellar hemisphere, right cerebellar hemisphere, vermis (midline), brainstem. The right answer is the right cerebellar hemisphere, and every other region gets its own explanation (the left motor strip would weaken the right hand; the vermis would mainly upset walking and leave both hands fine; the left hemisphere would affect the left side).
- **Solved text:** a stroke in the right half of the cerebellum. Clinical specifics are marked `verify`. Treatment may be named only as a fact.
- *My call:* Unit 3's Case is also a stroke, but in the cortex, and the learner asked for this one; the twist here is the side.

## 3D brain

- No new meshes in Part 1. The cerebellum is one mesh (not split left and right), so laterality is tested on the 2D Case figure. b05 uses `tap3d` on `cerebellum`.

## Non-goals

- The basal ganglia beyond a preview (Part 2).
- Cerebellar circuitry beyond the Purkinje cell, its two inputs and the deep nuclei: no Golgi, basket or stellate cells.
- Theories of the cerebellum's role in thinking, beyond one sentence.
- Treatment or rehabilitation instructions of any kind.

## Anti-goals

- Getting the side wrong: cerebellar signs are on the **same** side as the damage. Every model, text, drawing and the Case must agree, and tests pin the Case's answer.
- Saying cerebellar damage paralyses or weakens.
- Mixing up the tremors: cerebellar tremor grows during movement near a target; a tremor at rest belongs to Parkinson's (Part 2).
- A tickle Lab that implies the learner can feel anything on screen: it models a rating, and its text says so.

## Approaches considered

- **Labs:** the learner asked for all three offered (finger to nose, tickle yourself, prism goggles). The fourth, the go/no-go switchboard, is Part 2's.
- **Split:** two parts, the cerebellum first (chosen). One large part would be twice Unit 7's size; three parts would separate each Case from the lessons it tests.
- **Cases:** the learner chose three, with Huntington's disease as the third. Case 1 is the cerebellar stroke; Part 2 will hold Huntington's after the switchboard Lab and the trembling hand (Parkinson's) at the end.
- **Case 1's final call:** a 2D figure with both cerebellar halves (chosen, my call) rather than `tap3d` on the cerebellum, because the 3D cerebellum is one piece and could not test the side.

## Left to the builder

- Card wording, the question mix, glossary entries: granule cell, Purkinje cell (exists: reuse), parallel fibre, climbing fibre, mossy fibre, inferior olive, deep cerebellar nuclei, vermis, flocculonodular lobe, ataxia, dysmetria, intention tremor, dysdiadochokinesia, efference copy, corollary discharge (if separate), reafference, cerebellar long-term depression, prism adaptation, eyeblink conditioning.
- Drawings:
  - the cerebellum's place and its parts (vermis, hemispheres, flocculonodular lobe);
  - a Purkinje cell with parallel fibres and one climbing fibre;
  - the double crossing (cerebellum ↔ opposite cortex ↔ back across to the same side);
  - the efference copy loop (command, copy, prediction, comparison);
  - `cerebellum-back` (the Case figure, six regions).
- The Labs' exact layout, delay values, learning rate, shift angle and scatter.
