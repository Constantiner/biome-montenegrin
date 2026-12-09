# Tasks

## 1. Project setup

- [x] 1.1 Create the Vite + React + TypeScript project in the repository root with a relative base path, and verify `npm run dev` serves a page and `npm run build` writes `dist/`
- [x] 1.2 Add ESLint, Prettier, Vitest, React Testing Library and an axe matcher, with the scripts `test`, `test:watch`, `typecheck`, `lint`, `format` and `check`, and verify `npm run check` passes on the empty project
- [x] 1.3 Add `.gitignore` (dependencies, `dist/`, `release/`) and a README skeleton that lists every script from design decision 11, and verify each listed script name exists in `package.json`

## 2. Content model and content check

- [x] 2.1 Define the TypeScript types for biome, regional name, species and photo credit, and the typed loader for the `content/` files, and verify `npm run typecheck` passes
- [x] 2.2 Write `content/biomes.json` with the twelve biomes, their groups, order, regional names with regions and descriptions in ijekavian, and verify a unit test confirms the ids, order and groups match the `biome-catalog` spec
- [x] 2.3 Implement `npm run content:check` with every rule of design decision 6, including the Cyrillic and ekavian checks and the documented-exceptions file, and verify unit tests feed it one broken sample per rule and each is rejected with a message naming the entry
- [x] 2.4 Wire the content check into `npm run build`, and verify the build stops when a species file refers to a missing photo
- [x] 2.5 Document the content file format and the curation rules in `docs/content.md`, and verify the documented example entry passes `content:check`

## 3. Photo pipeline

- [x] 3.1 Confirm the current Wikidata and Wikimedia Commons API calls for taxon lookup, image property and licence metadata, then implement `npm run content:images` as in design decision 8 (allowed-licence filter, 960-pixel download, `credits.json`, skip existing, override field, generic User-Agent), and verify it fetches a photo and a complete credit record for three test species
- [x] 3.2 Add unit tests for the licence filter and the credit-record parsing using saved API responses, and verify a non-commercial licence is rejected
- [x] 3.3 Build the development-only contact-sheet screen showing every photo with its local and scientific name, and verify it is absent from the production build

## 4. Species content

- [x] 4.1 Write the 20 species for Tundra and Tajga (names, explanation, Montenegro flag, habitat source link) following design decision 7, fetch and review their photos on the contact sheet, and verify `content:check` passes for both biomes
- [x] 4.2 Do the same for Listopadne šume umjerenog pojasa and Stepe, with the regional grasslands represented, and verify `content:check` passes for both
- [x] 4.3 Do the same for Mediteranska vječnozelena vegetacija and Pustinje i polupustinje, recording any shortfall with its reason in the exceptions file, and verify `content:check` passes for both
- [x] 4.4 Do the same for Savane and Tropske kišne šume, and verify `content:check` passes for both
- [x] 4.5 Do the same for Visokoplaninski biom and Polarne oblasti, applying the boundary rulings of design decision 7, and verify `content:check` passes for both
- [x] 4.6 Do the same for Mora i okeani and Kopnene vode, and verify `content:check` passes for both
- [x] 4.7 Review the whole catalog for duplicates across biomes, generalists that slipped in, and consistency of names and style, and verify `content:check` passes for all twelve biomes with every photo reviewed on the contact sheet

## 5. App frame, texts and themes

- [x] 5.1 Create `src/texts.ts` with all interface texts in ijekavian and the hash-address screen hook, and verify a test navigates between the start, quiz, atlas and information addresses
- [x] 5.2 Implement the theme tokens, the pre-paint script and the three-way theme switch ("Sistem", "Svijetla", "Tamna") stored on the device, and verify tests cover the system default, a system change while open, and a remembered manual choice
- [x] 5.3 Build the page frame (header with navigation between quiz and atlas, theme switch, responsive layout from 360 pixels, visible focus, reduced-motion handling), and verify the axe check passes and nothing scrolls sideways at 360 pixels
- [x] 5.4 Check the answer colours and body text in both themes against a 4.5 to 1 contrast ratio, and record the measured values in `docs/design-notes.md`

