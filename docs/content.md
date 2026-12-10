# App content: format and rules

All content lives in `content/` and `public/images/species/`. The code only reads it, so mistakes in names or explanations are fixed directly in these files without touching code. Run `npm run content:check` after every change.

Content is what the pupils read, so it is written in Montenegrin: ijekavian, Latin script, with the terms of the Montenegrin biology programme. Everything else in the repository is in English (see `AGENTS.md`).

## Files

| File                                     | Content                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `content/biomes.json`                    | The 12 biomes: `id`, `name`, `group`, `description`, `regionalNames` (name and region)             |
| `content/species/<biome-id>.json`        | The single-biome species of one biome                                                              |
| `content/multi-biome-species.json`       | Species that live in two or more biomes                                                            |
| `content/credits.json`                   | Author, licence and source of every photo. Written by `npm run content:images`; not edited by hand |
| `content/exceptions.json`                | Biomes below the species counts (see "What the check verifies"), with the reason                   |
| `public/images/species/<species-id>.jpg` | Photo of the species, at most 960 pixels wide                                                      |

## One species

A single-biome species is an entry in the file of its biome, for example `content/species/tundra.json`:

```json
{
  "id": "snjezna-jarebica",
  "name": "Snježna jarebica",
  "names": { "ru": "Тундряная куропатка", "en": "Rock ptarmigan" },
  "scientificName": "Lagopus muta",
  "animalClass": "ptica",
  "explanation": "Snježna jarebica mijenja perje: zimi je potpuno bijela, a ljeti smeđe-siva, pa se uvijek stapa sa okolinom. Noge su joj do prstiju obrasle perjem, koje grije i služi kao krplje na snijegu. Po najvećoj hladnoći ukopava se u snijeg, gdje je toplije nego na površini.",
  "inMontenegro": false,
  "rank": 6,
  "habitatSource": {
    "title": "Animal Diversity Web (Univerzitet u Mičigenu): Lagopus muta",
    "url": "https://animaldiversity.org/accounts/Lagopus_muta/"
  }
}
```

| Field            | Rule                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Lowercase letters, digits and hyphens, made from the Montenegrin name (it appears in the address, for example `#/atlas/tundra/snjezna-jarebica`); unique across the catalog; the photo file has the same name                                                                                                                                                                         |
| `name`           | The established Montenegrin/Serbian name, ijekavian, Latin script                                                                                                                                                                                                                                                                                                                     |
| `names`          | The common name in Russian (`ru`, Cyrillic letters only) and English (`en`, no Cyrillic), in sentence case like `name`. Shown only when the pupil presses "Prikaži prevod". Suggested by `npm run content:names` and read by a person before use                                                                                                                                      |
| `scientificName` | Latin name of the species, of the form `Genus species` (a subspecies may add a third word); must not repeat in another biome                                                                                                                                                                                                                                                          |
| `animalClass`    | `sisar` (mammal), `ptica` (bird), `gmizavac` (reptile), `vodozemac` (amphibian), `riba` (fish) or `beskicmenjak` (invertebrate)                                                                                                                                                                                                                                                       |
| `explanation`    | 3 to 5 sentences for a 14-year-old. Names at least one adaptation (body or behaviour) and links it to the conditions of the biome. If the species also lives in another biome, says so. No abbreviations with a full stop (npr., tj.), because sentences are counted by full stops                                                                                                    |
| `inMontenegro`   | `true` if the species lives in the wild in Montenegro; the app then shows "Živi u Crnoj Gori"                                                                                                                                                                                                                                                                                         |
| `habitatSource`  | The source that supports the biome: Animal Diversity Web, or where it has no page, an IUCN Red List search or English Wikipedia. The title is shown to pupils, so it is written in Montenegrin                                                                                                                                                                                        |
| `commonsFile`    | Optional: the exact Wikimedia Commons file name, when the Wikidata image is not suitable                                                                                                                                                                                                                                                                                              |
| `photoFrame`     | Optional: how the photo is framed in the 3:2 frame of every layout. Leave it out for a crop around the centre. A whole number from 0 to 100 moves the crop along the side the frame cuts: from the top (0) to the bottom (100) of a tall photo, from the left to the right of a wide one. `"whole"` shows the entire photo over a blurred copy of itself. See "Framing a photo" below |

A multi-biome species is an entry in `content/multi-biome-species.json`. It has the same fields, plus `biomes` and, when one biome stands out, `primaryBiome`:

```json
{
  "id": "vuk",
  "name": "Vuk",
  "names": { "ru": "Волк", "en": "Wolf" },
  "scientificName": "Canis lupus",
  "animalClass": "sisar",
  "biomes": ["tundra", "tajga", "listopadne-sume"],
  "primaryBiome": "tajga",
  "explanation": "Vuk živi u tajgi, listopadnim šumama i tundri, jer može da lovi gotovo svaki plijen, od zeca do jelena i irvasa. Lovi u čoporu, pa zajedno savladava i životinje mnogo veće od sebe. Gusto zimsko krzno čuva ga od hladnoće na sjeveru, a ljeti se proređuje. Najviše vukova danas živi u prostranim šumama tajge, a ima ih i na planinama Crne Gore.",
  "inMontenegro": true,
  "rank": 10,
  "habitatSource": {
    "title": "Animal Diversity Web (Univerzitet u Mičigenu): Canis lupus",
    "url": "https://animaldiversity.org/accounts/Canis_lupus/"
  }
}
```

