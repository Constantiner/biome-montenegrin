# Biomi

A quiz and atlas of biomes and their characteristic animal species, for 9th-grade pupils (IX razred osnovne škole) in Montenegro.

- **Quiz:** the app shows an animal (photo, local name and scientific name), and the pupil picks its biome from the full list of twelve. After each answer the pupil sees whether it was right and a short explanation of how the animal is adapted to its habitat. A round has 10 or 20 questions, as the pupil chooses; animals answered wrongly are asked once more at the end.
- **Atlas:** a description of every biome, its regional names (steppe, prairie, pampas…) and all of its animals, with no scoring.
- **Sources:** where the facts come from and who took each photo.

Everything the pupils read is in Montenegrin (ijekavian, Latin script); the list of biomes follows the Montenegrin 9th-grade biology programme. The rest of the repository, including this file, is in English (see [AGENTS.md](AGENTS.md)). All photos and texts are bundled with the app; the Mac app works offline.

The same code builds two forms of the app: a **web app** for the browser and a **Mac app** installed from a disk image (DMG, `.dmg`).

## Web app

The web app is public at **https://constantiner.github.io/biome-montenegrin/**. It opens in any current browser, on a computer, tablet or phone, with nothing to install.

### How it is published

Every push to `main` publishes the site through the GitHub Actions workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):

1. It runs `npm run check` (types, lint, content rules, tests) and `npm run build`, and checks that the build refers to its own files with relative addresses only.
2. If all of that passes, it publishes `dist/` to GitHub Pages; the new version is online within a few minutes.
3. If anything fails, nothing is published and the site keeps showing the last good version.

The result of each run is in the repository's **Actions** tab, under "Publish web app"; a successful run shows the address. The same page has a **Run workflow** button to publish again without a new push.

One-time setup, already needed before the first publish: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.

### Progress in the browser

The browser keeps a pupil's progress and settings for this site on that device only. A private window forgets them when it closes, and Safari (on Mac, iPhone and iPad) deletes a site's stored data after seven days of using Safari without visiting that site. The Mac app keeps progress until it is reset in the app.

## Installing the Mac app

1. Open `Biomi-1.0.0-universal.dmg` (it is in `release/` after `npm run electron:build`).
2. In the window that opens, drag the **Biomi** icon onto the **Applications** folder.
3. Eject the disk image (in Finder, the ⏏ button next to "Biomi").

The app runs on Macs with Apple Silicon and with Intel processors, on macOS 13 (Ventura) or newer.

### First launch: approval in System Settings

The app is not signed with an Apple Developer ID certificate and not notarized (both need a paid Apple Developer account). It has only an ad-hoc signature, which is enough for it to run.

- **If the app was built on the same Mac** or copied over on a USB drive, it usually opens straight away, with no warning.
- **If it was downloaded from the internet, received by email or through a messaging app,** macOS marks it as downloaded and refuses to open it the first time. Then:
  1. Open **Biomi** from the Applications folder. A message says macOS cannot verify the app. Click **Done**.
  2. Open **System Settings → Privacy & Security**.
  3. Near the bottom, in the **Security** section, it says "Biomi" was blocked. Click **Open Anyway** and confirm with your password or Touch ID.
  4. In the next message, click **Open**.

  This is needed only once; afterwards the app opens normally.

## Development

### Requirements