## 6. Quiz

- [x] 6.1 Implement the round-drawing function (chosen biomes, unlearned species first, 20 without repeats, injected randomness), and verify unit tests cover the default round, a narrowed round, preference for unlearned species and a pool smaller than 20
- [x] 6.2 Implement the quiz reducer (asking, answered, repeating missed species once, results; answers final; repeats do not change the score), and verify unit tests cover every transition in the `biome-quiz` spec
- [x] 6.3 Implement progress storage under a versioned key with defensive reading and reset, and verify unit tests cover a restart, corrupted data and reset
- [x] 6.4 Build the grouped biome picker (three groups, fixed order, regional names visible, number-key and arrow-key use, 44-pixel targets), and verify a component test selects a biome with the keyboard alone
- [x] 6.5 Build the question screen (photo with a neutral text alternative, both names, picker, progress), the feedback (red with cross and "Netačno", green with check and "Tačno", congratulation, announcement to screen readers), the explanation with photo credit and the Montenegro mark, and "Dalje" on Enter, and verify component tests cover a right answer, a wrong answer, a locked second choice and the photo placeholder
- [x] 6.6 Build the start screen (biome selection for the round, learned count, reset with confirmation) and the results screen (first-attempt score, missed species with correct biomes, new round), and verify a component test plays a full round with the keyboard only

## 7. Atlas and information pages

- [x] 7.1 Build the atlas biome list and the biome page (description, regional names with regions, species grid with lazy-loaded photos), and verify a component test opens a biome and sees its 20 species
- [x] 7.2 Build the species page (large photo, names, biome, explanation, Montenegro mark, credit) with return to the same place in the biome, and verify the browser back button and the close control both return to the biome
- [x] 7.3 Keep the round in progress when the pupil visits the atlas, and verify a component test leaves at question 7 and returns to question 7 with the same score
- [x] 7.4 Build the pages "Izvori" and "Fotografije i licence" from the content files, and verify every species appears in the credits list with author, licence and source link

## 8. Desktop app and packaging

- [x] 8.1 Add the Electron main process as in design decision 9 (single window, `loadFile`, sandbox and context isolation, Content Security Policy, outside links to the system browser, blocked navigation, `nativeTheme` following the theme choice) with `npm run electron:dev`, and verify the app opens, an outside link opens in the browser and the window does not navigate away
- [ ] 8.2 Draw the app icon as an SVG, add the `icons` script that produces the Mac icon file, and verify the icon shows in the Dock in development
- [x] 8.3 Check the current electron-builder documentation for ad-hoc signing, universal builds and disk-image layout, then configure `npm run electron:build` (product name "Biomi", drag-to-Applications disk image, ad-hoc signature, no notarization), and verify the build finishes on a Mac with no signing certificate and writes a `.dmg` into `release/`
- [x] 8.4 Install from the disk image and run the app with the network off, and verify a full round and an atlas visit work with all photos shown; if the universal build fails, switch to separate Apple Silicon and Intel disk images and verify both are produced
- [x] 8.5 Complete the README: what the app is, requirements, every script, how to install the `.dmg`, the first-launch approval in System Settings → Privacy & Security, and how to add or correct content, and verify each documented command runs as written

## 9. Final integration checks

- [x] 9.1 Run `npm run check` and `npm run build`, serve the build with `npm run preview`, and verify a full round and an atlas visit work in the browser with no request to any other site in the network panel
- [ ] 9.2 Walk through the manual checklist from design decision 12 in the web app and the installed desktop app (both themes, 360-pixel window, keyboard-only round, screen reader announcement of an answer), and record the result in the README's checklist
- [x] 9.3 Run `openspec validate add-biome-quiz-app --strict` and verify it passes, then compare each spec scenario against the finished app and list any that are not met

## Workflow follow-up

- Archive the change after the user has reviewed the app and the content.
