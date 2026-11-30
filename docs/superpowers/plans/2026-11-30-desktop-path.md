# Desktop Path Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On windows at least 900 px wide, the path shows a sticky unit list on the left and the selected unit's lessons in winding rows on the right; phones keep today's column.

**Architecture:** Pure helpers in `src/ui/pathLayout.ts` (default unit, progress, winding grid cells). `PathScreen` picks the phone column or the new desktop layout through a `useWideScreen()` hook built on `matchMedia`. Node and banner rendering are pulled into shared components so both layouts use the same code.

**Tech Stack:** React 19, react-router-dom (`useSearchParams`), Vitest and Testing Library, plain CSS in `src/ui/theme.css`.

**Spec:** `docs/superpowers/specs/2026-11-30-desktop-path-design.md`

## Global Constraints

- Breakpoint: `(min-width: 900px)`. Below it, the rendered path is identical to today's.
- Every new UI string has en, fr and zh entries in `src/i18n/ui.{en,fr,zh}.ts`.
- No developer metaphors in visible text. Never name the course platform, course title or university.
- Commits use the repo-local git config (personal email) and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Work on branch `desktop-path`.

## Review Focus

1. `?unit=` naming a unit that doesn't exist → fall back to the default unit, no crash.
2. Selecting a unit with no lessons → banner plus "Coming soon", list still usable.
3. Resizing across 900 px → the layout switches live without losing the selected unit.
4. Unit count not a multiple of the column count (e.g. 19 lessons in 5 columns) → the last row winds correctly and has no dangling joining line.
5. Keyboard and screen reader: unit entries are buttons with `aria-current` on the selected one; lesson links keep today's labels.

---

### Task 1: Layout helpers

**Files:**
- Create: `src/ui/pathLayout.ts`
- Test: `src/ui/pathLayout.test.ts`

**Interfaces:**
- Produces:
  - `unitProgress(unit: Unit, completed: Set<string>): { done: number; total: number }`
  - `defaultUnitId(units: Unit[], completed: Set<string>, requested?: string | null): string`. Returns `requested` if it is a real unit id; else the first unit with lessons and `done < total`; else `units[0].id`.
  - `type Link = 'right' | 'left' | 'down' | null`
  - `windingCells(count: number, cols: number): { row: number; col: number; link: Link }[]`. Rows and columns are 1-based (CSS grid). Even rows (2, 4, …) run right to left. `link` is the direction to the next node: along the row, `'down'` at the end of a row, and `null` on the last node.

- [ ] **Step 1: Write the failing tests**

```ts
test('windingCells winds every other row and links to the next node', () => {
  expect(windingCells(7, 3)).toEqual([
    { row: 1, col: 1, link: 'right' }, { row: 1, col: 2, link: 'right' }, { row: 1, col: 3, link: 'down' },
    { row: 2, col: 3, link: 'left' }, { row: 2, col: 2, link: 'left' }, { row: 2, col: 1, link: 'down' },
    { row: 3, col: 1, link: null },
  ])
  expect(windingCells(0, 4)).toEqual([])
  expect(windingCells(3, 3).at(-1)).toEqual({ row: 1, col: 3, link: null })
})
test('defaultUnitId honours a real requested unit, else the first unfinished unit with lessons', () => {
  // units: u01 [a], u02 [b, c], u03 []
  expect(defaultUnitId(units, new Set(), 'u02')).toBe('u02')
  expect(defaultUnitId(units, new Set(), 'nope')).toBe('u01')
  expect(defaultUnitId(units, new Set(['a']), null)).toBe('u02')
  expect(defaultUnitId(units, new Set(['a', 'b', 'c']), null)).toBe('u01')
})
test('unitProgress counts completed lessons of the unit only', () => {
  expect(unitProgress(u02, new Set(['a', 'b']))).toEqual({ done: 1, total: 2 })
})
```

- [ ] **Step 2: Run** `npx vitest run src/ui/pathLayout.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** the three functions in `src/ui/pathLayout.ts`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(path): layout helpers for the desktop path`.

### Task 2: Desktop path layout

**Files:**
- Modify: `src/ui/PathScreen.tsx`
- Create: `src/ui/PathDesktop.tsx`, `src/ui/useWideScreen.ts`
- Modify: `src/i18n/ui.en.ts`, `ui.fr.ts`, `ui.zh.ts`
- Test: `src/ui/shell.test.tsx` (add cases)

