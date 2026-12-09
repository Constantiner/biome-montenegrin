# Design

## Context

See `proposal.md` for the motivation. What the code looks like today, as far as it shapes this change:

- `Species` in `src/content/types.ts` has one `biome`, taken from the file it sits in (`content/species/<biome-id>.json`, 20 entries each, 240 in all). `flattenSpecies` in `src/content/catalog.ts` tags each entry with the file's biome.
- `species.biome` is read in the catalog (`speciesOfBiome`), the draw (`src/quiz/draw.ts`), the round state (`Question.biome` in `src/quiz/reducer.ts`), `QuizScreen`, `ResultsScreen`, `SourcesScreen`, the atlas screens, and the route check in `src/App.tsx` (`findSpecies(id)?.biome === route.biomeId`).
- A round is a pure state machine: `asking --choose--> answered --next--> asking`, then a repeat stage for missed species. One answer is one `BiomeId`.
- `drawRound` takes unlearned species first (shuffled), then learned ones, cuts to 20 and shuffles again. Randomness is injected, so tests are repeatable.
- `BiomePicker` renders twelve buttons; a click or a key (1–9, 0, Q, W) answers at once. Enter moves on after an answer.
- Progress is a set of learned species ids under `biomi.progress.v1`.
- The Content Security Policy forbids inline styles; biome colours come from `[data-biome]` selectors.
- Pupil-facing text is Montenegrin (ijekavian, Latin script) in `src/texts.ts` and `content/`; everything else is English (`AGENTS.md`).

## Goals / Non-Goals

**Goals:**

- One species model that covers single-biome and multi-biome species, so the quiz, the atlas and the checks have no special cases beyond "how many biomes".
- Keep the quiz logic pure and testable: judging an answer, deciding "learned" and drawing a round are functions with injected randomness.
- Leave the single-biome question exactly as it is for the pupil.
- Keep stored progress valid without a migration.

**Non-Goals:**

- Showing ranks to the pupil, or letting the pupil or teacher edit them in the app.
- Partial points. The score stays a count of exact first answers.
- Changes to themes, packaging or the Electron shell.

## Decisions

### 1. Data model: `biomes`, `primaryBiome`, `rank`

`Species` becomes:

```ts
biomes: BiomeId[];              // one or more, in the fixed biome order
primaryBiome: BiomeId | null;   // the only biome for single-biome species
rank: number;                   // 1..10
```

The `biome` field is removed, not kept beside `biomes`. Every reader then fails to compile until it is updated, which is the safest way to find them all. Single-biome species get `primaryBiome` set to their only biome when the catalog is built, so the "learned" rule (primary ticked, nothing wrong) is one rule for both kinds.

*Alternative considered:* keep `biome` as the primary and add `otherBiomes`. Rejected: species with no primary biome would need a fake one, and old code reading `biome` would keep compiling with wrong behaviour.

### 2. Where the new species live

A new file, `content/multi-biome-species.json`:

```json
{
  "species": [
    {
      "id": "vuk",
      "name": "Vuk",
      "scientificName": "Canis lupus",
      "animalClass": "sisar",
      "biomes": ["tundra", "tajga", "listopadne-sume", "stepe"],
      "primaryBiome": "tajga",
      "rank": 10,
      "explanation": "…",
      "inMontenegro": true,
      "habitatSource": { "title": "…", "url": "…" }
    }
  ]
}
```

`primaryBiome` is left out when there is none. The twelve per-biome files keep their shape and gain `rank` on each entry. A reclassified existing species moves from its per-biome file into this file with the same `id`, so its photo, credit and any stored progress stay attached.

*Alternative considered:* put each multi-biome species in the file of its primary biome with an extra `alsoIn` field. Rejected: species with no primary biome have no home, and one species would be defined in a file named after only one of its biomes.

### 3. Content check

`src/content/validate.ts` gains, with English messages:

