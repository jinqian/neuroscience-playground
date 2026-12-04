# Unit 7: Voluntary Movements — design

*Written on 2026-12-04. The learner asked for Unit 7 and picked "The reflex hammer" as the second Lab. The first Lab, orderly recruitment of motor units, comes from the master plan (`2026-11-19-neuro-playground-design.md`), whose Lab list names "motor unit orderly recruitment; CPG oscillator" for U7. The unit stays one part, like Units 5 and 6.*

## Intent

Unit 7 follows the course module Voluntary Movements (about 1h28m, 17 videos). By the end the learner should be able to:
- describe the motor hierarchy (cortex, brainstem, spinal cord, motor neurons) and why it is not a strict chain of command;
- tell slow and fast muscle fibres apart, say what a motor unit is, and explain why motor units are recruited smallest first;
- trace the stretch reflex (the knee jerk) round its loop, explain what gamma motor neurons add, and read a reflex that is absent or brisk;
- explain how posture and rhythms like walking run largely without conscious control;
- say what praxis is, and why an emotional smile and a smile on command take different paths.

## Goals

- **10 Bites, 2 Labs and the Case**, forming `u07` in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u07-b01` | the motor hierarchy: plans in the cortex (motor strip and the areas in front of it), the brainstem, the spinal cord, and the motor neurons, the "final common path" every movement passes through; upper motor neurons (brain to spinal cord) and lower motor neurons (spinal cord to muscle) | Intro; Motor Hierarchy |
  | `u07-b02` | not a strict chain: the levels work in parallel; the spinal cord does much on its own (reflexes, rhythms); the cerebellum and basal ganglia tune movement from the side without commanding muscles (preview of Unit 8) | Problems with Motor Hierarchy; Motor Modulation |
  | `u07-b03` | slow and fast fibres: slow fibres are red (myoglobin), use oxygen, tire slowly, hold posture and run marathons; fast fibres are pale, strong and quick but tire fast, for sprints and jumps (only the fastest type is truly pale: marked `verify`); most muscles mix both; dark and white meat | Fast and Slow Fibers |
  | `u07-b04` | motor units: one motor neuron and all the fibres it drives; all its fibres are of one type; small motor neurons drive small, slow units, big ones drive big, fast units; an eye muscle's units have a few fibres, a thigh's thousands | Motoneuron Types |
  | `u07-lab-recruit` | Lab A: Squeeze | Orderly Recruitment |
  | `u07-b05` | orderly recruitment (the size principle): as effort grows, small units join first and big ones last; this gives fine control of light forces; force also grows as each unit fires faster | Orderly Recruitment |
  | `u07-b06` | exercise and muscle mass: training thickens existing fibres rather than adding new ones or new motor neurons; endurance training improves the fibres' use of oxygen; unused muscle shrinks (atrophy), and a muscle whose nerve is cut wastes away | Exercise and Muscle Mass |
  | `u07-b07` | the stretch reflex: the muscle spindle senses stretch; its sensory fibre synapses directly on the motor neurons of the same muscle (one synapse, so it is fast) and, through an interneuron, relaxes the opposing muscle (reciprocal inhibition); the knee jerk | Monosynaptic Reflex |
  | `u07-lab-hammer` | Lab B: The reflex hammer | Monosynaptic Reflex; Gamma Reflex Loop |
  | `u07-b08` | co-activation and the gamma loop: gamma motor neurons tighten the spindle's ends so it stays taut and sensitive while the muscle shortens; the brain fires alpha and gamma together; through the gamma loop the brain sets how strong reflexes are; damage to upper motor neurons leaves reflexes brisk and muscles stiff (spasticity), with an up-going big toe (Babinski sign); damage to lower motor neurons leaves them weak or absent, with wasting | Co-activation; Gamma Reflex Loop |
  | `u07-b09` | automatic movements: posture is kept by the brainstem and spinal cord using balance, vision and body sense; the body braces before you move (you lean back before lifting an arm); central pattern generators in the spinal cord make the rhythm of walking, even without the brain in animals such as cats (the human evidence is partial: marked `verify`), while the brain starts, stops and adjusts it | Posture; Postural Control; Central Pattern Generator |
  | `u07-b10` | self-generated movements: the premotor and supplementary motor areas plan and sequence; praxis, the skill of planned movement, and apraxia, losing it though strength is fine (often after left parietal damage); emotional movements take a separate path, so a stroke patient who cannot smile on command may still smile at a joke | Self-Generated: Intro; Praxis; Emotional Movements |
  | `u07-case-disc` | the unit's Case, last on the path | Monosynaptic Reflex; Gamma Reflex Loop; Exercise and Muscle Mass |

- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u07` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named. No medical advice: a treatment can be named as a fact, never described as instructions to try.

