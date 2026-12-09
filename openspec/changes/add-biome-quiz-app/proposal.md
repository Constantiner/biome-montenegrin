# Proposal

## Why

A 9th-grade pupil in Montenegro has to learn the world's biomes, the characteristic species of each, and how those species are adapted. The official subject programme "Biologija" (Nacionalni savjet za obrazovanje, 2017) asks pupils to explain the divisions of land and water biomes, their zonal arrangement, the characteristic species of each ecosystem type and the adaptations of those species. No ready-made tool covers this in the pupil's own language. This change builds one: a small quiz and atlas app in ijekavian Montenegrin/Serbian, Latin script, that runs in a browser and as a Mac desktop app.

## What Changes

The repository holds no application code today. This change adds the whole app.

- A curated catalog of 12 biomes and 240 animal species (20 per biome), with a photo, the local name, the Latin scientific name, and an explanation paragraph for each species.
  - Land biomes, in order from pole to equator: Tundra, Tajga, Listopadne šume umjerenog pojasa, Stepe, Mediteranska vječnozelena vegetacija, Pustinje i polupustinje, Savane, Tropske kišne šume.
  - Water biomes: Mora i okeani, Kopnene vode.
  - Two extras outside the standard school list: Visokoplaninski biom, Polarne oblasti.
  - Each biome shows its regional names together (for example Stepe: stepa, prerija, pampa, veld, pusta), so the pupil sees they are one biome.
- Strict curation: each species has exactly one correct biome. Generalists such as the wolf are left out of the quiz. Reptiles, amphibians, fish and a few invertebrates are allowed alongside mammals and birds.
- A quiz: the app shows a species (photo and name), the pupil picks a biome from the full grouped list, and the app marks the answer. A wrong pick turns red and the right biome turns green; a right pick turns green with congratulations. An explanation paragraph about the species' adaptations follows every answer.
- An atlas (browse mode) to read through the biomes and their species without being tested.
- All visible text in ijekavian, Latin script, using the terms of the Montenegrin programme.
- Light and dark themes that follow the system setting, with a manual override.
- Photos stored inside the app so it works offline, each with its author and licence shown.
- A React web app with a full set of `package.json` scripts, and an Electron desktop app packaged as a `.dmg` disk image for macOS. The Mac build is not signed with an Apple Developer ID; it carries an ad-hoc signature and is approved once in System Settings if macOS asks.

Out of scope: user accounts, a server, saving progress across devices, languages other than ijekavian Latin, Windows and Linux installers, plants (the species are animals only).

## Capabilities

### New Capabilities

- `biome-catalog`: the biome list, its grouping and regional names, the species content rules (curation, names, explanations, photos, attribution) and the sources the content is checked against.
- `biome-quiz`: the question flow, answer feedback, explanation, round progress and results.
- `biome-atlas`: browsing biomes and their species outside the quiz.
- `app-experience`: language, themes, accessibility, keyboard use and offline behaviour shared by every screen.
- `desktop-packaging`: running the app as a web app and as a self-contained Mac desktop app, and the scripts that build both.

### Modified Capabilities

None. The project has no existing specs.

## Impact

- **New code:** a React + TypeScript app built with Vite, an Electron main process, a content data set, and build-time scripts that fetch and check photos.
- **New dependencies:** React, Vite, TypeScript, Electron, electron-builder, a test runner, and a linter.
- **External sources used at build time only:** Wikidata and Wikimedia Commons (names, photos, licences), the IUCN (International Union for Conservation of Nature) Red List and the WWF (World Wildlife Fund) ecoregion descriptions (checking habitats). The finished app makes no network requests.
- **Licences:** the bundled photos are under Creative Commons licences that require credit, so the app shows the author and licence for every photo and ships a full credits list.
- **Size:** about 240 photos add roughly 35 MB to the app.
