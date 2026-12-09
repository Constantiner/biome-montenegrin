# Agent instructions

Biomi is a biome quiz and atlas for 9th-grade pupils in Montenegro, built as a React web app and an Electron Mac app.

## Language

The pupils are the only audience that reads Montenegrin. Everything else is written in English.

**Montenegrin (ijekavian, Latin script)** is used only for content the pupils see:

- interface texts in `src/texts.ts`;
- biome and species content in `content/` (names, descriptions, regional names, explanations);
- the desktop app's menu and About panel labels in `electron/main.cjs`;
- the page's `lang`, title and meta description in `index.html`;
- values written into `content/credits.json` and shown to pupils (for example the fallback author text in `scripts/images/commons.ts`).

One exception: each species has its name in Russian and English (`names.ru` and `names.en` in `content/`), which the pupil sees only on pressing "Prikaži prevod". Nothing else is translated, and there are no other languages.

Rules for that content: ijekavian forms only (rijeka, mlijeko, vrijeme), never ekavian; Latin script only, never Cyrillic; the terms of the Montenegrin biology programme. `npm run content:check` enforces part of this.

**English** is used for everything else:

- all documentation: `README.md`, `docs/`, OpenSpec artifacts in `openspec/`;
- code, identifiers, comments, commit messages and pull requests;
- messages for developers: errors and output of scripts, the content check, the build, and development-only screens;
- `package.json` and build configuration metadata.

Quoting a Montenegrin interface string inside English text is fine, for example: the button "Dalje" moves to the next question. URL path segments that pupils see in the address bar (`#/atlas`, `#/izvori`) count as content.

## Git

The user alone is responsible for every Git operation: staging, committing, branching, merging, rebasing, tagging, pushing, pulling, and opening or merging pull requests. Agents do not run commands that change the repository's history, branches, index or remotes unless the user explicitly asks for that operation in the current request; approval for one operation does not cover later ones. Read-only commands (`git status`, `git diff`, `git log`, `git show`) are fine. When explicit Git instructions are given, follow exactly those and nothing more.

## Checks

Run `npm run check` before finishing a change; `npm run build` must also pass, since it stops on broken content. See `README.md` for every script and `docs/content.md` for the content rules.
