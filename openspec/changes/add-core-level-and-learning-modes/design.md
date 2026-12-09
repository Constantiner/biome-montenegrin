# Design

## Context

See `proposal.md` for the motivation. The starting point is the state after `add-multi-biome-species-and-ranks`:

- every species has `rank` (one global scale, 141 of 270 species at 1 to 3) and `biomes` with an optional `primaryBiome`;
- `drawRound(species, chosenBiomes, learned, random, size)` in `src/quiz/draw.ts` already filters by biome, weights by rank squared, and has fixed constants for the review share (5) and the multi-biome cap (8);
- the round is a reducer (`src/quiz/reducer.ts`) whose questions carry `speciesId`, `biomes` and `primaryBiome`, and whose outcomes are `exact`, `almost` and `wrong`;
- learned species are stored under `biomi.progress.v1`; the theme has its own key; the chosen biomes live only in memory;
- the production build forbids inline styles, and the content check rejects any Cyrillic letter in pupil-facing text.

## Goals / Non-Goals

**Goals:**

- A pupil can reach a finite, visible goal (the core set) without meeting the 190 less important names.
- Every new mode reuses the existing catalogue, judging and progress, so "learned" means the same everywhere.
- Translations help with a name at the moment it is needed and never become the default reading.

**Non-Goals:**

- No locking: "Sve" is never hidden behind finishing "Osnovno".
- No spaced-repetition scheduling, timers, points or leaderboards.
- No translation of biome names, explanations or the interface.

## Decisions

### 1. The core set is a rank threshold, not a new field

Core means `rank >= 6` (`CORE_RANK = 6` in `src/content/types.ts`, with `isCore(species)`). Today that is 78 species, 6 to 14 per biome. The content check requires at least 5 per biome.

*Alternative considered:* a `core: true` flag per species. Rejected: two numbers to keep in step, and the rank review already expresses the same judgement.

*Alternative considered:* `rank >= 5` (103 species, at least 8 per biome). Rejected for now: 78 is a goal a pupil can finish in about a week of short rounds. The threshold is one constant if the teacher's list suggests otherwise.

### 2. Level and round length are settings, stored apart from progress

A new `src/quiz/settings.ts` reads and writes `biomi.settings.v1`: `{ version: 1, level: 'core' | 'all', roundSize: 10 | 20 }`. Missing or unreadable data gives `core` and `20`. Resetting progress does not reset settings. The chosen biomes stay in memory as today.

The start screen shows both as radio groups ("Nivo": "Osnovno" and "Sve"; "Broj pitanja": 10 and 20) inside the existing form.

### 3. The draw takes the level and scales its shares

`drawRound` gets the pool already filtered by level (the caller passes `species.filter(isCore)` at "Osnovno"), so the function itself needs no level parameter. The two constants become functions of the round size:

- review slots: `min(floor(size / 4), floor(learned / 4))`, which is 5 of 20 and 2 of 10;
- multi-biome cap: `floor(size * 0.4)`, which is 8 of 20 and 4 of 10.

A pool smaller than the size already gives a shorter round. At "Osnovno" a single biome gives 6 to 14 questions; the progress and the results read out of the real length.

### 4. Reverse questions are a second kind of question in the same reducer

`Question` becomes a union:

```ts
type Question =
  | { kind: 'biome'; speciesId; biomes; primaryBiome }
  | { kind: 'species'; speciesId; biome: BiomeId; options: string[] }  // four species ids, shuffled
```

- After the round is drawn, up to `floor(size / 5)` of its species are turned into reverse questions, chosen at random among those that have a primary or only biome.
- The three other options are drawn, weighted by rank squared like the round itself, from the level's species that do not list the named biome and are not already an option. Well-known wrong options make the question about biomes, not about recognising an obscure animal.
- A new action `pick` (species id) answers it; `choose`, `toggle` and `check` are ignored for this kind, and `pick` for the other. The outcome is `exact` or `wrong`, so learned progress, repeats, the streak and the score need no new cases.
- A reverse question that was answered wrong returns at the end with the same four options in a new order.
- The option species are not "asked": only the subject species is recorded in the first answers and can become learned.

`QuizScreen` renders a `SpeciesPicker` (four photo cards in a 2 by 2 grid, one column below 420 pixels) in place of the `BiomePicker`. After the answer each card shows the biomes of its species with their swatches, reusing the results list markup. Keys 1 to 4 pick; Enter moves on as today.