## Lab A: Squeeze (`sim: recruit`)

- **The view:**
  - a hand squeezing a grip, with an effort slider (0–100%);
  - a row of 10 motor units, from small (slow, red) to big (fast, pale), each drawn at a size that shows its strength; a unit lights up and shows its firing when it is recruited;
  - a force bar with a target band when a task needs one, and a force-over-time trace.
- **The rules (the model):**
  - each unit has a recruitment threshold on the effort scale; in normal order the smallest has the lowest threshold;
  - unit strength grows steeply with size: the biggest unit is about 50 times the smallest (*my call; real ratios vary widely and are marked `verify`*); the strengths add up to 100% at full effort;
  - once recruited, a unit starts at a minimum firing rate that already gives 30% of its full strength, then its force grows with effort above its threshold (it fires faster), up to its full strength (rate coding). *(My call, after the builder check: the starting jump is what makes task 2's egg break.)*
  - fast units tire: while active they lose force over time, and recover at rest; slow units barely tire.
  - a "Big units first" switch reverses the order, for the comparison in task 2.
- **Goal: three tasks:**
  1. **Hold the egg:** produce a light, steady force inside the band (5–10%) for 3 seconds. Only the smallest units are active.
  2. **Big units first:** switch the order and try again. The first unit to join already overshoots the band: the egg breaks. The task is done once the learner has seen that.
  3. **Squeeze and hold:** squeeze at full effort and hold until force falls below 70% of its start. Then answer which units tired (the big, fast ones).
- **Calm view:** the shared Calm view switch, as in Unit 6. Nothing advances on its own; "Next second" moves time on. Every task can be finished in calm view.
- **Model:** pure TypeScript for thresholds, unit forces, rate coding, fatigue, recovery, order and task checks, with unit tests. Time runs in fixed ticks.
- **Simplified:** real muscles have hundreds of motor units, the effort-to-force curve differs between muscles, and fatigue has many causes. The Lab speeds fatigue up to seconds. Its text says so.

## Lab B: The reflex hammer (`sim: hammer`)

- **The view:**
  - a seated leg seen from the side, hanging freely, with a hammer near the tendon below the kneecap;
  - beside it, the reflex loop as a drawing: muscle spindle in the thigh muscle → sensory fibre → spinal cord (one synapse) → motor neuron → thigh muscle contracts → the lower leg kicks; a second branch through an interneuron relaxes the muscle at the back of the thigh. Each step lights up in turn after a tap;
  - a kick readout: absent, weak, normal or brisk.
- **Controls:** Tap; "Hook fingers and pull" (the reinforcement manoeuvre); a patient picker: Healthy, Patient A, Patient B.
- **The rules (the model):**
  - kick size = arc intact × spindle sensitivity × brain's restraint, shown as a kick angle and a grade: absent, reduced, normal, brisk;
  - *My call, after the builder check:* the normal range is wide, so a reinforced healthy kick is bigger but stays **normal**; only Patient B reaches **brisk** (and the other thigh twitches too, a sign the reflex is spreading). Tests pin that reinforced healthy < brisk. No preset shows "reduced"; it is on the scale so the readout matches clinical wording.
  - **healthy:** a normal kick; reinforcement makes it bigger.
  - **Patient A (lower motor neuron damage: the nerve to the thigh muscle):** the arc is broken, so there is no kick, and reinforcement does not bring it back. The loop drawing shows the break.
  - **Patient B (upper motor neuron damage, above the spinal cord):** the arc is intact but the brain's restraint is gone, so the kick is brisk.
  - *My call:* the Lab sits before b08, so it explains reinforcement only as "the brain turns the reflex circuit up" and does not name gamma motor neurons; b08 then names them as one part of that. The mechanism is debated, so that text is marked `verify`.
- **Goal: three steps:**
  1. Tap the healthy knee and watch the signal go round the loop.
  2. Tap again while the person hooks their fingers and pulls: the kick grows.
  3. Test Patients A and B, and for each say where the damage is: in the nerve or motor neurons (lower), or in the brain or spinal cord above (upper). A is lower, B is upper.
- **Calm view:** the kick and the lighting loop are short and only start on a tap; in calm view the kick is shown as a before-and-after still and the loop lights all at once.
- **Model:** pure TypeScript for kick size by patient and reinforcement, the grade (absent/weak/normal/brisk), the loop steps, and the step checks, with unit tests.
- **Simplified:** real grading uses a 0–4 scale, a brisk reflex alone is not a diagnosis, and the full loop takes about 20–30 ms rather than a visible second. Its text says so; the timing is marked `verify`. It also says that right after sudden damage (the first days after a stroke or spinal injury) reflexes can be absent before they become brisk.

## Case: `u07-case-disc`

- **Story:** an original patient. A 45-year-old has had low back pain for six weeks after moving furniture. Now the right knee gives way on the stairs, and the front of the right thigh looks thinner. A patch on the inside of the right shin feels numb.
- **Clues,** each unlocked by a question:
  1. **Straightening the right knee is weak, and the right thigh muscle is thinner.** Unlock question: wasting points to the lower motor neuron or its nerve, which keeps the muscle alive, not the brain.
  2. **The right knee jerk is absent, even with fingers hooked and pulled; the left is normal; the big toe curls down on both sides.** Unlock question: a broken reflex loop on one side, and no Babinski sign, so not upper motor neuron damage. Links to the hammer Lab.
  3. **The numb patch on the inner shin, and pain that starts in the back and shoots down the leg.** Unlock question: sensory fibres are hit as well, so the problem is not in the motor neurons' cell bodies but where sensory and motor fibres run together; pain starting in the back points to where they leave the spine, the nerve root, rather than the nerve in the thigh. *(After the builder check: a femoral nerve injury would explain the weakness and numbness too; the back pain is what separates them.)*
  4. **A scan shows a disc bulging between two lower back vertebrae, pressing on a nerve root on the right.** Unlock question: which root the knee jerk depends on (the lower back roots around L3–L4). Marked `verify`.
- **Final call:** `tap2d` on a new figure, `motor-path`: the path from the left motor strip down to the right thigh. Regions: motor strip, internal capsule, brainstem, spinal cord (the descending tract), front horn (the lower motor neuron's cell body), nerve root, thigh muscle. The right answer is the nerve root, and every other region gets its own explanation.
- **Solved text:** a slipped disc compressing a lower back nerve root (radiculopathy). Clinical specifics, including how soon wasting shows, are marked `verify`. Treatment may be named only as a fact.

## 3D brain

- No new meshes. The anatomy source has no separate pyramids, red nucleus, premotor or supplementary motor areas, or front horn.
- `tap3d` questions reuse `motor-strip` (b01 and b10). `spinal-cord` is 2D-only in the 3D brain, so b09 uses a `tap2d` on the existing `cnsPns` figure instead.

## Non-goals

- The cerebellum and basal ganglia in any depth (Unit 8).
- Muscle contraction chemistry (actin, myosin, calcium) beyond a mention.
- Detailed tract anatomy beyond "crosses in the lower brainstem".
- Treatment instructions of any kind.

## Anti-goals

- Getting the reflex reading backwards: lower motor neuron damage makes reflexes weak or absent, upper makes them brisk. Every model, text and drawing must agree, and the model tests pin it.
- A recruitment Lab in which big units join first in normal order, or fatigue hits slow units more than fast ones.

## Approaches considered

- **Lab B:**
  - **The reflex hammer (chosen by the learner):** clinically useful, sets up the Case.
  - **The walking-rhythm generator:** more playful, but ties less directly to the rest of the unit and the Case. Rhythms are covered in a Bite.
- **Lab A:** the master plan's orderly recruitment, with a "Big units first" switch so the learner feels why the order matters, and fatigue so fibre types show up.
- **Case:**
  - **A slipped disc pressing a nerve root (chosen, my call):** a pure lower motor neuron picture with an absent reflex, the opposite of the hammer Lab's Patient B, and distinct from Unit 3's stroke Case.
  - A small deep stroke with brisk reflexes: rejected, because Unit 3's Case is already a stroke.
  - Motor neuron disease (ALS): rejected, because it mixes upper and lower signs, which makes a single tap ambiguous.
- **One part:** the module is about the length of Units 5 and 6.

## Left to the builder

- Card wording, the question mix, glossary entries: motor hierarchy (if an article exists), upper motor neuron, lower motor neuron, corticospinal tract, premotor cortex, supplementary motor area, basal ganglia, skeletal muscle fibre types (slow-twitch, fast-twitch), myoglobin, motor unit, size principle, muscle hypertrophy, muscle atrophy, stretch reflex, patellar reflex, muscle spindle, alpha motor neuron, gamma motor neuron, interneuron, reciprocal inhibition, spasticity, Babinski sign, Jendrassik manoeuvre, posture, central pattern generator, apraxia, Duchenne smile, radiculopathy, intervertebral disc herniation.
- Drawings:
  - the motor hierarchy (levels from cortex to muscle);
  - `motor-path` (the Case figure, with seven regions);
  - slow and fast fibres side by side;
  - motor units of different sizes;
  - the stretch reflex loop with reciprocal inhibition;
  - the spindle with and without gamma drive while the muscle shortens;
  - a walking rhythm from two alternating half-centres.
- The Labs' exact layout, tick rate, unit thresholds and fatigue rates.
