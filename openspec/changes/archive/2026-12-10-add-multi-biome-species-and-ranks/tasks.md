# Tasks

## 1. Species model and content check

- [x] 1.1 Change `Species` in `src/content/types.ts` to `biomes`, `primaryBiome` and `rank` (remove `biome`), add the type of the multi-biome file, and make `flattenSpecies` in `src/content/catalog.ts` build single-biome species with `biomes: [biome]` and `primaryBiome` set; verify with a unit test of `flattenSpecies` for one single-biome and one multi-biome entry
- [x] 1.2 Load `content/multi-biome-species.json` in `src/content/catalog.ts` and `scripts/load-content.ts` (start with an empty `species` list in the file); make `speciesOfBiome` return species whose `biomes` include the biome, single-biome ones first; verify with unit tests
- [x] 1.3 Extend `src/content/validate.ts`: `rank` whole number 1 to 10, multi-biome entry has two or more distinct known biomes, `primaryBiome` is one of `biomes`, ids and scientific names unique across all files, and each biome listed by at least 20 species with at least 15 single-biome (replacing the exact count of 20, still honouring `content/exceptions.json`); verify with one failing-case test per rule in `src/content/validate.test.ts`
- [x] 1.4 Add the "at least 30 multi-biome species, every biome listed by at least one" rule to the check behind a threshold the tests can set; verify with a test for each half of the rule (the real content passes it only after group 3)
- [x] 1.5 Update every remaining reader of `species.biome` just enough to compile and keep current behaviour (`draw.ts`, `reducer.ts` callers in `App.tsx`, `QuizScreen`, `ResultsScreen`, `SourcesScreen`, atlas screens, `ContactSheet`); verify `npm run typecheck` and the existing test suite pass
- [x] 1.6 Document the new fields, the multi-biome file, the changed selection rule and the ranking rubric in `docs/content.md`, with a valid multi-biome example; extend `scripts/docs-content.test.ts` to validate that example and verify it passes

## 2. Ranks for existing species

- [x] 2.1 Add `rank` to all 240 existing entries following the rubric in `docs/content.md`; verify `npm run content:check` reports no missing or out-of-range rank
- [x] 2.2 Review the rank spread per biome (each biome has at least one species at 9 or 10 and no more than a quarter at 9 or 10) with a short script run or a test over the real catalog; verify the test passes

## 3. Multi-biome species content

- [x] 3.1 Extend `scripts/verify-species.ts` to read the multi-biome file and print each species' ADW (Animal Diversity Web) habitat tags beside its listed biomes; verify by running it on two hand-written entries
- [x] 3.2 Verify each candidate from `design.md` against its source, drop or replace those that fail, and record the final list with biomes, primary biome and source; verify every kept species has a source that supports each listed biome
- [x] 3.3 Review all 240 existing species against the rule in `design.md` (regularly breeds or feeds in another biome), starting from its expected list, and record for each reclassified species its biomes, primary biome and a source that supports every biome; verify the recorded list names each decision and that doubtful cases were left single-biome
- [x] 3.4 Move each reclassified species from its per-biome file to `content/multi-biome-species.json` with the same `id`, add its biomes and primary biome, and rewrite its explanation to name every listed biome; verify `npm run content:check` passes, no photo or credit became orphaned, and every biome still has at least 15 single-biome species
- [x] 3.5 Write the entries for the new species in `content/multi-biome-species.json`: ijekavian name, scientific name, class, biomes, primary biome where there is one, rank, `inMontenegro`, source and an explanation of 3 to 5 sentences that says what lets the animal live in several biomes; verify `npm run content:check` passes apart from missing photos
- [x] 3.6 Make `scripts/content-images.ts` process the multi-biome file, download the photos and credits with `npm run content:images`, and review every new photo on the development-only review page, replacing unsuitable ones through `commonsFile`; verify `npm run content:check` passes in full, including the "at least 30, every biome covered" rule

## 4. Judging answers and the round state machine