**Interfaces:**
- Consumes: Task 1's helpers.
- Produces:
  - `useWideScreen(): boolean` uses `window.matchMedia('(min-width: 900px)')` and listens for `change`. Returns `false` when `matchMedia` is missing.
  - In `PathScreen.tsx`, export shared `UnitBanner({ unit })` and `LessonNode({ lesson, state, number, style?, link? })`, both moved out of today's JSX unchanged. `link` sets `data-link` on `.node-wrap`.
  - `PathDesktop` renders:
    - `<nav class="path-units" aria-label={t('unitsNav')}>`, with one `<button class="path-units__item" aria-current={selected ? 'true' : undefined}>` per unit. Each button shows the number, the nickname and `t('unitProgress', {done, total})`, or `t('comingSoon')` when the unit has no lessons, plus a check when `done === total > 0`.
    - `<section class="path-unit">` with `UnitBanner` and a `.unit__grid` whose nodes are placed with `gridRow`/`gridColumn` from `windingCells`.
    - The column count is `max(3, floor(gridWidth / 132))`, measured with `ResizeObserver` and defaulting to 5 when the observer is unavailable (jsdom).
    - The selected unit comes from the `unit` search param through `defaultUnitId`; a click calls `setSearchParams({ unit: id })`.
- New strings:
  - `unitsNav`: en "Units", fr "Unités", zh "单元".
  - `unitProgress`: en/fr/zh "{done}/{total}".

- [ ] **Step 1: Write failing tests** in `shell.test.tsx`. Use a helper that stubs `window.matchMedia` to return `matches: true` (restore it after each test), and render with `MemoryRouter initialEntries`:
  - `desktop path lists units and shows only the selected unit`: the `navigation` named "Units" has a button per fixture unit. Unit 1 has `aria-current="true"`. The "Meet the neuron" link is shown with `data-state="current"`. "Coming soon" is not inside the `.path-unit` section (the unit list itself may show it; the fixture has units u01 with two lessons and u03 with none).
  - `clicking a unit shows it`: click unit 3's button. "Coming soon" appears inside `.path-unit`, "Meet the neuron" is gone, and unit 3's button becomes `aria-current`.
  - `?unit= picks the unit and an unknown one falls back`: `/?unit=u03` shows "Coming soon" in the main area. `/?unit=zzz` selects unit 1.
  - `narrow screens keep the column`: with `matches: false`, there is no "Units" navigation and the existing assertions hold.
- [ ] **Step 2: Run** `npx vitest run src/ui/shell.test.tsx`. Expected: the new tests FAIL; the old ones pass.
- [ ] **Step 3: Implement** the hook, the shared components, `PathDesktop` and the strings. `PathScreen` returns `<PathDesktop />` when wide, else today's column.
- [ ] **Step 4: Run** `npx vitest run`, `npm run typecheck`, `npm run lint`. Expected: all green, including `i18n.test.tsx` key parity.
- [ ] **Step 5: Commit** `feat(path): unit list and winding rows on wide screens`.

### Task 3: Styling and visual check

**Files:**
- Modify: `src/ui/theme.css`

- [ ] **Step 1: CSS**:
  - `.path--desktop` is a grid `220px 1fr`, gap 32px. While the desktop path is shown, `.main` max-width becomes 1180px: set it from `PathDesktop` with a class on a wrapper, using `.main:has(.path--desktop)`.
  - `.path-units` is sticky at `top: 84px`, a column of rounded entries with a left marker in `--unit-color`. The selected entry has a tinted background.
  - `.unit__grid` is `display: grid; grid-auto-rows: 132px; grid-template-columns: repeat(var(--cols), 132px); justify-content: center`.
  - `.node-wrap[data-link]::after` draws a 4px line in `--line-strong` behind the node. `right` and `left` reach to the neighbouring cell's centre; `down` reaches to the next row.
- [ ] **Step 2: Screenshots** at 1400×812, 1000×800 and 390×844 (phone). Check:
  - Unit 3 (19 lessons) winds correctly and its joining lines meet;
  - the current node's halo isn't clipped;
  - long titles wrap within the cell;
  - the phone view is unchanged.
- [ ] **Step 3: Run** `npx vitest run && npm run build`. Expected: green.
- [ ] **Step 4: Commit** `style(path): desktop unit list and winding rows`.