- `rank` is a whole number from 1 to 10 on every species;
- a multi-biome entry has two or more distinct, known biomes;
- `primaryBiome`, when present, is one of `biomes`;
- ids and scientific names are unique across the per-biome files and the new file together;
- each biome is listed by at least 20 species, at least 15 of them from its own per-biome file, unless `content/exceptions.json` gives a reason (this replaces the exact count of 20 per file);
- at least 30 multi-biome species, and every biome is listed by at least one;
- photo, credit, licence, source, explanation length and language checks apply to the new species unchanged.

The arctic wolf (`Canis lupus arctos`, tundra) and the wolf (`Canis lupus`) have different scientific names, so both stay.

### 4. Ranking rubric

Ranks are editorial. The rubric goes into `docs/content.md`:

| Rank | Meaning |
| ---- | ------- |
| 10 | Flagship of its biome, the example a lesson on that biome starts with (polar bear, camel, lion, reindeer, wolf, brown bear) |
| 8–9 | Well-known, typical example a teacher is likely to name |
| 6–7 | Familiar animal, less emblematic of the biome |
| 4–5 | Recognisable, rarely used as a class example |
| 2–3 | Specialist example |
| 1 | Obscure; included for variety |

**Revised after review (9 December 2026).** The first ranks were judged within each biome and came out too high (average 6.5, 53 species at 9 or 10), so little-known species were asked almost as often as the important ones. The ranks are now one scale across all species: at most a tenth at 9 or 10, at least half at 4 or lower; of similar species (seals, penguins, whales, small birds, lizards, snakes, fishes) one representative keeps its rank and the rest get 1 to 3; living in Montenegro is part of the judgement, not an automatic step up; and a biome's top species may be raised a point or two so that every biome has a species at 8 or higher. The table above is superseded by the one in `docs/content.md`. In the same review, 12 of the 15 multi-biome species without a primary biome got one; the peregrine falcon, the raven and the eagle owl stay without, because no biome can honestly be called their main one, and they rank low. The textbook itself was not available, so the ranks follow the 9th-grade programme and general familiarity; see Open Questions.

### 5. Judging an answer: one pure function

```
judge(species biomes, primary, ticked) -> 'exact' | 'almost' | 'wrong'

  wrong ticked?            -> wrong
  ticked == biomes         -> exact
  primary != null          -> primary ticked ? almost : wrong
  primary == null          -> at least one ticked ? almost : wrong
```

A second function decides "learned": `exact`, or `almost` when the species has a primary biome. A single-biome answer is a set of one, so it only ever yields `exact` or `wrong` and the single-biome behaviour does not change. Both functions live in `src/quiz/` next to the reducer; `App.tsx` keeps writing progress, now through the "learned" function instead of comparing two biome ids.

### 6. Round state machine

```
single:  asking --choose(biome)--> answered --next--> ...
multi:   asking --toggle(biome)*--> asking --check--> answered --next--> ...
```

- `Question` carries `biomes` and `primaryBiome`; state gains `ticked: BiomeId[]`, cleared on every new question.
- `choose` is ignored for multi-biome questions; `toggle` and `check` are ignored for single-biome questions; `check` is ignored with nothing ticked.
- `FirstAnswer` stores the ticked biomes and the outcome. Repeats are every first answer whose outcome is not `exact`.
- `roundScore` counts `exact` first answers. The streak is derived from the tail of `firstAnswers`; no extra state.

### 7. Drawing a round

All in `drawRound`, still pure with injected randomness:

1. **Eligible:** species with at least one biome among the chosen ones.
2. **Weighted order:** each species gets the key `u^(1/rank²)` with `u` from the injected random function; sorting by key, highest first, gives a weighted order without replacement (the Efraimidis–Spirakis method). With one slot and ranks 10 and 5 the odds are 4 to 1, which is what the spec scenario tests. The weight was first the rank itself; a simulation after the rank review showed a new pupil still got 5 species of rank 1 to 3 in a round of 20, and needed 13 rounds to meet every species of rank 8 to 10. With the square it is 2 and 9.
3. **Review share:** review slots = `min(5, floor(learned eligible / 4))`. Dividing by four keeps a pupil who has learned only a handful of species from meeting the same ones every round. The remaining slots go to unlearned species; whichever group runs short is topped up from the other.
4. **Mix cap:** walking the weighted order, a multi-biome species is skipped once 8 are in the round; skipped ones fill the round only if it would otherwise be short.
5. **Shuffle** the final 20.

