# Design

## Context

The repository contains only OpenSpec scaffolding: no source code, no `package.json`, no git history. Everything is new. See `proposal.md` for the motivation and the `specs/` folder for the required behaviour.

Three facts shape the design:

- **Content is most of the work.** There are 12 biomes and 240 species, each with a name in two languages, an explanation and a licensed photo. The code is small by comparison.
- **The app has no server.** It must run from static files in a browser and from inside an Electron package with no network.
- **There is no Apple Developer account.** The Mac build cannot be signed with a Developer ID or notarized.

The curriculum reference is the Montenegrin subject programme "Biologija" for grades VI to IX (Nacionalni savjet za obrazovanje, 3 July 2017). It names land and water biomes, zonal arrangement, characteristic species and adaptations, but does not list the biomes by name. The biome list in the specs follows the eight zonal biomes used in school materials across the region, plus two water biomes and two extras the user asked for.

## Goals / Non-Goals

**Goals:**

- One code base for the web app and the desktop app, with no behaviour differences between them.
- Content kept as plain data files that a person can read, correct and check, separate from the code.
- Every automatically checkable content rule enforced by a script, so a mistake stops the build instead of reaching the pupil.
- A photo pipeline that records author and licence for every image without manual copying.
- As few dependencies as the job allows.

**Non-Goals:**

- No service worker or installable web app. The desktop app covers offline use.
- No automatic update mechanism for the desktop app.
- No translation framework. There is one language.
- No analytics and no error reporting service.
- No Windows or Linux packaging.

## Decisions

### 1. React, TypeScript and Vite, with plain CSS

The app is built with React and TypeScript, bundled by Vite. Styling is plain CSS using custom properties for the theme colours, with no component library and no CSS framework.

- **Why:** the interface has about five screens and a dozen components. A component library would add weight and its own look to an app that should be minimal. CSS custom properties are the simplest way to switch themes.
- **Alternatives:** Next.js was rejected because there is no server and Electron needs plain static files. Tailwind or a component library was rejected as more than the interface needs.

### 2. Theme through a `data-theme` attribute

Colours are defined as CSS custom properties. The default values sit under the `prefers-color-scheme` media query, so the system setting works with no JavaScript. A manual choice sets `data-theme="light"` or `data-theme="dark"` on the root element and overrides the media query. The choice is stored in `localStorage`; "Sistem" removes the attribute. A small inline script in `index.html` applies the stored choice before the first paint, which avoids a flash of the wrong theme.

In Electron, the main process sets `nativeTheme.themeSource` to match, so the window frame follows the same choice.

The green and red used for answers are chosen separately for each theme and checked for a contrast ratio of at least 4.5 to 1. Each marking also carries an icon and a word.

### 3. Screens as state, with hash addresses

There are five screens: start, quiz, results, atlas (biome list, one biome, one species) and information (sources, photo credits). The current screen is kept in the address after `#`, for example `#/atlas/stepe`, handled by a small hook of our own.

- **Why:** hash addresses work the same from a file inside Electron and from any sub-path of a web server, and the browser's back button works in the atlas.
- **Alternative:** React Router was rejected because five screens do not justify the dependency.

### 4. Quiz logic as a pure reducer

The round is a state machine held in one reducer:

```
  start --> asking --> answered --> asking ... --> repeating --> results
                 (choose)     (Dalje)        (missed species,
                                              once each)
```

The reducer and the function that draws a round are pure functions with no access to the screen or to storage. Randomness is passed in, so tests are repeatable.

Drawing a round: take the species of the chosen biomes, put those not yet answered correctly first, shuffle within each of the two sets, and take 20. If the chosen biomes hold fewer than 20 species (not possible with the planned content, but possible if a biome falls short), the round is as long as the pool.

The round in progress lives in memory at the top of the app, so visiting the atlas does not lose it. It is not saved across restarts.

### 5. Progress in `localStorage`

Two keys are stored: the theme choice, and the set of species ids answered correctly, under a versioned key such as `biomi.progress.v1`. Reading is defensive: unreadable or outdated data is treated as empty. No personal data is stored.

### 6. Content as JSON files, checked by a script

