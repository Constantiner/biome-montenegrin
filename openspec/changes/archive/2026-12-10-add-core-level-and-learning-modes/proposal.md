# Proposal

## Why

The quiz prepares 9th-grade pupils for a real school test, and many of them are not native speakers of Montenegrin. With 270 species, a pupil meets many names a teacher will never ask about, has no finite goal to reach, and is tested on animals before ever having seen their names. The app should teach the important animals first, in short and friendly sessions, and help with the names without turning into a dictionary.

## What Changes

- **Two levels, "Osnovno" and "Sve".** "Osnovno" asks only the core species, those of rank 6 or higher (78 today). "Sve" asks all species. The level is chosen on the start screen, is remembered, and starts as "Osnovno". Progress on the core set is shown as its own goal, for example "Osnovno: 34 od 78".
- **"Upoznaj" (meet the animals).** A browse mode with no questions and no score: one species at a time with photo, name, biomes and explanation, best-known first. It can be opened for the biomes chosen on the start screen and from a biome's atlas page.
- **Round length of 10 or 20 questions**, chosen on the start screen and remembered. The review share and the cap on multi-biome questions scale with the length.
- **Reverse question.** Some questions of a round ask "Koja od ovih životinja živi u biomu: Tundra?" with four photos to choose from. After the answer each photo shows the biomes of its animal.
- **Names in Russian and English on request.** Every species gets its Russian and English name. A button reveals both for the species on screen; they are hidden again on every new question or page. Only species names are translated, only into these two languages, and they are shown without language labels.
- **Kinder wording and small rewards.** The results list is titled "Za ponavljanje" instead of "Promašene životinje", the result messages no longer speak of missed animals, and a biome gets a badge once all its core species are learned.
- The language rule of the project gains one exception: the Russian and English species names.

Not part of this change: translating anything other than species names, other languages, sound, accounts or sharing results, and changes to ranks or to the weighting of the draw.

This change builds on `add-multi-biome-species-and-ranks` (ranks, multi-biome questions, per-biome counts). That change must be archived first, because several requirements modified here get their current text from it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `biome-quiz`: levels, round length, reverse questions, the translation button in a question, wording of the results, core progress and biome badges.
- `biome-catalog`: every species has a Russian and an English name; the core set is defined by rank.
- `biome-atlas`: the "Upoznaj" browse mode; the translation button on a species page.
- `app-experience`: the language requirement allows Russian and English species names shown on request.

## Impact

- **Content:** `names.ru` and `names.en` on all 270 entries in `content/species/*.json` and `content/multi-biome-species.json`; `docs/content.md`; the content check (the Cyrillic rule gets one exception, and the two names are validated).
- **Code:** `src/quiz/draw.ts` and `reducer.ts` (level, length, reverse questions), a new settings store next to the progress store, `StartScreen`, `QuizScreen`, `ResultsScreen`, `SpeciesScreen`, `BiomeScreen`, a new "Upoznaj" screen and route, a reveal-translation component, `src/texts.ts`, `src/styles.css`.
- **Docs and rules:** `AGENTS.md` (language rule), `README.md` (manual checks), `docs/design-notes.md`.
- **Stored data:** learned progress keeps its format. The level and round length are stored under a new key; without it the app uses "Osnovno" and 20.
- No new dependencies, and still no network requests.
