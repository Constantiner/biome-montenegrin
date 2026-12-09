# Tasks

## 1. Content: names in Russian and English

- [x] 1.1 Add `names: { ru, en }` to the species types in `src/content/types.ts` and carry it through `flattenSpecies`; verify with `npm run typecheck`
- [x] 1.2 Validate names in `src/content/validate.ts` (both required, `ru` with Cyrillic and no Latin letters, `en` with no Cyrillic) while keeping the Cyrillic ban for all other text; verify with new cases in `src/content/validate.test.ts`
- [x] 1.3 Write `scripts/content-names.ts` (`npm run content:names`), which prints for each scientific name the Russian and English Wikipedia article titles as a review list; verify by running it for five species
- [x] 1.4 Fill `names` for all 270 species in `content/species/*.json` and `content/multi-biome-species.json`, reading the review list and correcting literal or unusual names; verify `npm run content:check` passes
- [x] 1.5 Document the field and its rules in `docs/content.md` and update both JSON examples; verify `scripts/docs-content.test.ts` passes
- [x] 1.6 Add the exception for Russian and English species names to the language rule in `AGENTS.md`; verify the rule names the field and says nothing else is translated

## 2. Core set, settings and the draw

- [x] 2.1 Add `CORE_RANK` and `isCore` to `src/content/types.ts`, and the content rule "at least 5 core species per biome"; verify with tests in `src/content/validate.test.ts` and `npm run content:check`
- [x] 2.2 Create `src/quiz/settings.ts` (level and round size under `biomi.settings.v1`, defaults "Osnovno" and 20, tolerant of missing or broken data); verify with `src/quiz/settings.test.ts`
- [x] 2.3 Make the review share and the multi-biome cap in `src/quiz/draw.ts` depend on the round size; verify with tests for sizes 10 and 20 in `src/quiz/draw.test.ts`
- [x] 2.4 Add helpers for the core total and per-biome counts by level to `src/quiz/learning.ts`; verify with unit tests, including a multi-biome species counted in each biome and once in the total

## 3. Start screen

- [x] 3.1 Add the "Nivo" and "Broj pitanja" choices to `StartScreen`, wired to the settings in `src/App.tsx`, and draw the round from the level's species at the chosen size; verify with screen tests for "Core species only", "First start", "Choice is remembered", "Short round" and "Small pool"
- [x] 3.2 Show "Osnovno: N od M", per-biome counts for the chosen level, the biome badge and the "core set finished" message; verify with screen tests for "Core goal", "Count per biome", "Badge appears" and "Core set finished", and no axe violations

## 4. Reverse questions

- [x] 4.1 Extend `Question` in `src/quiz/reducer.ts` with the reverse kind and the `pick` action, with repeats in the same form; verify with reducer tests for right and wrong picks, ignored actions and the repeat
- [x] 4.2 Turn up to a fifth of a drawn round into reverse questions with three wrong options that do not live in the named biome, at the chosen level; verify with a test that draws 500 rounds and checks the share, one right option, no species without a primary biome as subject, and options from the level
- [x] 4.3 Build `SpeciesPicker` (four photo cards, keys 1 to 4, marks and biomes after the answer) and use it in `QuizScreen`; verify with component and screen tests for "A reverse question is shown", "Right answer", "Wrong answer", "Keys" and "Screen reader", and no axe violations
- [x] 4.4 Update the shared test helper `src/test/quiz.ts` to answer reverse questions; verify the whole-round tests in `src/screens/Round.test.tsx` pass with all three kinds of question

## 5. Translations on request

- [x] 5.1 Build `RevealNames` (button "Prikaži prevod", then the two names with `lang` attributes and no labels); verify with a component test and no axe violations
- [x] 5.2 Use it in `QuizScreen` (one button per question, all four cards in a reverse question) and `SpeciesScreen`; verify with tests for "Hidden until asked", "Revealed on request", "Hidden at the start of each question" and "Reveal does not cost anything"

## 6. "Upoznaj životinje"

- [x] 6.1 Write the pure function that builds the list (biome order, rank from the top, level, each species once); verify with unit tests
- [x] 6.2 Add the routes `#/upoznaj/<n>` and `#/atlas/<biome>/upoznaj/<n>` and the screen with card, position, "Nazad" and "Dalje", arrow keys, focus on the name, `RevealNames`, and the closing offer; verify with screen tests for every scenario of "Meet the animals without being asked" and no axe violations
- [x] 6.3 Add the entry points on `StartScreen` and `BiomeScreen`; verify with tests that each opens the right list

## 7. Wording and styles

- [x] 7.1 Change the results wording in `src/texts.ts` ("Za ponavljanje" and the two messages) and add all new strings; verify `npm run content:check` and the results tests
- [x] 7.2 Style the new controls, the photo cards, the revealed names, the "Upoznaj" card and the badge in `src/styles.css` for both themes with no inline styles; record new contrast pairs in `docs/design-notes.md`; verify in the browser at 360 pixels and desktop width, light and dark

## 8. Verification

- [x] 8.1 Run `npm run check` and `npm run build`; verify both pass
- [x] 8.2 In the browser, play a round of 10 at "Osnovno" and a round of 20 at "Sve", and go through "Upoznaj životinje" for two biomes, with mouse and with keyboard; verify the level holds, reverse questions appear with one right answer, translations hide on every new question, and no request leaves the app
- [x] 8.3 Update the manual-check table in `README.md` with the results of 8.2 and anything not verified; verify `scripts/readme-scripts.test.ts` passes

## Workflow follow-up

- Archive `add-multi-biome-species-and-ranks` before archiving this change.