When the two rules pull apart (few unlearned single-biome species, many unlearned multi-biome ones over the cap), the cap wins: learned single-biome species fill the round before multi-biome species beyond 8, because the cap spec allows it to give way only when single-biome species run out.

*Alternative considered:* keep "unlearned strictly first" and use rank only to order them. Rejected: a learned rank 10 species would then not return until all of the roughly 275 species were learned, which is the opposite of "asked more often".

### 8. Picker and question screen

- `BiomePicker` gets a mode. Single mode is today's buttons. Multi mode renders native checkboxes inside labels, in the same rows, groups and order, with the same key badge, swatch and regional names, so the list does not jump between question kinds.
- After "Provjeri" the rows reuse the existing marker classes (`is-right`, `is-wrong`, and the "tačan odgovor" mark for a missed biome) and add a "glavni biom" tag. Meaning never rests on colour alone: each state has an icon and a word.
- The question text switches to "U kojim biomima živi?" with the hint (for example "Živi u 3 bioma. Označi sve."). "Provjeri" sits under the list; with nothing ticked it stays focusable and explains itself instead of being disabled, so keyboard and screen reader users are not left with a dead control.
- Keyboard: biome keys toggle in multi mode; Enter checks when something is ticked, then moves on. Key repeat (`event.repeat`) is ignored for Enter, so a held key cannot jump over the feedback.
- The verdict block gains the third state "Skoro!" with its own neutral-warm style, plus the list of all biomes with the primary marked and the streak note.
- New pupil-facing strings go into `src/texts.ts` in ijekavian Latin script.

### 9. Atlas, results and sources

- `speciesOfBiome(id)` returns species whose `biomes` include `id`: the 20 single-biome ones first, then multi-biome ones, which carry a small "više bioma" mark on their card.
- The species route `#/atlas/<biome>/<species>` is valid for any biome the species lists, so "close" returns to the biome the pupil came from. Links from results and sources use the primary biome, or the first listed biome when there is none.
- The species page lists all biomes as links, the primary tagged "glavni biom".
- `ResultsScreen` lists every non-exact first answer with all biomes of the species.
- `SourcesScreen` keeps its per-biome sections for single-biome species and adds one section for multi-biome species, each line showing the species, all its biomes with the primary marked, and its source.
- `StartScreen` shows "learned / total" next to each biome, counting a multi-biome species in each of its biomes.

### 10. Reclassifying existing species

All 240 existing species are reviewed with one test: does the animal regularly breed or feed in another of the twelve biomes? If yes, it becomes multi-biome; if it only turns up there occasionally, or the case is arguable, it stays single-biome. When in doubt, leave it: a shorter biome list is fairer to quiz on.

Expected to be reclassified (to be confirmed against the source like any other entry):

| Species (current biome) | Biomes after review (primary in bold) |
| ----------------------- | ------------------------------------- |
| Reindeer (tundra) | **tundra**, tajga |
| Arctic fox (tundra) | **tundra**, polarne-oblasti |
| Snowy owl (tundra) | **tundra**, polarne-oblasti |
| Moose (tajga) | **tajga**, listopadne-sume |
| Red deer (listopadne-sume) | **listopadne-sume**, tajga, visokoplaninski |
| Roe deer (listopadne-sume) | **listopadne-sume**, stepe, mediteranski |
| Orca (mora-i-okeani) | **mora-i-okeani**, polarne-oblasti |
| Humpback whale (mora-i-okeani) | **mora-i-okeani**, polarne-oblasti |
| Blue whale (mora-i-okeani) | **mora-i-okeani**, polarne-oblasti |
| Hippopotamus (kopnene-vode) | **kopnene-vode**, savane |
| Nile crocodile (kopnene-vode) | **kopnene-vode**, savane |
| Cheetah (savane) | **savane**, pustinje |
| Giant anteater (savane) | **savane**, tropske-kisne-sume |