| Field          | Rule                                                                                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `biomes`       | Two or more different biome ids. List a biome only when the species regularly breeds or feeds there; leave out biomes it reaches only now and then                                                   |
| `primaryBiome` | Optional: one of `biomes`, the one that holds most of the range or shaped the most visible adaptations. Leave it out when no biome stands out (for example a salmon, which needs both sea and river) |
| `explanation`  | As for every species, and it also says what lets the animal live in several biomes (a varied diet, migration, thick fur…)                                                                            |

Wherever the app lists the biomes of a species, the primary biome comes first and the others follow in the fixed biome order, whatever order `biomes` has in the file. The answer list of a question always keeps the fixed order.

In the quiz a multi-biome species is answered with checkboxes. It counts as learned when the pupil ticks its primary biome and no wrong biome; with no primary biome, only the exact set counts. The rules are in `openspec/specs/biome-quiz/spec.md`.

## Russian and English names

`names` is the one place where the content is not Montenegrin: the pupils include foreigners who know an animal by its Russian or English name. Only species names are translated, and only into these two languages. `npm run content:names` prints, for every species, the Russian and English Wikipedia article titles for its scientific name (or the Wikidata label, marked "?", when there is no article). It writes nothing. Use the suggestion when it is the name a pupil would know; prefer the everyday name to a formal one ("Косуля", not "Европейская косуля") as long as it still means this animal, and check that it matches the Montenegrin name. The content check rejects a missing name, a Russian name with Latin letters, and an English name with Cyrillic letters.

## Rank

Every species has a `rank` from 1 to 10: how likely a biology teacher in a Montenegrin 9th grade is to ask about it. It is **one scale for all species**, not a scale within each biome: a rank 8 animal of the tundra and a rank 8 animal of the savanna are equally likely to be asked. The quiz draws higher ranks more often, in proportion to the square of the rank: a rank 10 species about four times as often as a rank 5 species. The pupil never sees the rank, but it sets the order of the atlas: a biome page and "Upoznaj životinje" list the best-known species first (highest rank), and species of the same rank keep their order in the content files.

The quiz prepares pupils for a real school test, and many of them are not native speakers of Montenegrin. Each low-ranked species is one more name to learn, so a rank is high only when the animal is worth that effort.

