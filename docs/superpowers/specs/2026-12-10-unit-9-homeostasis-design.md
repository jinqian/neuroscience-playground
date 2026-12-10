# Unit 9: Homeostasis — design

*Written on 2026-12-10. The learner asked for Unit 9 and chose one Lab (the thermostat) and one Case (a pituitary tumour), so the unit is built in a single part. The learner approved the outline sketched in the conversation on 2026-12-10; this document writes it out.*

## Intent

Unit 9 follows the course's Homeostasis module (12 videos in three sections: Anatomy and Hormones; Thermoregulation; Breathing, Urination, and Sleep). By the end the learner should be able to:
- say what homeostasis is: keeping a value near a set point by sensing it and correcting the difference;
- place the hypothalamus (under the thalamus, around the third ventricle, above the pituitary) and name its three kinds of output: the autonomic nervous system, hormones through the pituitary, and drives such as hunger and thirst;
- tell the two halves of the pituitary apart: the back releases hormones made by hypothalamic cells (oxytocin, vasopressin); the front makes its own hormones when the hypothalamus signals through a small set of blood vessels; too much growth hormone causes gigantism in a child and acromegaly in an adult;
- describe mood changes after childbirth (baby blues, postnatal depression, postnatal psychosis) as facts, linked to the sudden fall of pregnancy hormones;
- explain temperature control: the target in the hypothalamus, and the ways the body loses and keeps or makes heat; tell heatstroke (the target is fine, the body is overwhelmed) from fever (the target itself is raised), and say what a hot flash is;
- say how breathing is set by the brainstem and driven mainly by carbon dioxide, and how far it can be overridden at will;
- describe how the bladder fills and empties, with a brainstem centre coordinating and the cortex choosing when, and what goes wrong (including after a spinal cord injury);
- describe a night's sleep (stages, cycles of about 90 minutes, dream sleep with slack muscles) and how the brain makes it (the body clock above the optic chiasm, melatonin, sleep pressure and caffeine).

## Goals

