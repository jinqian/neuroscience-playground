# Unit 4, Part 1: From Stimulus to Retina — design

*Written on 2026-11-27, after the learner agreed to build Unit 4 in two parts, with these Labs. Extends `2026-11-19-neuro-playground-design.md`.*

## Intent

Unit 4 follows the course module Perception and Vision, in two parts:

1. **From stimulus to retina** (this part): what perception is, illusions, Weber's law, the eye's optics and focusing.
2. **From retina to seeing**: rods and cones, colour, visual fields, edges, learning to see, and the unit's Case (a tumour pressing on the optic chiasm).

After Part 1 the learner should understand two things:
- Perception is the brain's interpretation of a stimulus, not a copy of it. Illusions and Weber's law show this.
- The eye has to bend light onto the retina. It changes focus for near objects, and some eyes need help to do it.

## Goals

- **7 Bites and 2 Labs.** `sources:` are set to the course video titles. They form `u04` in this order:

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u04-b01` | the road to perception: stimulus → receptor → signal → brain → perception; each sense picks up only a range of stimuli (e.g. light of about 400–700 nm) | Intro; The Road to Perception; Stimulus Set |
  | `u04-b02` | more than five senses: balance, body position, temperature, pain, and senses from inside the body | Name the Senses |
  | `u04-b03` | illusions: the brain makes its best guess. Covers line length with arrow ends, a shade that changes with its surroundings, edges that aren't there, and sound illusions (as text) | Optical Illusions; Auditory Illusions |
  | `u04-b04` | Weber's law: the smallest difference you can notice grows in proportion to the starting amount | Weber's Law |
  | `u04-lab-weber` | Lab A | Weber's Law |
  | `u04-b05` | the eye and the visual pathway at a glance: cornea, pupil, lens, retina, optic nerve, chiasm, thalamus (LGN), visual cortex | The Visual Pathway |
  | `u04-b06` | focusing: the cornea does most of the bending and the lens fine-tunes it; for near objects the lens rounds up; the near triad (focus, eyes turn in, pupils narrow); presbyopia with age | Distance Vision; Near Vision + Near Triad |
  | `u04-b07` | short sight and long sight are an eye too long or too short for its focus; emmetropization (a growing eye tunes its length) | Emmetropization |
  | `u04-lab-focus` | Lab B | Distance Vision; Near Vision + Near Triad; Emmetropization |

- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u04` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named.
- **All illusion drawings are original.** They are new drawings of well-known kinds of illusion, not copies of the course's or anyone's published images.

## Lab A: Weber's law (`sim: weber`)

- **What you do:** two boxes of dots appear side by side. You tap the box with more dots.
- **Three rounds,** each with a different base count: about 10, 40 and 160 dots.
- **How a round works:**
  - The difference starts large, about +50%.
  - It shrinks after a right answer and grows after a wrong one.
  - After a fixed number of trials (about 6–8), the round records the smallest difference you could tell apart.
- **Result:** a small chart of the noticed difference against the base count. The point is that the difference grows with the base while the *ratio* stays about the same. A line under the chart gives your ratio for each round.
- **Goal:** finish all three rounds. The result is personal, so the goal is completing the experiment, not hitting a number.
- **Model:** a pure TypeScript model for rounds, the difference schedule, the recorded threshold and the ratio, with unit tests. Dot positions use a seeded random layout, so tests are repeatable.
- **Simplified:** a real experiment uses many more trials. Very small or very large amounts also bend the rule.

## Lab B: Focus the eye (`sim: focus`)

- **The view:** a 2D side view of an eye with light rays coming in from an object.
  - Rays come in parallel from a far object, or spreading out from a near one.
  - You see where the rays meet. The image is sharp when they meet on the retina.
- **Controls:**
  - a lens slider (flatter ↔ rounder: how much the lens bends light);
  - an object toggle (far / near);
  - for the last two tasks, a choice of glasses: none, spreading (−) or gathering (+).
- **Four tasks,** in order:
  1. Normal eye, far object: relax the lens until the image is sharp.
  2. Normal eye, near object: round up the lens to refocus. This is accommodation.
  3. An eye that is too long, far object: even a fully relaxed lens can't focus. Pick the spreading glasses. This is short sight.
  4. An eye that is too short, near object: the lens can't round up enough. Pick the gathering glasses. This is long sight.
- **Feedback:** where the rays meet (in front of, on, or behind the retina) is shown and said in words. Each task says why its fix works.
- **Goal:** all four tasks done.
- **Model:** a pure TypeScript thin-lens model in dioptres. It uses the eye's power plus the lens setting plus the glasses, with the object distance and the eye length, and returns where the image falls relative to the retina. Unit tests cover all four tasks.
- **Simplified:** the real eye has several bending surfaces. The cornea does most of the work, and the model lumps it together with the lens.

## 3D brain

No new 3D structures in Part 1. The eye isn't in the brain model, and the visual pathway is introduced in 2D here. Part 2 will check whether optic nerve, chiasm and tract meshes exist in the anatomy source.

## Non-goals

- Rods, cones, colour, visual fields, edges, learning to see, and the Case (Part 2).
- Audio. Sound illusions are described in text; playable sounds can come with the hearing unit.
- Astigmatism, cataracts, eye diseases beyond short sight, long sight and presbyopia.

## Anti-goals

- Illusions presented as tricks or failures. They show how the brain normally interprets.
- Medical or eyewear advice.

## Approaches considered

- **Weber Lab:** a two-choice "which has more?" task vs a slider where you mark when you notice a difference.
  - **Two-choice was chosen** (my call). It can be scored and it is how such thresholds are really measured. A slider only records what you say you noticed.
- **Focus Lab:** a ray diagram vs a blurred photo that sharpens.
  - **The ray diagram was chosen** (my call). It shows *why* the image blurs, which is what the course teaches.
- **Split:** the learner approved two parts, with these Labs.

## Left to the builder

- Card wording, the question mix, glossary entries (e.g. perception, transduction, sensory receptor, proprioception, Weber's law / just-noticeable difference, cornea, lens, retina, pupil, accommodation, near triad, presbyopia, myopia, hyperopia, emmetropization, optic nerve, optic chiasm, lateral geniculate nucleus, primary visual cortex).
- The illusion drawings, the eye drawing, the ray art, the round sizes and the trial counts.