Expected to stay single-biome because the second biome is a rare or marginal case: polar bear, otter, beaver, badger, wildcat, chamois, snow leopard, lion, African savanna elephant.

Because a reclassified species leaves its per-biome file, the old rule "exactly 20 per file" would force a replacement species for each one. The count rule is therefore changed (see the catalog spec): at least 20 species list the biome, at least 15 of them single-biome. With the expected list no biome loses more than three single-biome species.

*Alternative considered:* keep 20 single-biome species per biome and add a new single-biome species for every reclassified one. Rejected: it adds a dozen fillers that are, by construction, less well known than the animals they replace.

### 11. Candidate species

About 36 candidates, to be confirmed one by one against Animal Diversity Web (ADW) habitat tags, or the IUCN (International Union for Conservation of Nature) Red List or Wikipedia where ADW has no page, exactly as for the existing species. Biomes and primaries below are the starting point, not the final word; a candidate that fails verification or has no usable photo is replaced.

| Species | Biomes (primary in bold) |
| ------- | ------------------------ |
| Wolf *Canis lupus* | **tajga**, tundra, listopadne-sume, stepe |
| Brown bear *Ursus arctos* | **tajga**, listopadne-sume, visokoplaninski, tundra |
| Red fox *Vulpes vulpes* | **listopadne-sume**, tajga, stepe, mediteranski |
| Wild boar *Sus scrofa* | **listopadne-sume**, mediteranski |
| Eurasian lynx *Lynx lynx* | **tajga**, listopadne-sume, visokoplaninski |
| European hare *Lepus europaeus* | **stepe**, listopadne-sume, mediteranski |
| Hedgehog *Erinaceus roumanicus* | **listopadne-sume**, mediteranski |
| Red squirrel *Sciurus vulgaris* | tajga, listopadne-sume (none) |
| Stoat *Mustela erminea* | tundra, tajga, listopadne-sume, visokoplaninski (none) |
| Golden jackal *Canis aureus* | mediteranski, stepe, savane (none) |
| Coyote *Canis latrans* | **stepe**, pustinje, listopadne-sume |
| Leopard *Panthera pardus* | **savane**, tropske-kisne-sume |
| Tiger *Panthera tigris* | **tropske-kisne-sume**, tajga, listopadne-sume |
| Jaguar *Panthera onca* | **tropske-kisne-sume**, savane |
| Puma *Puma concolor* | visokoplaninski, tropske-kisne-sume, pustinje, tajga (none) |
| Chimpanzee *Pan troglodytes* | **tropske-kisne-sume**, savane |
| African buffalo *Syncerus caffer* | **savane**, tropske-kisne-sume |
| Red kangaroo *Osphranter rufus* | **pustinje**, savane |
| Guanaco *Lama guanicoe* | visokoplaninski, stepe, pustinje (none) |
| Harbour seal *Phoca vitulina* | **mora-i-okeani**, polarne-oblasti |
| Golden eagle *Aquila chrysaetos* | **visokoplaninski**, tundra, stepe |
| Peregrine falcon *Falco peregrinus* | tundra, visokoplaninski, mediteranski (none) |
| Raven *Corvus corax* | tundra, tajga, visokoplaninski, pustinje (none) |
| Eagle owl *Bubo bubo* | listopadne-sume, tajga, mediteranski, visokoplaninski (none) |
| White stork *Ciconia ciconia* | **kopnene-vode**, stepe, savane |
| White-tailed eagle *Haliaeetus albicilla* | kopnene-vode, mora-i-okeani (none) |
| Mallard *Anas platyrhynchos* | **kopnene-vode**, tundra |
| Arctic tern *Sterna paradisaea* | tundra, polarne-oblasti, mora-i-okeani (none) |
| Barn swallow *Hirundo rustica* | stepe, savane (none) |
| Nose-horned viper *Vipera ammodytes* | **mediteranski**, listopadne-sume |
| Adder *Vipera berus* | tajga, listopadne-sume, visokoplaninski (none) |
| Grass snake *Natrix natrix* | **kopnene-vode**, listopadne-sume |
| Common toad *Bufo bufo* | **listopadne-sume**, kopnene-vode, tajga |
| Atlantic salmon *Salmo salar* | mora-i-okeani, kopnene-vode (none) |
| European eel *Anguilla anguilla* | kopnene-vode, mora-i-okeani (none) |
| Honey bee *Apis mellifera* | listopadne-sume, stepe, mediteranski (none) |

