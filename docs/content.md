# App content: format and rules

All content lives in `content/` and `public/images/species/`. The code only reads it, so mistakes in names or explanations are fixed directly in these files without touching code. Run `npm run content:check` after every change.

Content is what the pupils read, so it is written in Montenegrin: ijekavian, Latin script, with the terms of the Montenegrin biology programme. Everything else in the repository is in English (see `AGENTS.md`).

## Files

| File                                     | Content                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `content/biomes.json`                    | The 12 biomes: `id`, `name`, `group`, `description`, `regionalNames` (name and region)             |
| `content/species/<biome-id>.json`        | The 20 species of one biome                                                                        |
| `content/credits.json`                   | Author, licence and source of every photo. Written by `npm run content:images`; not edited by hand |
| `content/exceptions.json`                | Biomes with fewer than 20 species, with the reason                                                 |
| `public/images/species/<species-id>.jpg` | Photo of the species, at most 960 pixels wide                                                      |

## One species

An entry in `content/species/tundra.json`:

```json
{
  "id": "snjezna-jarebica",
  "name": "Snježna jarebica",
  "scientificName": "Lagopus muta",
  "animalClass": "ptica",
  "explanation": "Snježna jarebica mijenja perje: zimi je potpuno bijela, a ljeti smeđe-siva, pa se uvijek stapa sa okolinom. Noge su joj do prstiju obrasle perjem, koje grije i služi kao krplje na snijegu. Po najvećoj hladnoći ukopava se u snijeg, gdje je toplije nego na površini.",
  "inMontenegro": false,
  "habitatSource": {
    "title": "Animal Diversity Web (Univerzitet u Mičigenu): Lagopus muta",
    "url": "https://animaldiversity.org/accounts/Lagopus_muta/"
  }
}
```

| Field            | Rule                                                                                                                                                                                                                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Lowercase letters, digits and hyphens, made from the Montenegrin name (it appears in the address, for example `#/atlas/tundra/snjezna-jarebica`); unique across the catalog; the photo file has the same name                                                                      |
| `name`           | The established Montenegrin/Serbian name, ijekavian, Latin script                                                                                                                                                                                                                  |
| `scientificName` | Latin name of the species, of the form `Genus species` (a subspecies may add a third word); must not repeat in another biome                                                                                                                                                       |
| `animalClass`    | `sisar` (mammal), `ptica` (bird), `gmizavac` (reptile), `vodozemac` (amphibian), `riba` (fish) or `beskicmenjak` (invertebrate)                                                                                                                                                    |
| `explanation`    | 3 to 5 sentences for a 14-year-old. Names at least one adaptation (body or behaviour) and links it to the conditions of the biome. If the species also lives in another biome, says so. No abbreviations with a full stop (npr., tj.), because sentences are counted by full stops |
| `inMontenegro`   | `true` if the species lives in the wild in Montenegro; the app then shows "Živi u Crnoj Gori"                                                                                                                                                                                      |
| `habitatSource`  | The source that supports the biome: Animal Diversity Web, or where it has no page, an IUCN Red List search or English Wikipedia. The title is shown to pupils, so it is written in Montenegrin                                                                                     |
| `commonsFile`    | Optional: the exact Wikimedia Commons file name, when the Wikidata image is not suitable                                                                                                                                                                                           |

## Rules for choosing species

1. **One biome per species.** A species belongs to the biome where it mainly breeds and feeds and whose conditions shaped it. If two biomes are equally good answers (wolf, red fox, wild boar), the species is left out.
2. **Checking.** The biome is checked on Animal Diversity Web (ADW), run by the University of Michigan Museum of Zoology, in its habitat tags (Terrestrial Biomes, Aquatic Biomes) and habitat description. The IUCN (International Union for Conservation of Nature) Red List website refuses automated access, so species with no ADW page link to an IUCN Red List search or an English Wikipedia article. The source goes into `habitatSource`. The script `npx tsx scripts/verify-species.ts` (add `--json <file>` for machine-readable output) reads the ADW habitat tags and the Wikidata names of every species, so biome and name can be compared with the content. ADW often does not tell steppe from savanna, or temperate forest from taiga; the species' range then decides.
3. **Established name.** Species with an established local name are preferred. The name comes from the Serbian Wikidata label or Wikipedia title, converted to Latin script and to ijekavian, and is checked against a second source when it looks unusual.
4. **Variety.** The 20 species of a biome cover different continents (so the regional names of the biome are represented) and different animal groups: mammals, birds, reptiles, amphibians, fish and invertebrates.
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
4. downloads a version 960 pixels wide to `public/images/species/<id>.jpg` and records the details in `content/credits.json`.

Options: `--only <id>` handles one species; `--refresh` downloads existing photos again.

Every photo is checked by eye on the review page (in development: `npm run dev`, then the address `#/pregled-fotografija`). If a photo shows the wrong species, a drawing, a skull or a museum specimen, put another file name in `commonsFile` and run `npm run content:images -- --only <id> --refresh`.

## What `npm run content:check` verifies

- exactly 12 biomes, in the right order and groups;
- every species has all fields, a known biome and an explanation of 3 to 5 sentences;
- no scientific name and no `id` occurs twice;
- 20 species per biome, or fewer with a reason in `exceptions.json`;
- every species has a photo, an author, a source and an allowed licence;
- no Cyrillic and no common ekavian forms (reka, vreme, sever…) anywhere in the content or the interface texts (`src/texts.ts`).

The check cannot judge whether facts are right or whether the language reads well; that stays with the person reading the texts.