| Rank | Meaning                                                                                                                |
| ---- | ---------------------------------------------------------------------------------------------------------------------- |
| 10   | The animal a lesson on a biome starts with; every textbook names it (polar bear, camel, lion, reindeer, wolf, chamois) |
| 8–9  | Classic example a teacher is likely to ask (walrus, fennec, bison, lemming, otter, Hermann's tortoise)                 |
| 6–7  | Well-known animal, a plausible test question (hyena, sable, hamster, cicada)                                           |
| 4–5  | Recognisable, asked now and then (narwhal, meerkat, kingfisher)                                                        |
| 2–3  | Specialist example, or a look-alike of a better-known species (a second seal, a second lynx, a local lizard)           |
| 1    | Obscure; in the catalogue for variety, and rarely asked                                                                |

Rules:

- **Few at the top.** At most a tenth of all species are at 9 or 10, and at least half are at 4 or lower.
- **Look-alikes go low.** Of a group of similar species (seals, penguins, whales, lemmings, small songbirds, lizards, snakes, river fishes, beetles), one representative keeps a rank that fits its fame; the others get 1 to 3.
- **Living in Montenegro is not a bonus by itself.** A local animal a teacher would name (chamois, Hermann's tortoise, nose-horned viper, Dalmatian pelican) ranks high; an obscure local bird or beetle does not.
- **Every biome is represented.** If a biome's best-known species would all rank low on the global scale, its top one or two are raised by one or two points, so that each biome has at least one species at 8 or higher.

`src/content/ranks.test.ts` checks the first and the last rule. The ranks follow the subject programme and general familiarity, not the textbook itself; when the textbook or a teacher's list is available, adjust the numbers to match.

## Rules for choosing species

1. **Every biome the species lives in.** List each biome where the species regularly breeds or feeds. A biome it reaches only rarely is left out; when in doubt, keep the list shorter, because every listed biome is an answer the pupil must find. A species that lives in one biome goes in that biome's file; a species that lives in several goes in `content/multi-biome-species.json` and names its primary biome when one stands out.
2. **Checking.** The biome is checked on Animal Diversity Web (ADW), run by the University of Michigan Museum of Zoology, in its habitat tags (Terrestrial Biomes, Aquatic Biomes) and habitat description. The IUCN (International Union for Conservation of Nature) Red List website refuses automated access, so species with no ADW page link to an IUCN Red List search or an English Wikipedia article. The source goes into `habitatSource`; for a multi-biome species it must support every listed biome. The script `npx tsx scripts/verify-species.ts` (add `--json <file>` for machine-readable output) reads the ADW habitat tags and the Wikidata names of every species and says, for each listed biome, whether the tags support it. Add `--file <entries.json>` to check draft multi-biome entries before they go into the content. ADW often does not tell steppe from savanna, or temperate forest from taiga; the species' range then decides.
3. **Established name.** Species with an established local name are preferred. The name comes from the Serbian Wikidata label or Wikipedia title, converted to Latin script and to ijekavian, and is checked against a second source when it looks unusual.
4. **Variety.** The species of a biome cover different continents (so the regional names of the biome are represented) and different animal groups: mammals, birds, reptiles, amphibians, fish and invertebrates.
5. **Boundary cases.**
   - Animals that depend on sea ice or the Antarctic coast go to _Polarne oblasti_ (polar regions): polar bear, emperor penguin.
   - Ocean animals that only pass through polar waters go to _Mora i okeani_ (seas and oceans).
   - Mountain animals living above the tree line go to _Visokoplaninski biom_ (high mountains): chamois, snow leopard.
   - Freshwater fish and invertebrates go to _Kopnene vode_ (fresh waters), whatever the land biome around the water.

## Photos

For every species with no photo, `npm run content:images`:

1. finds the species on Wikidata by its scientific name and reads its image (or takes `commonsFile`, when set);
2. reads the author and licence from Wikimedia Commons;
3. accepts only free licences: public domain, CC0, CC BY and CC BY-SA; it rejects NC (non-commercial) and ND (no derivatives) licences;
4. downloads a version 960 pixels wide to `public/images/species/<id>.jpg` and records the details, with the width and height of the file, in `content/credits.json`.

Every run first records the size of every photo already present, without using the network. When it replaces a photo of a species that has `photoFrame`, it prints a warning: the framing was chosen for the old photo.

Options: `--only <id>` handles one species; `--refresh` downloads existing photos again.

Every photo is checked by eye on the review page (in development: `npm run dev`, then the address `#/pregled-fotografija`). If a photo shows the wrong species, a drawing, a skull or a museum specimen, put another file name in `commonsFile` and run `npm run content:images -- --only <id> --refresh`. The longer side of a photo must be at least 600 pixels, so that it is sharp when opened in full; choose a file at least 960 pixels wide.

### Illustrations

A scientific illustration may replace a photograph only when no photograph on Wikimedia Commons with an allowed licence shows the whole animal recognisably. Each one is listed here with its reason:

| Species                           | File                          | Reason                                                                                                                      |
| --------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Bowhead whale (`grenlandski-kit`) | `Balaena mysticetus NOAA.jpg` | Commons photographs show only a tail, a skeleton, a dead whale or a tiny whale seen from the air (checked 10 December 2026) |

### Framing a photo

Every photo is shown in a 3:2 frame. The frame is for recognising the animal, not for composition, so choose the framing that shows the most of the animal at the largest size:

- **Centre crop** (no `photoFrame`): right for most photos, and for every photo already close to 3:2.
- **Position**: when the centre crop cuts off the head of a tall photo, set the crop so the top of the animal (head, ears or horns) touches the top edge of the frame, with no space above. For a photo `W` pixels wide and `H` high, whose animal starts `y` pixels from the top, the value is `y / (H − W × 2/3) × 100`, rounded. For a wide photo the number moves the crop sideways in the same way.
- **`"whole"`**: when every crop cuts off part of the animal (a long fish, a group of penguins, a long tail).

The review page shows each photo as framed next to the whole photo; its filter lists the photos that are far from 3:2 or have a framing. If no framing shows a recognisable animal, replace the photo.

## What `npm run content:check` verifies

- exactly 12 biomes, in the right order and groups;
- every species has all fields, a known biome, a rank from 1 to 10 and an explanation of 3 to 5 sentences;
- a multi-biome species lists two or more different biomes, and its primary biome, if any, is one of them;
- no scientific name and no `id` occurs twice;
- every biome is listed by at least 20 species, at least 15 of them single-biome, or by fewer with a reason in `exceptions.json`;
- at least 30 multi-biome species, and every biome listed by at least one of them;
- every species has a photo, an author, a source and an allowed licence;
- every photo has a recorded size equal to that of its file, and its longer side is at least 600 pixels;
- `photoFrame` is `"whole"` or a whole number from 0 to 100, and a position is not set on a photo that already fits the 3:2 frame;
- no Cyrillic and no common ekavian forms (reka, vreme, sever…) anywhere in the content or the interface texts (`src/texts.ts`).

The check cannot judge whether facts are right or whether the language reads well; that stays with the person reading the texts.