- macOS (for the Mac app and for `npm run icons`; the web app can be developed on other systems too)
- [Node.js](https://nodejs.org/) 22.12 or newer, with npm
- No Apple Developer account and no signing certificate

### Getting started

```sh
npm install
npm run dev
```

The web app opens at the address that `npm run dev` prints (usually `http://localhost:5173/`). The first run of Electron (`npm run electron:dev`) downloads its binary, so it takes a little longer.

### Scripts

| Script                   | What it does                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `npm run dev`            | Starts the web app for development, with live reload                                            |
| `npm run build`          | Checks content and types, then builds the web app into `dist/`; stops if the content has errors |
| `npm run preview`        | Serves the built web app from `dist/` locally (run `npm run build` first)                       |
| `npm run electron:dev`   | Starts the web app for development and opens it in Electron                                     |
| `npm run electron:build` | Builds the web app and packages the Mac disk image (`.dmg`) into `release/`                     |
| `npm run test`           | Runs all tests once                                                                             |
| `npm run test:watch`     | Runs the tests on every change                                                                  |
| `npm run typecheck`      | Checks types without building                                                                   |
| `npm run lint`           | Lints the code                                                                                  |
| `npm run format`         | Reformats files in the agreed style                                                             |
| `npm run format:check`   | Checks formatting without changing files                                                        |
| `npm run content:check`  | Checks the content rules (biomes, species, photos, licences, language)                          |
| `npm run content:images` | Downloads missing photos, with author and licence details                                       |
| `npm run content:names`  | Suggests Russian and English species names from Wikidata, for review; writes nothing            |
| `npm run icons`          | Makes the app icon (`build/icon.icns`) and the browser icon from `build/icon.svg`               |
| `npm run check`          | Runs `typecheck`, `lint`, `content:check` and `test` together                                   |

The web app in `dist/` works from any plain web server, including from a subfolder of a site.

### How it is built

- React and TypeScript, built with Vite; plain CSS, no style libraries.
- Screens are chosen by the part of the address after `#` (for example `#/atlas/stepe`), so routing works when the app is loaded from a file in the Mac app, and the browser's back button works.
- Progress (which animals the pupil has learned) and the theme choice are stored only on that computer.
- The Mac app (Electron) shows only its own files; outside links (photo sources) open in the browser.
- Design decisions and colour contrast: [docs/design-notes.md](docs/design-notes.md).

## Content: adding and correcting

All content is in plain JSON (JavaScript Object Notation) files that someone who does not program can read and correct:

- `content/biomes.json`: the twelve biomes, their descriptions and regional names;
- `content/species/<biome>.json`: 20 animals per biome, each with an explanation and a source;
- `content/credits.json` and `public/images/species/`: photos and their author details (made by `npm run content:images`).

To correct a text, edit the file, then run `npm run content:check`. For a new or replaced animal, add it to the biome's file, then run `npm run content:images` (it downloads only missing photos; for a different photo, set the `commonsFile` field and add `-- --only <id> --refresh`). The format, the rules for choosing species and how sources are checked are in [docs/content.md](docs/content.md).

`npm run build` refuses to build the app if the content breaks a rule; the message names the animal and what to fix.

## Checks before handing over

Automated checks: `npm run check` and `npm run build`. Manual checks, with the result of the last pass (10 December 2026). "✓" means checked; an empty cell is waiting for a person at the computer.

| Check                                                                                                                                                                                                                                                          | Web                                                  | Mac app                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| Light and dark theme, and following the system theme                                                                                                                                                                                                           | ✓                                                    |                                                                   |
| Window 360 pixels wide: no sideways scrolling, all 12 biomes reachable                                                                                                                                                                                         | ✓                                                    |                                                                   |
| A whole round with the keyboard only (numbers, Enter)                                                                                                                                                                                                          | ✓ (and automated test)                               | ✓ (through the debugging tools)                                   |
| Screen reader (VoiceOver) announces whether the answer is right and which biome is                                                                                                                                                                             | announcement tested                                  |                                                                   |
| Progress kept after closing and reopening (web: served from the sub-path `/biome-montenegrin/`, browser closed and reopened; Mac: packaged app quit and started again)                                                                                         | ✓                                                    | ✓ (driven through the debugging port, not by hand)                |
| Published site (https://constantiner.github.io/biome-montenegrin/): workflow passed on Node 22, a round and photos work, reload at `#/atlas/stepe` keeps the screen, progress kept after closing and reopening the browser, no requests to other sites         | ✓                                                    | –                                                                 |
| Works offline (Wi-Fi off)                                                                                                                                                                                                                                      | –                                                    | no requests outside the app; not tried with Wi-Fi off             |
| No requests to other sites during a round and an atlas visit                                                                                                                                                                                                   | ✓                                                    | ✓                                                                 |
| Multi-biome questions: checkboxes, "Provjeri", "Skoro!", "glavni biom", light and dark, 360 pixels and desktop                                                                                                                                                 | ✓                                                    |                                                                   |
| Round with all biomes (mouse): both kinds of question, at most 8 multi-biome, "Skoro!" and wrong answers repeated at the end                                                                                                                                   | ✓ (4 multi-biome)                                    |                                                                   |
| Round narrowed to one biome (keyboard events): only its species, cap of 8 holds, "Skoro!" repeated                                                                                                                                                             | ✓ (8 multi-biome)                                    |                                                                   |
| Screen reader (VoiceOver) reads the checkboxes, the hint "Živi u N bioma" and the "Skoro!" announcement                                                                                                                                                        | announcement tested                                  |                                                                   |
| Round of 10 at "Osnovno" (keyboard events): only core species, at most 2 reverse questions, one right option each, repeats in the same form                                                                                                                    | ✓ (2 reverse)                                        |                                                                   |
| Round of 20 at "Sve" (keyboard events): level and length remembered, at most 4 reverse questions                                                                                                                                                               | ✓ (4 reverse)                                        |                                                                   |
| "Prikaži prevod": hidden at the start of every question and species, both names shown with no labels                                                                                                                                                           | ✓                                                    |                                                                   |
| "Upoznaj životinje" from the start screen (Tundra and Tajga) and from the steppe page: order, position, arrows and buttons, focus on the name, back button, "Počni kviz" at the end, progress unchanged                                                        | ✓ (mouse and keyboard events)                        |                                                                   |
| Photo cards, level choice, badge and "Upoznaj" card: light and dark, 360 pixels and desktop                                                                                                                                                                    | ✓                                                    |                                                                   |
| Screen reader (VoiceOver) reads the reverse question, the four cards, the revealed names in Russian and English voices, and the new name in "Upoznaj"                                                                                                          | announcement tested                                  |                                                                   |
| Photo lightbox: opens from a photo and from a card's corner button without changing the address; focus stays inside; arrow keys and buttons step; Escape and a press outside close it; focus returns to the button of the photo shown last; no policy warnings | ✓ (built app, keyboard and mouse events)             | ✓ (driven through the debugging port, not by hand)                |
| Lightbox: the round cross in the top right corner closes it and has focus on opening, and shows on light and dark photos; the Russian and English names appear only when revealed on the page, with no "Prikaži prevod" button in the lightbox                 | ✓ (built app, 360 pixels dark and 1280 pixels light) | not checked yet                                                   |
| Photo framing: crop positions applied under the Content Security Policy; lightbox fits a tall, a wide and a small photo at 360 pixels and desktop, light and dark                                                                                              | ✓                                                    | crop position ✓                                                   |
| Screen reader (VoiceOver) reads the lightbox name, the enlarge buttons and the new name when stepping                                                                                                                                                          | live region tested                                   |                                                                   |
| Install from the disk image and first launch                                                                                                                                                                                                                   | –                                                    | disk image contents ✓; dragging and approval not tried            |
| Runs on Apple Silicon and on Intel                                                                                                                                                                                                                             | –                                                    | ✓ (Intel slice under Rosetta)                                     |
| A photo source link opens in the browser                                                                                                                                                                                                                       |                                                      | leaving the window is blocked ✓; opening in the browser not tried |
| Icon in the Dock and in the Applications folder                                                                                                                                                                                                                | –                                                    |                                                                   |

## Licence

The code and texts are released under the [MIT License](LICENSE). The photos are not covered by it: each keeps its own free licence (public domain, CC0, CC BY or CC BY-SA, that is Creative Commons), with its author and source listed in `content/credits.json` and on the app's "Izvori" screen.