*Alternative considered:* a separate "reverse" round type chosen on the start screen. Rejected: more choices before the first question, and mixing forms inside a round is what keeps it varied.

### 5. "Upoznaj životinje" is a screen over the same data, with its position in the address

Route `#/upoznaj/<n>` for the biomes chosen on the start screen, and `#/atlas/<biome>/upoznaj/<n>` from a biome page, where `n` is the position starting at 1. Keeping the position in the address makes the browser's back button and a reload behave. The list is built by a pure function: for each biome in the fixed order, its species at the chosen level sorted by rank from the top, each species once (a multi-biome species appears under the first chosen biome that lists it).

The card reuses the species page parts: `Photo`, names, the list of biomes with the "glavni biom" tag, the explanation, `MontenegroMark` and `Credit`. "Nazad" and "Dalje" buttons and the left and right arrow keys move; the heading takes focus on each move so a screen reader reads the new name. The last card offers "Počni kviz" (for the start-screen entry) or "Nazad na biom".

### 6. Translations are content; the reveal is a small component with no memory

Each species entry gains:

```json
"names": { "ru": "Волк", "en": "Wolf" }
```

- `checkEntry` in `src/content/validate.ts` requires both, requires at least one Cyrillic letter and no Latin letter in `ru`, and no Cyrillic letter in `en`. The existing "no Cyrillic" rule keeps applying to every other text; `names.ru` is simply not passed to it.
- Names are written in sentence case, like the Montenegrin `name` field ("Vuk"): Russian "Волк", English "Wolf", "Eurasian otter". Wikipedia article titles already have this form.
- Sources: the Russian and English Wikipedia article titles for the scientific name, checked by a script that prints them for review (`scripts/content-names.ts`, run as `npm run content:names`); a person reads the list before it is committed.

`RevealNames` is a button "Prikaži prevod" that, once pressed, is replaced by the two names: `<span lang="ru">` and `<span lang="en">`, with no labels. It keeps its state in `useState` and is rendered with `key={species.id}` (in a question: the question's key), so every new species or question starts hidden without any effect or storage. In a reverse question one button above the grid reveals the names on all four cards.

*Alternative considered:* a setting "always show translations". Rejected by the product owner: the pupil has to ask each time, so the Montenegrin name is read first.

### 7. Core progress and badges are derived, not stored

`src/quiz/learning.ts` gains pure helpers over the catalogue and the learned set: the core total, and per biome the counts for a level. The start screen shows "Osnovno: 34 od 78" above "Naučeno: 40 od 270 životinja", per-biome counts for the chosen level, and a badge (a star icon with the visually hidden text "osnovne životinje naučene") beside a biome whose core species are all learned. Nothing new is written to storage.

### 8. Wording

`results.missedTitle` becomes "Za ponavljanje"; `results.good` and `results.keepGoing` are reworded to point at that list without the word "promašio". The texts stay in `src/texts.ts` and go through the content check.

### 9. Language rule

`AGENTS.md` lists `names.ru` and `names.en` as the one place where Russian and English are pupil-facing content, and states that nothing else is translated.

## Risks / Trade-offs

- **Wrong or odd translations** (a literal name nobody uses) → names come from the Wikipedia article titles for the scientific name, the review list is read by a Russian speaker, and corrections are one-line content edits.
- **A reverse question could have two right answers** if an option lived in the named biome → options are filtered by every listed biome, not only the primary one, and a unit test draws many rounds and checks it.
- **"Osnovno" rounds in a small biome are short** (6 questions) → the progress shows the real length, and this is what a pupil narrowing to one biome wants.
- **A pupil never leaves "Osnovno"** → when the core set of the chosen biomes is learned, the start screen says so and suggests "Sve".
- **More controls on the start screen** → two compact radio groups with remembered values; the main button stays "Počni kviz".
- **Four photos load at once in a reverse question** → the photos are local files of the same size as today's; no network.

## Migration Plan

1. Archive `add-multi-biome-species-and-ranks` first, so that the requirements modified here exist in the main specs.
2. Content first (names), then settings and draw, then the screens. Each step keeps `npm run check` green.
3. Stored progress is untouched. Rollback is reverting the change; the extra settings key is then ignored.

## Open Questions

- The core threshold (rank 6) and the share of reverse questions (one in five) are first guesses; both are single constants to tune after the pupil has used the app for a week.
