# Desktop path: unit list on the left, lessons in winding rows — design

*Written on 2026-11-30. The learner said the path works on a phone but is "a pain to use" on desktop, asked for the lesson numbers to run horizontally, and picked the unit-list layout (B) over stacked units (A).*

## Intent

On a wide screen, the path is one 520 px column of 55 lessons with empty space on both sides. Finding your place means long scrolling. The desktop path should show one unit at a time, with the lessons laid out left to right, so the learner sees a whole unit at once and switches units with one click.

## Goals

- **Wide screens only** (window at least 900 px wide). Below that, the path is exactly today's winding column.
- **Unit list on the left**, about 220 px wide, in a sticky column:
  - one entry per unit: its number, nickname, the unit colour as a marker, and progress as "done/total" (e.g. "7/19");
  - a finished unit shows a check (and the badge if earned); a unit with no lessons yet shows "Coming soon" and can still be selected;
  - the selected unit is highlighted and marked `aria-current`.
- **The selected unit on the right:**
  - the unit's banner as today;
  - its lessons in rows that wind: the first row runs left to right, the next right to left, and so on, with a thin line joining them, so the order still reads as one path;
  - node look, icons, numbers, lock and "current" states, and titles under the nodes are unchanged.
- **Which unit opens:** the unit chosen in the address (`#/?unit=u03`); otherwise the first unit with lessons that isn't finished; otherwise unit 1. Clicking a unit updates the address, so leaving a lesson brings the learner back to the same unit.
- All new text (e.g. the unit list's label for screen readers, "done/total") is in EN/FR/ZH.

## Non-goals

- Any change to the phone layout, the header, lessons, Labs or Cases.
- Unit-level locking: units stay open as today.

## Anti-goals

- A desktop layout that hides where the learner is: the unit with the current lesson must be obvious in the list.
- Two separate path components drifting apart: lesson states and node rendering stay shared between the phone and desktop layouts.

## Approaches

- **A. Stacked units, each in wrapped rows.** Shorter page, but still a long scroll across 10 units. Not chosen.
- **B. Unit list on the left, one unit on the right. Chosen by the learner.** Almost no scrolling; one click to switch units.

## Left to the builder

- How many nodes fit in a row (from the available width), spacing, and how the joining line is drawn.
- The exact breakpoint behaviour between 900 px and the 980 px content width (the path may widen the main area on desktop).
