# Unit 5: Hearing — design

*Written on 2026-12-01. The learner asked for the next unit, agreed to build it as one part with the outline below, and said yes to the app playing real sounds. Extends `2026-11-19-neuro-playground-design.md` (whose Lab list names "cochlea frequency map with playable tones" for U5).*

## Intent

Unit 5 follows the course module Hearing (about 1h20m, 15 videos). By the end the learner should be able to do two things:
- explain how the ear turns air pressure into a place along the cochlea, and how the outer hair cells amplify it;
- tell sound not getting in (conductive loss) from the inner ear or nerve failing (sensorineural loss), using the bedside tuning-fork tests.

This is the first unit where the app **plays sound**. Hearing a pitch while seeing where it lands on the cochlea is the point of the main Lab.

## Goals

- **9 Bites, 2 Labs and the Case**, forming `u05` in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u05-b01` | what hearing gives us and what losing it is like: isolation, effort in conversation, how common it is with age | Introduction; Experiences of Hearing Loss |
  | `u05-b02` | the road from ear to cortex: outer ear → middle ear → cochlea → auditory nerve → brainstem nuclei → inferior colliculus → medial geniculate (thalamus) → auditory cortex; both ears reach both sides early, so one-sided cortex damage rarely deafens an ear | Hearing Pathways |
  | `u05-b03` | the outer ear: the pinna and canal funnel and shape sound; the pinna's folds help tell up from down; earwax | External Ear |
  | `u05-b04` | the middle ear: eardrum and three ossicles match air to fluid (without them most sound would bounce off); two tiny muscles damp loud sounds; the Eustachian tube | Middle Ear |
  | `u05-b05` | the inner ear: the cochlea's basilar membrane is stiff and narrow at the base, wide and floppy at the apex, so high pitches peak near the base and low pitches near the apex (a place map, "tonotopy"); inner hair cells send the signal | Inner Ear |
  | `u05-lab-cochlea` | Lab A | Inner Ear; Cochlear Amplifier |
  | `u05-b06` | the cochlear amplifier: outer hair cells lengthen and shorten with the sound, boosting quiet sounds and sharpening the peak; they are the cells most easily lost to noise, age and some drugs | Cochlear Amplifier; Outer Hair Cell Motility |
  | `u05-b07` | the ear makes sounds: otoacoustic emissions from the outer hair cells; used to screen newborns' hearing; their absence points to the cochlea | Otoacoustic Emissions |
  | `u05-b08` | two kinds of hearing loss: conductive (outer or middle ear: wax, fluid, a stiff stapes) vs sensorineural (cochlea or nerve: noise, age, a growth on the nerve); age-related loss starts with high pitches; hearing aids and cochlear implants | Hearing Loss; Clinical Vignette: One Man's Story of Hearing |
  | `u05-lab-forks` | Lab B | Rinne Test; Weber and Rinne |
  | `u05-b09` | the brain completes what it hears: expectation fills gaps (speech heard through noise); prosody, the melody of speech that carries questions and feelings; with sound examples | Expectation; Prosody; Communication; Wrap-up |
  | `u05-case-nerve` | the unit's Case, last on the path | Hearing Loss; Weber and Rinne; Otoacoustic Emissions |

- Every new text is in EN/FR/ZH. Every new glossary term has `unit: u05` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer metaphors. The course platform, course title and university are never named. No medical advice.

## Sound

- **A small sound module** (`src/sound/`) built on the browser's Web Audio API, with no new dependency and no audio files. Every sound is synthesised:
  - a pure tone at a given pitch;
  - a tuning-fork tone (a tone that fades out);
  - a pitch glide up or down (a hummed "question" and "statement");
  - an endlessly rising tone, the classic sound illusion that Unit 4 postponed (a Shepard tone).
- **Safety and comfort:**
  - nothing plays until the learner taps a play button; there is no autoplay;
  - every sound fades in and out (no clicks);
  - the loudness is capped low in code;
  - a one-line note before the first sound: use a low volume or headphones;
  - one global sound on/off switch, saved with progress, **on by default** (nothing plays until a tap anyway; my call). When off, play buttons say sound is off, and the Labs still work from the picture alone.
- **In Bites:** a card can carry a `sound:` field naming one sound from a fixed registry, shown as a play button on the card. The content validator checks the id. Used in `u05-b05` (low vs high tone), `u05-b09` (question vs statement glide; the rising illusion), and `u04-b03` (Unit 4's illusions Bite gets the rising illusion it postponed; my call).
- **Where the browser blocks or lacks audio** (no Web Audio, or blocked until a tap), the play button shows a short "sound unavailable" note. Nothing else breaks.
- **Tests** replace the audio context with a fake that records what was asked to play.

## Lab A: The cochlea's piano (`sim: cochlea`)

- **The view:** the cochlea unrolled into a long strip, from base (by the oval window, narrow and stiff) to apex (wide and floppy), with a pitch scale along it. Below, a pitch control (100 Hz to 8,000 Hz, on a log scale) and a Play button.
- **What you see:** playing a tone draws the travelling wave along the strip. Its peak sits at the place for that pitch, from the Greenwood map: `f = 165.4 × (10^(2.1·x) − 0.88)`, where x is the fraction of the length from the apex.
- **Amplifier switch:** outer hair cells on or off. Off, the peak is lower and broader. This is how quiet sounds and fine pitch differences are lost when outer hair cells die.
- **The strip is the whole cochlea** (about 20 to 20,000 Hz along its length), true to the anatomy. The pitch control covers 100 to 8,000 Hz, so the very ends of the strip (about the last 8% at the apex and 19% at the base) never light up. They are drawn faintly and labelled as beyond this Lab's range. *(My call, after the builder check.)*
- **Goal: four tasks:**
  1. Make the base move: play a high tone, with the peak in the base third of the strip (above about 4,000 Hz).
  2. Make the apex move: play a low tone, with the peak in the apex third (below about 670 Hz).
  3. **A mystery tone:**
     - **With sound on:** the mystery tone plays but its wave is *not* drawn. The learner plays their own tones, whose waves are drawn, compares them by ear, then taps where the mystery tone would peak.
     - **With sound off or unavailable:** the mystery pitch is shown as a number, and the learner uses the pitch scale.
     - **Tolerance:** generous, about ±10% of the strip's length (roughly an octave either way), because matching pitch by ear is hard. *(My call.)*
  4. Turn the amplifier off and play any tone: see the peak sag and spread. Then say what that means for hearing (one multiple-choice step inside the sim).
- **Model:** pure TypeScript. The pitch-to-place map and its inverse, the wave envelope (peak height and width, with and without the amplifier), the tasks and their checks, with unit tests.
- **Simplified:** the real wave and the amplifier are far more complex. The cochlea is coiled. The pitch range here is a slice of the human range (about 20 to 20,000 Hz). The Lab says so in its "Simplified model" note.

## Lab B: The tuning-fork tests (`sim: forks`)

- **The view:** a patient's head from the front, and a tuning fork you can place in three spots:
  - on the top of the head or forehead (Weber test);
  - on the bone behind the left or right ear, then next to that ear (Rinne test, one side at a time).
- **What you get:** the patient's answer in words, e.g. "It's louder in my left ear" or "I heard it longer next to my ear than on the bone". If sound is on, a fading fork tone plays when the fork is struck.
- **The rules (the model):**
  - **Rinne:** normal and sensorineural ears hear air longer than bone ("positive"). An ear with conductive loss hears bone longer ("negative").
  - **Weber:** a normal pair hears it in the middle. With conductive loss, it is louder in the affected ear. With sensorineural loss, it is louder in the good ear.
- **Goal:** four patients, one at a time. For each, run the tests you choose, then answer: which ear (left / right) and which kind (conductive / sensorineural).
- **Answering:** the learner may answer at any time. *(My call, after the builder check.)* If the answer is wrong:
  - if a test already run contradicts it, the feedback names that result (e.g. "Weber was louder in the left ear; with sensorineural loss it would be louder in the good ear");
  - if nothing run so far rules it out, the feedback says so and names a test that would decide (e.g. "Your results so far fit that too. Try Rinne on the right ear.").
  - This way the Lab teaches the reasoning, and guessing alone doesn't explain anything.
  - The model knows which answers each set of results still allows. For example, Weber alone leaves two answers open, and Weber plus one Rinne settles every patient here.
  1. Left conductive (e.g. wax or fluid).
  2. Right sensorineural.
  3. Right conductive.
  4. Left sensorineural.
- **Model:** pure TypeScript for patients, test results per placement, the answer check and the explanations, with unit tests.
- **Simplified:** real results depend on how severe the loss is (a mild conductive loss can still give a positive Rinne), and a full hearing test uses an audiogram. The Lab says so.

## Case: `u05-case-nerve`

- **Story:** an original patient. A 52-year-old has had trouble on the phone with their right ear for a year. There is a steady ringing on that side, and lately some unsteadiness. The left ear is fine.
- **Clues,** each unlocked by a question:
  1. Weber is louder in the left ear; Rinne is positive on both sides. (Unlock question: what that pattern means: sensorineural, on the right.)
  2. The hearing test shows the right ear losing many pitches, not just the high ones, and speech is understood worse than the tones would predict. (Unlock question: why age-related loss starts with high pitches, so this isn't it.)
  3. Otoacoustic emissions are present in the right ear. (Unlock question: emissions come from outer hair cells, so the cochlea is working.)
  4. A scan shows a small growth where the nerve leaves the inner ear for the brainstem. (Unlock question: the hearing and balance nerves run together, which explains the unsteadiness.)
- **Final call:** `tap2d` on an ear-to-brain figure (`ear-pathway`) with these regions: ear canal, middle ear, cochlea, auditory nerve, brainstem nuclei, auditory cortex. The right answer is the auditory nerve. Every other region gets its own explanation (e.g. cochlea: "the emissions show its outer hair cells work"; middle ear: "Rinne would be negative on the right"; cortex: "each ear reaches both sides, so one cortex can't take one ear's hearing away").
- **Solved text:** a slow, non-cancerous growth on the nerve's sheath, a vestibular schwannoma (often called an acoustic neuroma). Mark the clinical simplifications as `verify`.

## 3D brain additions

| Structure | Meshes | Notes |
|-----------|--------|-------|
| `inferior-colliculus` | FMA73435 (L), FMA73434 (R) | already inside the `brainstem` node: moved out of it into their own nodes; `partOf: brainstem` |
| `mgn` (medial geniculate nucleus) | FMA73310 (L), FMA73309 (R) | `partOf: thalamus`, `bounds: false` |

- **Nothing may move:** the overall model box and every existing node's on-screen position stay the same. The brainstem node's own box may shrink a little once the colliculi are split out, which is fine. The colliculi stay in the bounds (they were already counted, so the overall box is unchanged). The medial geniculate nodes are left out of the bounds. A test checks the existing nodes' boxes are unchanged and that picking a new part resolves to its parent (`brainstem`, `thalamus`) for earlier questions.
- The anatomy source has **no cochlea, no auditory nerve and no auditory cortex mesh**. The ear stays 2D. The existing `auditory-cortex` glossary term is reused.
- `docs/models/MODELS.md` is updated.

## Non-goals

- Balance and the vestibular system beyond the Case's mention (that is Unit 6).
- Sound localisation circuits in detail, music perception, audiograms as an interactive tool.
- Recorded speech or any audio files.

## Anti-goals

- **Confusing the Weber test with Weber's law.** Both are named after the same man, Ernst Heinrich Weber, but they are different ideas. The glossary already has `webers-law` (Unit 4). The test gets its own term, `weber-test`, and the Lab says in one line that it's the same Weber but a different idea. *(Corrected during the build: the first draft wrongly said they were different people.)*
- Loud or sudden sound. Nothing plays on its own; loudness is capped.
- Medical advice, including advice about hearing aids, noise or ringing.
- A Lab that can't be finished with sound off or unavailable.

## Approaches considered

- **Sound:** real synthesised sound vs silent pictures. **Sound was chosen** by the learner.
- **Sound source:** synthesised in the browser vs recorded files. **Synthesised** (my call): no files to license or load, and exact pitch control for the cochlea Lab.
- **Split:** one part vs two. **One part** (agreed): the module is about half the length of Unit 4's.
- **Lab B:** tuning-fork tests vs an audiogram builder. **Tuning forks** (my call): the course teaches Weber and Rinne by name, and they reduce to clear rules that can be checked.
- **Case final call:** a 2D ear-to-brain figure. The cochlea and nerve aren't in the 3D model.

## Left to the builder

- Card wording, the question mix, glossary entries: pinna, ear canal, eardrum (tympanic membrane), ossicles (malleus, incus, stapes), Eustachian tube, cochlea, basilar membrane, tonotopy, inner hair cell, outer hair cell, cochlear amplifier, otoacoustic emission, auditory nerve, inferior colliculus, medial geniculate nucleus, conductive hearing loss, sensorineural hearing loss, presbycusis, tinnitus, Weber test, Rinne test, cochlear implant, prosody, vestibular schwannoma, Shepard tone.
- Drawings: the ear (outer, middle, inner), the unrolled cochlea strip, the ear-to-brain pathway (`ear-pathway`, with the six regions), the fork placements on a head.
- The exact loudness cap, the wave's drawing, the mystery-tone tolerance, the sound switch's place (the header, next to the language switcher, is the likely spot).