Together these cover all twelve biomes.

### 12. Verified lists (result of tasks 3.2 and 3.3)

Every listed biome is backed by the species' source: the Animal Diversity Web (ADW) habitat tags, checked with `scripts/verify-species.ts`, or the habitat section of the English Wikipedia article where ADW has no page or misses a biome. A biome the source does not back was dropped; a candidate left with one biome was dropped (new species) or kept single-biome (existing species).

**New multi-biome species (30).** Primary biome in bold, "none" where no biome stands out.

| Species | Biomes | Source |
| ------- | ------ | ------ |
| Vuk *Canis lupus* | tundra, **tajga**, listopadne-sume | ADW |
| Mrki medvjed *Ursus arctos* | tundra, **tajga**, listopadne-sume, visokoplaninski | ADW |
| Riđa lisica *Vulpes vulpes* | tajga, **listopadne-sume**, stepe, mediteranski | ADW |
| Divlja svinja *Sus scrofa* | **listopadne-sume**, mediteranski | ADW |
| Evroazijski ris *Lynx lynx* | **tajga**, listopadne-sume | ADW |
| Evropska vjeverica *Sciurus vulgaris* | tajga, listopadne-sume (none) | ADW |
| Hermelin *Mustela erminea* | tundra, tajga, listopadne-sume, visokoplaninski (none) | ADW |
| Čagalj *Canis aureus* | stepe, mediteranski (none) | ADW |
| Kojot *Canis latrans* | listopadne-sume, **stepe**, pustinje | ADW |
| Leopard *Panthera pardus* | **savane**, tropske-kisne-sume | ADW |
| Tigar *Panthera tigris* | tajga, listopadne-sume, **tropske-kisne-sume** | ADW |
| Puma *Puma concolor* | pustinje, tropske-kisne-sume, visokoplaninski (none) | ADW |
| Šimpanza *Pan troglodytes* | savane, **tropske-kisne-sume** | ADW |
| Afrički bivo *Syncerus caffer* | **savane**, tropske-kisne-sume | ADW |
| Crveni kengur *Osphranter rufus* | **pustinje**, savane | Wikipedia (no ADW page) |
| Gvanako *Lama guanicoe* | stepe, pustinje, visokoplaninski (none) | ADW |
| Suri orao *Aquila chrysaetos* | tundra, stepe, **visokoplaninski** | ADW |
| Sivi soko *Falco peregrinus* | tundra, mediteranski, visokoplaninski (none) | ADW |
| Gavran *Corvus corax* | tundra, tajga, pustinje, visokoplaninski (none) | ADW |
| Buljina *Bubo bubo* | tajga, listopadne-sume, mediteranski, visokoplaninski (none) | ADW |
| Bijela roda *Ciconia ciconia* | stepe, savane, **kopnene-vode** | ADW (marsh counts as fresh water) |
| Arktička čigra *Sterna paradisaea* | tundra, mora-i-okeani (none) | ADW |
| Seoska lasta *Hirundo rustica* | stepe, savane (none) | ADW |
| Šarka *Vipera berus* | tajga, listopadne-sume, visokoplaninski (none) | ADW |
| Poskok *Vipera ammodytes* | **mediteranski**, visokoplaninski | Wikipedia (no ADW page) |
| Bjelouška *Natrix natrix* | listopadne-sume, kopnene-vode (none) | Wikipedia (no ADW page) |
| Obična krastača *Bufo bufo* | tajga, **listopadne-sume**, kopnene-vode | Wikipedia (no ADW page) |
| Atlantski losos *Salmo salar* | mora-i-okeani, kopnene-vode (none) | ADW |
| Evropska jegulja *Anguilla anguilla* | mora-i-okeani, kopnene-vode (none) | ADW |
| Medonosna pčela *Apis mellifera* | listopadne-sume, stepe, mediteranski (none) | ADW |