```
  content/
    biomes.json              12 biomes: id, name, group, order, description,
                             regional names with regions
    species/<biome-id>.json  20 species each: id, local name, scientific name,
                             explanation, lives-in-Montenegro flag,
                             other biomes mentioned, habitat source,
                             optional Commons file override
    credits.json             written by the photo script: per species the
                             file name, author, licence, licence link,
                             source link
  public/images/species/     one photo per species, named by species id
```

The content files are imported at build time and typed. The explanations and descriptions are written by hand in ijekavian; they are not machine-translated at run time.

`npm run content:check` verifies, and fails on:

- a biome list that differs from the twelve fixed ids, or a wrong order;
- a species with a missing field, an unknown biome, or an explanation outside three to five sentences;
- a scientific name that occurs twice;
- a biome with a species count other than 20, unless the biome is listed in a documented exceptions file with a reason;
- a species with no photo file or no credit record, or a licence outside the allowed list;
- any Cyrillic letter in the content or the interface texts, and any word from a short list of common ekavian forms.

The same checks run as part of `npm run build` and in the test suite.

Interface texts live in one file, `src/texts.ts`, so the language check and any later correction have one place to look.

### 7. Species selection and verification

Species are chosen in the implementation phase, one biome at a time, by these rules, which restate the `biome-catalog` spec as a working method:

1. Start from species named as characteristic of the biome in the WWF (World Wildlife Fund) ecoregion descriptions, Encyclopaedia Britannica's biome articles and regional school materials.
2. Keep a species only if the habitat section of its IUCN (International Union for Conservation of Nature) Red List assessment supports one biome as its main home. Record the link.
3. Prefer species with an established local name. Take the name from the Serbian-language Wikidata label or Wikipedia title, converted to Latin script and to ijekavian where the forms differ, and check it against a second source when it looks unusual.
4. Spread the 20 across continents and animal groups, so the regional names of the biome are represented (for example bison for prerija, saiga for stepa, rhea for pampa).
5. Decide boundary cases by the rule in the spec and write the reasoning into the explanation. Planned rulings: animals that depend on sea ice or the Antarctic coast go to Polarne oblasti (polar bear, emperor penguin); open-ocean animals that only pass through polar waters go to Mora i okeani; mountain animals that live above the tree line go to Visokoplaninski biom (chamois, snow leopard).

The Mediterranean biome is the one most likely to fall short of 20. Reptiles and invertebrates are used there before the count is reduced.

### 8. Photos from Wikimedia Commons, fetched by a script and committed

`npm run content:images` does the following for each species that has no photo yet:

```
  scientific name
      |  Wikidata: find the item by taxon name, read its image property
      v
  Commons file name   (or the manual override from the species file)
      |  Commons API: author, licence, licence link, page link
      v
  licence allowed?  (public domain, CC0, CC BY, CC BY-SA)
      |  yes: download a version 960 pixels wide
      v
  public/images/species/<id>.jpg  +  record in content/credits.json
```

- The photos and `credits.json` are committed to the repository. A build therefore needs no network, and a photo cannot change or vanish unnoticed.
- The script is safe to re-run: it skips species that already have a photo unless asked to refresh one.
- The script sends a generic client name in its User-Agent header, as Wikimedia asks of automated clients, and no personal details.
- Every photo is looked at by a person. A development-only contact-sheet screen shows all photos with their names, so a wrong species, a drawing, a skull or a museum specimen is caught and replaced through the override field.
- **Alternatives:** loading photos from Commons at run time was rejected because the desktop app must work offline. iNaturalist was rejected as the main source because many of its photos carry non-commercial licences and its coverage of licence data per photo is less uniform; it remains a fallback for species with no usable Commons photo.

Photos are shown with a fixed aspect ratio and `object-fit: cover`, lazy loading in the atlas, and explicit width and height so the layout does not jump.

### 9. Electron with a minimal, locked-down main process

The Electron main process creates one window and loads the built `index.html` from the package with `loadFile`. Vite is configured with a relative base path so the same build works from a file and from a web server.

- The window runs with context isolation and the sandbox on, and Node integration off. A minimal preload script exposes one function through `contextBridge`, `window.biomiDesktop.setTheme(choice)`, which sends the theme choice ("system", "light" or "dark") over one IPC (inter-process communication) channel so the main process can set `nativeTheme.themeSource`. The main process accepts only those three values. The page calls the function only when it exists, so the web app is unaffected. Nothing else from the system is exposed.
- A Content Security Policy in `index.html` allows only the app's own files.
- Requests to open a new window are passed to the system browser if they are `https` links and denied otherwise. Navigation of the app's own window away from its files is blocked.
- The application menu is reduced to the standard Mac items with local-language labels where Electron allows it.