- [x] 4.1 Add pure functions that judge an answer (`exact`, `almost`, `wrong`) and decide "learned" in `src/quiz/`; verify with unit tests covering every scenario of "Three outcomes for a multi-biome answer" and "When a species counts as learned", including all twelve ticked and a species with no primary biome
- [x] 4.2 Extend `src/quiz/reducer.ts`: questions carry `biomes` and `primaryBiome`, state has `ticked`, actions `toggle` and `check`, first answers store the ticked set and outcome, repeats are every non-exact first answer, score counts exact answers; verify with reducer tests for toggling, checking with nothing ticked, locking after check, repeat after "almost", and unchanged single-biome flow
- [x] 4.3 Add a pure streak function over first answers; verify with unit tests for a streak of 5, a streak broken by "almost", and no streak in the repeat stage
- [x] 4.4 Use the "learned" function in `src/App.tsx` when writing progress; verify with an `App` test that a "Skoro!" first answer on a species with a primary biome is stored as learned and one with a wrong biome is not, and that progress stored in the old format is still read

## 5. Drawing a round

- [x] 5.1 Implement eligibility by any chosen biome and the rank-weighted order in `src/quiz/draw.ts`; verify with tests: a multi-biome species is drawn when only one of its biomes is chosen, and over many seeded draws ranks 10 and 1 competing for one slot come out near 10 to 1
- [x] 5.2 Add the review share (`min(5, floor(learned / 4))` slots, groups topping each other up) and the cap of 8 multi-biome questions that gives way when single-biome species run out; verify with tests for each scenario of "Unlearned species are preferred" and "A round mixes both kinds of question", and that a round never repeats a species

## 6. Quiz interface

- [x] 6.1 Add the new pupil-facing strings to `src/texts.ts` (multi question, count hint, "Provjeri", nothing-ticked message, "Skoro!", "glavni biom", streak, announcements, "više bioma"); verify `npm run content:check` passes its language rules
- [x] 6.2 Give `BiomePicker` a multi mode with native checkboxes in the same rows, order and key badges, per-biome markers after checking and the "glavni biom" tag; verify with component tests for ticking, unticking, markers for right, wrong and missed biomes, and no axe violations in both modes
- [x] 6.3 Update `QuizScreen`: question text and hint by kind, "Provjeri" with the nothing-ticked message, three-state verdict, list of all biomes with the primary identified, streak note, and screen reader announcements; verify with screen tests for each outcome and for the announcement text
- [x] 6.4 Keyboard in `QuizScreen`: biome keys toggle in multi mode, Enter checks then moves on, repeated keydown events are ignored; verify with tests for "Keys tick biomes", "Enter checks, then moves on" and "A held key does not skip the feedback"
- [x] 6.5 Style the checkbox rows, the "Skoro!" verdict and the "glavni biom" tag in `src/styles.css` for both themes with no inline styles, record their contrast in `docs/design-notes.md`, and verify in the browser at 360 pixels and desktop width, light and dark, that the list does not shift between question kinds
- [x] 6.6 Update `ResultsScreen` to list every non-exact first answer with all biomes and the primary marked, linking to the primary (or first) biome; verify with a test where a "Skoro!" answer is listed and not scored
- [x] 6.7 Show learned counts per biome on `StartScreen`, counting a multi-biome species in each of its biomes and once in the total; verify with a screen test

## 7. Atlas and sources

- [x] 7.1 Show multi-biome species under each of their biomes in `BiomeScreen` with the "više bioma" mark, and accept the species route under any listed biome in `src/App.tsx`; verify with tests that the wolf appears in each of its biomes and that closing it returns to the biome it was opened from
- [x] 7.2 List all biomes on `SpeciesScreen` as links with the primary tagged "glavni biom"; verify with a test for a species with and one without a primary biome, and no axe violations
- [x] 7.3 Add the multi-biome section to `SourcesScreen`, each line with the species, all its biomes, the primary marked and the source; verify with a test in `src/screens/Atlas.test.tsx`

## 8. Integration checks

- [x] 8.1 Run `npm run check` and `npm run build`; verify both pass
- [x] 8.2 Play two full rounds in the browser, one with all biomes and one narrowed to a single biome, with mouse and with keyboard only; verify both kinds of question appear, the cap of 8 holds, "Skoro!" answers return at the end, and no request leaves the app
- [x] 8.3 Update the manual-check table in `README.md` with the results of 8.2 and anything not verified; verify `scripts/readme-scripts.test.ts` still passes

## Workflow follow-up

- Archive the change with `/opsx:archive` once the work is reviewed.
- Git operations (commit, push) are the user's, per `AGENTS.md`.
