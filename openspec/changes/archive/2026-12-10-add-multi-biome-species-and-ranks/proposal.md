# Proposal

## Why

The catalog deliberately leaves out every animal that lives in more than one biome, so the animals a pupil knows best and a teacher asks about most (wolf, brown bear, red fox, wild boar) are missing. The quiz also treats all 240 species as equally important, so a pupil meets an obscure beetle as often as the polar bear. The app should teach what matters first and stay fun while doing it.

## What Changes

- **BREAKING (content rule):** the rule "one correct biome per species, generalists are left out" is replaced. A species lists one or more biomes; a multi-biome species also names its primary biome when one exists.
- Add about 30 to 40 common multi-biome species (wolf, brown bear, red fox, wild boar, lynx, golden eagle, salmon and others). No existing species is removed.
- Review the 240 existing species and reclassify as multi-biome those that regularly live in another biome too (for example the reindeer in tundra and taiga, the orca in seas and polar regions). A species that reaches another biome only rarely keeps its single biome.
- **BREAKING (content rule):** "20 species per biome" now counts every species that lists the biome, with at least 15 of them single-biome, so a reclassified species does not have to be replaced.
- Give every species a rank from 1 to 10 (10 = most likely to be asked in class). The rank is not shown to the pupil; it weights the draw so that higher-ranked species come up more often. Ranks are set by editorial judgement against the 9th-grade programme and can be corrected later.
- The quiz mixes two kinds of question:
  - single-biome species: unchanged (tap a biome, answer is immediate);
  - multi-biome species: checkboxes on every biome, a hint saying how many biomes to find, and a "Provjeri" button.
- Multi-biome feedback uses the same green and red markers per biome, points out the primary biome ("glavni biom"), and has three outcomes: "Tačno" (exact set), "Skoro!" (primary ticked, nothing wrong ticked, but incomplete) and "Netačno".
- Scoring: only an exact answer earns the point. "Skoro!" and "Netačno" answers come back once at the end of the round.
- Learned: a multi-biome species counts as learned when its primary biome is ticked and no wrong biome is ticked. With no primary biome, all of its biomes must be ticked and none wrong.
- The round draw changes: rank-weighted, a share of each round reserved for reviewing learned species, and a cap on multi-biome questions per round so both kinds are mixed.
- The biome filter on the start screen includes a multi-biome species when any of its biomes is selected.
- Small additions for fun: a streak note for consecutive exact answers in a round, and per-biome learned counts on the start screen.
- Atlas: a multi-biome species appears under each of its biomes; its page lists all its biomes with the primary marked.
- Sources page ("Izvori") and results list all biomes of a multi-biome species and mark the primary one.

Assumptions recorded here because they were proposed but not explicitly confirmed: the hint with the number of biomes, the "Skoro!" outcome, the streak note and the per-biome counts are all in scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `biome-catalog`: species may belong to several biomes with an optional primary; common multi-biome species are added and existing species are reclassified where needed; each biome keeps at least 20 species, at least 15 of them single-biome; every species has a rank; sources list all biomes of a species.
- `biome-quiz`: multi-biome questions with checkboxes and a check button; three outcomes; new learned and scoring rules; rank-weighted draw with a review share and a mix of question kinds; filter by any biome; streak note; per-biome learned counts; results show all biomes.
- `biome-atlas`: multi-biome species are listed under each of their biomes and show all their biomes with the primary marked.
- `app-experience`: keyboard use and screen reader announcements cover multi-biome questions.

## Impact

- **Content:** a new file for multi-biome species, which also receives the reclassified existing species (same id, photo and credit); a `rank` on all 240 existing entries; new photos and credits for the added species; `docs/content.md` gains the new fields, the ranking rubric and the changed selection rule.
- **Content tooling:** `src/content/validate.ts`, `scripts/load-content.ts`, `scripts/content-images.ts`, `scripts/verify-species.ts` and their tests learn the new file and fields.
- **Data model:** `Species` in `src/content/types.ts` (list of biomes, primary biome, rank) and every reader of `species.biome` (catalog, atlas screens, results, sources, router check in `src/App.tsx`).
- **Quiz logic:** `src/quiz/draw.ts` (weighted draw, review share, mix cap) and `src/quiz/reducer.ts` (set answers, three outcomes), with their tests.
- **Interface:** `BiomePicker`, `QuizScreen`, `ResultsScreen`, `StartScreen`, `BiomeScreen`, `SpeciesScreen`, `SourcesScreen`, `src/texts.ts`, `src/styles.css`.
- **Stored progress:** unchanged format (`biomi.progress.v1`, a list of learned species ids); existing progress stays valid, including for reclassified species, which keep their ids.
- **No new dependencies.** Desktop packaging is unaffected apart from the larger photo set.