Trimmed from the candidate list: the wolf's steppe and the lynx's high mountains (not backed; the lynx is a forest animal), the golden jackal's savanna (*Canis aureus* is now Eurasian only), the puma's taiga (marginal).

Dropped: European hare and mallard (second biome not backed), jaguar and harbour seal (second biome not backed), white-tailed eagle and hedgehog (no source with a habitat description).

**Existing species reclassified (8).** Each keeps its id, photo, credit and rank.

| Species | Biomes | Note |
| ------- | ------ | ---- |
| Sjeverni jelen | **tundra**, tajga | ADW: tundra, taiga |
| Polarna lisica | **tundra**, polarne-oblasti | ADW: polar; follows polar bears on sea ice |
| Los | **tajga**, listopadne-sume | ADW: taiga, forest |
| Obični jelen | **listopadne-sume**, visokoplaninski | ADW: mountains; summer alpine meadows |
| Orka | **mora-i-okeani**, polarne-oblasti | Source changed to Wikipedia: highest densities off Antarctica |
| Grbavi kit | **mora-i-okeani**, polarne-oblasti | ADW: polar |
| Plavi kit | **mora-i-okeani**, polarne-oblasti | ADW: polar |
| Gepard | **savane**, pustinje | ADW: desert or dune |

**Left single-biome after review.** Snowy owl (sea-ice wintering is occasional), roe deer (steppe is farmland, arguable), hippopotamus (ADW does not back savanna), Nile crocodile (no ADW page), giant anteater (ADW does not back rainforest), and the cases already named in section 10. The other 224 existing species have no regular second biome among the twelve.

After the move every biome keeps at least 17 single-biome species (seas and oceans has 17, tundra 18).

## Risks / Trade-offs

- **Ranks are a judgement call** → the rubric is documented, ranks are one number per entry in plain JSON, and the weighting is the only thing that reads them, so corrections are a content edit with no code change.
- **"Which biomes" is fuzzier than "which biome"; a pupil may feel an answer was marked unfairly** → list a biome only when the species regularly breeds or feeds there, keep lists short (two to four biomes), require the source to support every listed biome, and say in the explanation why the animal lives in each.
- **ADW often cannot tell steppe from savanna or deciduous forest from taiga** (known from the first round of content work) → the species' range decides, as documented in `docs/content.md`; uncertain candidates are dropped, not forced.
- **Multi-biome questions are harder and could discourage** → the count hint, the "Skoro!" outcome, the learned-through-primary rule and the cap of 8 per round all soften this.
- **The review share slows first exposure to new species slightly** (up to 5 of 20 slots) → accepted; it is what makes high ranks "asked more often", and it only applies once enough species are learned.
- **Reclassifying a species changes a question the pupil may already have learned as single-biome** → it keeps its learned status and simply shows up with checkboxes at its next review; the explanation is rewritten to name every listed biome.
- **Removing `Species.biome` touches many files at once** → intended; the compiler lists every reader. Tasks order the work so the model, catalog and checks land first and are green before the screens change.
- **About 36 more photos** → same pipeline (`npm run content:images`) and the same by-eye review on the development-only review page; the desktop app grows by a few megabytes.
- **Enter both checks and moves on** → key repeat is ignored and the feedback takes focus, so two deliberate presses are needed.

## Migration Plan

No data migration. Stored progress is a list of species ids, all of which stay valid; new species simply start unlearned. Rollback is a revert of the change; progress entries for the new species ids would then be ignored, because unknown ids are never counted.

## Open Questions

- The 9th-grade biology textbook was not available. If photos of its biome pages, or the teacher's list of animals, become available, ranks should be adjusted to match. This changes only `rank` values in content files.