For development, `npm run electron:dev` starts the Vite server and opens Electron pointing at it.

### 10. Packaging with electron-builder, ad-hoc signed

electron-builder produces a `.dmg` with the usual drag-to-Applications layout. The app id is `me.biomi.app` and the product name is "Biomi".

- **Signing:** the build uses an ad-hoc signature, because Apple Silicon refuses to run code with no signature at all. Notarization is off. The exact configuration keys are to be confirmed against the current electron-builder documentation during implementation, since they have changed between major versions.
- **Processor types:** the first choice is one universal app. If the universal merge does not work with ad-hoc signing, the fallback is two disk images, one for Apple Silicon and one for Intel, and the spec's requirement is still met.
- **First launch:** a copy that was downloaded or sent through a messaging app is quarantined by macOS and must be approved once in System Settings → Privacy & Security. A copy built on the same Mac, or moved on a USB stick, is normally not quarantined. The README explains both cases.
- **Alternative:** Electron Forge was considered. electron-builder was chosen because its disk-image and universal-build settings are a few lines of configuration in `package.json`.

The app icon is drawn as an SVG in the repository and converted to the Mac icon format by a script, so it can be regenerated.

### 11. Scripts

| Script | What it does |
|---|---|
| `dev` | Starts the web app with live reload |
| `build` | Runs the content check and type check, then builds the web app into `dist/` |
| `preview` | Serves the built web app locally |
| `electron:dev` | Starts the web app and opens it in Electron |
| `electron:build` | Builds the web app and packages the Mac disk image into `release/` |
| `test` | Runs the unit and component tests once |
| `test:watch` | Runs the tests on every change |
| `typecheck` | Checks types without building |
| `lint` | Checks code style |
| `format` | Rewrites files to the agreed formatting |
| `content:check` | Verifies the content rules of decision 6 |
| `content:images` | Fetches missing photos and their credits (decision 8) |
| `icons` | Regenerates the app icon files from the SVG |
| `check` | Runs `typecheck`, `lint`, `content:check` and `test` together |

### 12. Testing

- **Unit tests (Vitest):** the round-drawing function, the quiz reducer, progress storage, theme resolution, and the content check itself against small broken samples.
- **Component tests (React Testing Library):** a question from display to feedback to the next question, with the keyboard only; the wrong-answer and right-answer markings including icon and word; the atlas path from biome to species and back; automated accessibility checks with axe on each screen.
- **Manual checks, listed in the README:** both themes, a 360-pixel window, a round with the network off in the packaged app, opening the disk image and installing, and a link opening in the system browser.

## Risks / Trade-offs

- **A wrong biome assignment or a factual error in an explanation** → Every assignment carries a recorded source; boundary cases follow the written rulings in decision 7; the content is written biome by biome so each batch can be reviewed before the next.
- **A photo shows the wrong species or a poor subject** → The contact-sheet review in decision 8, with a manual override per species.
- **A species has no photo under an allowed licence** → Fall back to iNaturalist photos with an allowed licence; failing that, replace the species.
- **A local name is not established or is wrong in ijekavian** → Prefer species with established names, always show the scientific name, and keep all names in data files where the user, a native speaker, can correct them.
- **Fewer than 20 defensible species in a biome** → The spec allows a documented shortfall; the round logic does not assume 20 per biome.
- **The automatic language check is shallow** → It catches Cyrillic and a short list of ekavian forms only. The user's reading of the texts is the real check.
- **The ad-hoc signed app is blocked on first launch** → Documented approval steps; building on the target Mac avoids the block.
- **Universal build fails with ad-hoc signing** → Fall back to two disk images.
- **Repository and app size grow by about 35 MB of photos** → Accepted; photos are limited to 960 pixels wide.
- **The biome names may differ from the pupil's textbook** → Names live in `content/biomes.json` and can be changed in one place once the textbook wording is known.

## Open Questions

- The exact biome names and order used in the pupil's textbook. If the user supplies them, only labels in `content/biomes.json` change.