- **10 Bites, 1 Lab and 1 Case** in `u09`, in this order. `sources:` are the course video titles.

  | Lesson | Topic | Sources |
  |--------|-------|---------|
  | `u09-b01` | inner balance: many values (temperature, water, salt, blood sugar, breathing gases) are kept near a set point; a loop senses the value, compares it with the target and corrects the difference (negative feedback); the hypothalamus is the main control centre; it acts through the two autonomic branches from Unit 2, through hormones, and through behaviour (putting on a jumper, drinking) | Intro |
  | `u09-b02` | the hypothalamus: small (about the size of an almond, `verify`), below the thalamus on each side of the third ventricle, just above the optic chiasm and the pituitary; groups of cells (nuclei) for different jobs; three outputs (autonomic, hormones, drives such as hunger, thirst and body temperature); `tap3d` on `hypothalamus` | Hypothalamic Anatomy |
  | `u09-b03` | the pituitary: the back part (posterior) is an outgrowth of the brain: hypothalamic cells send their axons there and release oxytocin (birth, milk let-down, bonding) and vasopressin (holds water in the kidney) into the blood; the front part (anterior) is a gland that makes its own hormones (growth hormone, and hormones that drive the thyroid, the adrenal glands and the sex glands, plus prolactin) when releasing hormones arrive from the hypothalamus through a small set of portal vessels; too much growth hormone, usually from a benign tumour: gigantism before the bones stop growing, acromegaly after (hands, feet, jaw); `tap3d` on `pituitary` | Pituitary Gland & Gigantism |
  | `u09-b04` | after childbirth: pregnancy hormones fall sharply within days; baby blues are common and pass within about two weeks; postnatal depression is longer and deeper, and can affect either parent (`verify`); postnatal psychosis is rare and an emergency; all are treatable and are not anyone's fault (stated as facts, no advice) | Post-Partum Mood Disorders |
  | `u09-b05` | temperature control: core temperature is kept near 37 °C; a target in the hypothalamus (the preoptic area, `verify`) compares it with signals from the skin and the core; to lose heat: widen skin vessels, sweat; to keep heat: narrow skin vessels, goosebumps; to make heat: shiver (and brown fat, mostly in babies, `verify`); behaviour helps (shade, clothes) | Thermoregulation |
  | `u09-lab-thermostat` | the Lab: the thermostat | Thermoregulation; Hyperthermia; Fever and Hot Flashes |
  | `u09-b06` | overheating, fever and hot flashes: heat exhaustion and heatstroke: the target is still 37 °C, but heat comes in faster than sweating can remove it (hot, humid, hard effort); above about 40 °C the brain starts to fail (`verify`); fever: substances made during an infection raise the target, so a person feels cold and shivers while the temperature climbs, and sweats when it falls; fever medicines lower the target (named as a fact); hot flashes around menopause: the band of comfortable temperature narrows, so a small rise sets off flushing and sweating (`verify`) | Hyperthermia; Fever and Hot Flashes |
  | `u09-b07` | breathing: groups of cells in the brainstem (medulla and pons) set the rhythm without our attention; sensors near the brainstem respond mostly to carbon dioxide (through the blood's acidity), and sensors in the neck arteries to low oxygen; you can hold your breath, but rising carbon dioxide wins; breathing fast blows off carbon dioxide (dizziness, tingling); sleep and brainstem damage can disturb breathing (`verify`) | Breathing |
  | `u09-b08` | urination and its problems: the bladder wall (a muscle) relaxes as it fills; stretch sensors report fullness; a centre in the pons coordinates emptying (the bladder squeezes while the sphincter relaxes); the cortex decides when; in babies it is a reflex; problems: an overactive bladder, leaking under strain, an enlarged prostate blocking flow (named as facts, `verify`), and after a spinal cord injury: the bladder squeezes on reflex but fights the sphincter, or does not empty at all, depending on the level (links to Unit 2's spinal injury Bite) | Urination; Problems with the Urination System |
  | `u09-b09` | what sleep looks like: non-dream sleep (three stages, getting deeper, the deepest with slow brain waves) and dream (REM) sleep, when the eyes dart, the brain is active and the body's muscles go slack; a cycle of about 90 minutes repeats 4–6 times a night, with more deep sleep early and more dream sleep towards morning; sleepwalking (from deep sleep) and acting out dreams (when dream-sleep slackness fails) named as facts (`verify`) | Sleep Phenomenology |
  | `u09-b10` | how the brain makes sleep: a body clock in the hypothalamus (the suprachiasmatic nucleus, sitting just above the optic chiasm and set by light from special retina cells) runs on a roughly 24-hour cycle and signals the pineal gland to release melatonin in the dark; sleep pressure builds the longer you are awake (adenosine) and caffeine blocks it; brainstem and hypothalamic cells flip between waking and sleep; orexin cells keep waking steady, and losing them causes narcolepsy (named as a fact); jet lag: the clock and the local day disagree | Sleep Mechanisms |
  | `u09-case-growing` | Case: "Growing again", last lesson of the unit | Pituitary Gland & Gigantism; Hypothalamic Anatomy |

- Every new text is in EN/FR/ZH (Simplified). Every new glossary term has `unit: u09` and Wikipedia links per language where an article exists. Uncertain claims are marked `verify: true`. No developer or code metaphors. The course platform, course title and university are never named. No medical advice: treatments and help are named as facts, never as instructions.
- `content/units/u09.yaml` lists the 12 lessons. One Case at the end, so the existing unlock and badge rules apply unchanged.

## 3D brain

- No new mesh nodes. The hypothalamus (Unit 2) and the pituitary (Unit 4) are already in the model. `content/structures.yaml` adds `u09` to the `units` of `hypothalamus` and `pituitary` (and `optic-chiasm`, `thalamus` if they are offered as Case candidates and the explorer's unit filter should show them), so "Unit 9 only" in the Explorer shows them.
- The builder checks headlessly, **before** the drawings and the Case are built, that `hypothalamus`, `pituitary`, `optic-chiasm` and `thalamus` can be tapped in the 3D picker (the first two are small and deep). *My call:* each Bite question falls back on its own: if a structure cannot be tapped reliably, that Bite's question becomes a `tap2d` on the new `hypothalamus-pituitary` drawing. The Case's final call moves to `tap2d` only if the pituitary itself fails; a failing distractor is simply dropped from the 3D candidates. The `hypothalamus-pituitary` drawing includes a thalamus region above the hypothalamus, so a 2D Case keeps all four candidates. The shared 3D picker is not changed (the fallback Unit 8 used for the globus pallidus).

## Lab: The thermostat (`sim: thermostat`)

- **The view:** a simple figure in a room, with a large core thermometer beside it showing the current temperature and, as a marker on the same scale, the hypothalamus's target. On the figure: skin colour for skin blood flow (pale when vessels narrow, flushed when they widen), sweat drops, a shiver wobble (still in Calm view), and a small "feels: cold / comfortable / hot" label. A short temperature trace over time under the figure.
- **Controls:** room temperature (from cold to very hot); effort (resting / hard work); the target (37 °C normally; can be raised for a fever); a "hot flash" button that briefly lowers the target. "Run" plays a stretch of time (about 30–60 s of simulated minutes compressed to a few seconds; exact timing the builder's).
- **The rules (the model):**
  - heat gained = from the body's work (more with hard effort) + from shivering;
  - heat lost = to the room through the skin (more when the room is colder than the skin, and more when skin vessels are wide; heat flows **in** when the room is hotter than the skin) + by sweating, up to a maximum;
  - the hypothalamus compares core temperature with the target: below the target it narrows skin vessels and then shivers, harder the further below; above it widens skin vessels and sweats, harder the further above;
  - "feels" follows the difference from the target, not the temperature itself: below the target feels cold even at 38 °C;
  - with a hot room and hard work, heat coming in exceeds what full sweating can remove, so the core climbs past the target and past about 40 °C (heatstroke);
  - the hypothalamus tolerates a narrow comfortable band around the target before it reacts; a hot flash narrows that band sharply for a short time, so the core's ordinary small rise above 37 °C sets off flushing and sweating, then the band returns (*my call, after the builder check: this matches b06's explanation, the narrowing band, rather than a lowered target*);
  - the hot flash button is for free exploration and is not one of the three steps.
  - Exact constants are the builder's, chosen so that each task's outcome is clear.
- **Goal: three steps:**
  1. With the target at 37 °C, run in a cold room and then in a hot room: the core stays within about half a degree of 37 °C both times (shivering and narrow vessels in the cold, sweating and wide vessels in the heat).
  2. Raise the target to 39 °C (a fever) and run in a mild room: the body shivers and feels cold while the core climbs. Then answer: "Why does the body shiver at 38 °C?" (because the target is 39 °C, so 38 °C is too cold).
  3. Set the target back to 37 °C, choose a very hot room and hard work, and run: sweating is at its maximum but the core climbs past 40 °C. Then answer: "What is different from the fever?" (the target is still 37 °C; the body is overwhelmed).
  Each step gives a hint when the settings don't fit it (the Unit 8 switchboard pattern).
- **Calm view:** a run is shown as its end state, with a still trace, and no shiver motion.
- **Model:** pure TypeScript in fixed time steps (core temperature over time, responses, "feels", and the step checks), with unit tests pinning: normal target in a cold and a hot room stays within the band; responses go the right way (cold → shiver and narrow vessels; hot → sweat and wide vessels); a raised target makes the body shiver and feel cold while the core is below the target and above 37 °C; hot room + hard work exceeds 40 °C with sweating at its maximum; a hot flash (a narrowed band) brings sweating and flushing at 37 °C and then stops, without changing the target.
- **Simplified:** real temperature control uses many sensors and several targets, and humidity and clothing matter a lot. The Lab text says so.

## Case: `u09-case-growing` — "Growing again"

- **Story:** an original patient. Marc, 46 (he/him), says his wedding ring no longer fits and his shoes have gone up a size in the past few years. His dentist mentioned that gaps have opened between his teeth. He sweats a lot, snores, and has had headaches. Looking at an old photo, his family sees his face has changed: a bigger jaw and nose. (No door frames: Unit 4's Case "The door frames", with Nadia, already told the vision story.)
- **Clues,** each unlocked by a question:
  1. **His hands, feet and jaw have grown, though he stopped growing taller decades ago.** Unlock: which hormone makes bones and tissues grow (growth hormone).
  2. **He is too old to grow taller.** Unlock: why acromegaly and not gigantism (in an adult the long bones have stopped lengthening, so only hands, feet, face and soft tissues grow).
  3. **His blood shows high growth hormone that does not fall after a sugar drink** (`verify`). Unlock: where growth hormone is made, and what normally controls it (the front of the pituitary, signalled by the hypothalamus).
  4. **His eye test shows the outer edges of vision starting to narrow on both sides.** Unlock: recall Nadia in Unit 4: what does a growth below the optic chiasm press on first (the crossing fibres).
  5. **A scan shows a benign growth in the pituitary gland** (`verify`).
- **Final call:** `tap3d`, candidates `pituitary`, `hypothalamus`, `optic-chiasm`, `thalamus`; answer `pituitary`. Each candidate gets its own explanation (the hypothalamus signals the pituitary but the growth is in the gland; the chiasm is pressed on, not the source; the thalamus is a relay and has nothing to do with growth hormone).
- **Solved text:** acromegaly from a benign pituitary growth making too much growth hormone; in a child it would cause gigantism; treatments named as facts (surgery, often through the nose, medicines, radiation; `verify`).

## Drawings

- `homeostasis-loop`: a set point, a sensor, a comparison and a correction, with temperature as the example;
- `hypothalamus-pituitary`: the hypothalamus above the pituitary stalk; axons running into the back lobe; the portal vessels carrying releasing hormones to the front lobe; the optic chiasm in front and the thalamus above; tappable regions `hypothalamus`, `pituitary`, `optic-chiasm`, `thalamus` (used if the 3D fallback is needed);
- `heat-balance`: the ways the body gains and loses heat (skin vessels, sweat, shiver, brown fat);
- `fever-vs-heatstroke`: two temperature traces against the target: the target jumping up (fever) and the target flat while the body climbs (heatstroke);
- `breathing-control`: the brainstem rhythm, the carbon dioxide sensors near the brainstem and the oxygen sensors in the neck, the diaphragm;
- `bladder-control`: the cortex, the pons centre, the spinal cord, the bladder muscle and the sphincter;
- `sleep-night`: a night's sleep stages over about 8 hours (the hypnogram), with deep sleep early and dream sleep later;
- `sleep-clock`: sleep pressure rising through the day and the body clock's 24-hour wave, with light reaching the clock above the chiasm.

## Non-goals

- Hormone detail beyond what is named above: no feedback loops of each axis, no cortisol or thyroid biochemistry.
- Kidney physiology beyond "vasopressin holds water".
- Breathing mechanics (lung volumes, gas laws) and the names of individual respiratory cell groups beyond "medulla and pons" (one named group at most, `verify`).
- Sleep disorders beyond the few named as facts (sleepwalking, acting out dreams, narcolepsy, jet lag).
- Hunger, thirst and body weight beyond a mention in b01/b02.

## Anti-goals

- Getting fever backwards: in a fever the target rises, so the person shivers and feels cold while the temperature climbs. Text, Lab and drawings agree, and the model tests pin it.
- Treating heatstroke as a fever: in heatstroke the target is normal and the body cannot keep up.
- Anything that reads as advice about pregnancy, mood, temperature, urination or sleep. b04 is factual and kind; it does not diagnose or reassure beyond plain facts.
- Repeating Unit 4's chiasm Case: this Case is about hormones, with vision as one recalled clue.

## Approaches considered

- **Labs:** offered the thermostat, a night of sleep, breathing control and a bladder switch; the learner chose the thermostat only. Sleep, breathing and the bladder are taught in Bites with drawings.
- **Cases:** offered a pituitary tumour, fever or heatstroke, narcolepsy and a bladder after injury; the learner chose the pituitary tumour.
- **Parts:** one part (chosen): one Lab and one Case fit, unlike Unit 8's four Labs and three Cases.
- **3D:** no new structures (my call): the two structures the unit needs are already in the model; the suprachiasmatic nucleus and brainstem breathing centres have no separate mesh and are drawn instead.

## Left to the builder

- Card wording, the question mix (each Bite 4–5 questions, as in earlier units), and glossary entries, roughly: homeostasis, negative feedback, oxytocin, vasopressin, growth hormone, gigantism, acromegaly, hypophyseal portal system, postpartum depression, maternity blues, postpartum psychosis, thermoregulation, fever, hyperthermia (heat stroke), hot flash, shivering, perspiration, preoptic area, respiratory centre, central chemoreceptor, urinary bladder, pontine micturition centre, urinary incontinence, rapid eye movement sleep, non-rapid eye movement sleep, circadian rhythm, suprachiasmatic nucleus, melatonin, adenosine, caffeine, narcolepsy, jet lag. Reuse ids that exist (`hypothalamus`, `pituitary-gland`, `pituitary-adenoma`, `optic-chiasm`, `brainstem`, `autonomic-nervous-system`, `sympathetic-nervous-system`, `parasympathetic-nervous-system`, `spinal-cord`, `visual-field`, `bitemporal-hemianopia`, …). Leave out terms with no Wikipedia article.
- The Lab's layout, constants and timings.
- Drawing layouts.
