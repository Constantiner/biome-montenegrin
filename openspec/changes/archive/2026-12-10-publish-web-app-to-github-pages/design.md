# Design

## Context

See `proposal.md` for the motivation. What was checked before this design:

- `npm run build` produces `dist/`: one HTML file, one script, one stylesheet, the icon and 270 photos. `vite.config.ts` sets `base: './'`, photo addresses are built as `./images/species/<id>.jpg`, and screens are chosen by the part of the address after `#`. Served by a plain file server under `/biome-montenegrin/`, the app loaded with no console errors and no request outside its origin, and a reload at `#/atlas/tundra/vuk` showed the same screen.
- Progress, settings and theme are kept in the browser's `localStorage` under keys that start with `biomi.`. After learning one species and reloading, the start screen showed "Osnovno: 1 od 78".
- The Content Security Policy is written into the built HTML as a `<meta>` element, so it applies on any host.
- The Mac app loads `dist/index.html` from disk in Electron's default session, which is stored on disk. Nothing in this change touches `electron/` or `electron-builder.yml`. That progress survives a restart of the packaged app has not yet been confirmed by running it.
- The repository `Constantiner/biome-montenegrin` is public, GitHub Pages is not enabled yet, and the only workflow is `copilot-setup-steps.yml`. Photo file names are all lower case, so the case-sensitive file system of the hosting does not change which photos load.
- `package.json` asks for Node 22.12 or newer and has a `package-lock.json`.

## Goals / Non-Goals

**Goals:**

- One workflow file; no new npm script, dependency or build setting.
- The published files are exactly `dist/` from `npm run build`, the same output the Mac app packages.
- A broken commit never replaces a working site.

**Non-Goals:**

- Smaller photos, caching rules, a service worker or an installable web app.
- Preview sites for branches or pull requests.
- Building or releasing the Mac disk image in continuous integration.
- A custom domain.
- Moving progress between the web app and the Mac app, or protecting it against a browser clearing site data.

## Decisions

### 1. Publish with the Pages artifact actions, not a `gh-pages` branch

The workflow uploads `dist/` with `actions/upload-pages-artifact` and publishes it with `actions/deploy-pages`. The repository's Pages source is set to "GitHub Actions".

*Why:* nothing built is committed, so 61 MB of photos are not copied into the history on every publish, and no workflow needs permission to write to the repository. The files are served as uploaded, with no Jekyll processing.

*Alternative considered:* pushing `dist/` to a `gh-pages` branch. Rejected: it needs `contents: write`, grows the repository with every photo change, and has an agent-written workflow making commits, which is at odds with the Git rule in `AGENTS.md`.

The action versions are taken from each action's current documentation when the workflow is written, not from memory.

### 2. Two jobs: `build` with read-only permissions, `deploy` with the Pages permissions

```
push to main / manual start
        |
        v
  build   (contents: read)
    npm ci  ->  npm run check  ->  npm run build  ->  relative-address guard  ->  upload dist/
        |
        v
  deploy  (pages: write, id-token: write; environment "github-pages")
    deploy-pages  ->  prints the public address
```

*Why:* the code that runs project scripts and third-party packages gets no permission beyond reading the repository; only the small publishing job can change the site. `deploy` needs `build`, so a failed check or build publishes nothing.

### 3. The checks are the project's own scripts

The build job runs `npm run check` (types, lint, content check, tests) and then `npm run build` (content check, types, Vite build). `npm run format:check` is not part of it: formatting is not a reason to hold back a content fix from pupils.

*Alternative considered:* only `npm run build`. Rejected: the tests take seconds, and they are what protects the quiz logic.

### 4. Node from `package.json`, Electron's binary not downloaded

`actions/setup-node` reads the version from a new `.nvmrc` file holding `22`, with the npm cache turned on. `npm ci` runs with `ELECTRON_SKIP_BINARY_DOWNLOAD=1`, because the web build does not start Electron and the download is over 100 MB.

*Alternative considered:* `node-version-file: package.json`. It reads the `engines` range `>=22.12.0`, which would pick the newest Node at any time; a pinned major version is more predictable.

### 5. A guard for relative addresses, in the workflow

After the build, a step fails the job if `dist/index.html` contains `src="/`, `href="/` or the built stylesheet contains `url(/`. This is the one property that works locally at the root of a dev server and breaks only under the repository's sub-path.

*Alternative considered:* a unit test. Rejected: it would have to run the production build inside the test run; a three-line check on the real output is simpler and tests the actual files.

### 6. One publish at a time, the newest wins

`concurrency: { group: pages, cancel-in-progress: false }`: a publish that has started finishes, and a newer push queues behind it, so the site never ends in a half-published state.

### 7. Enabling Pages is a one-time step by the owner

The owner sets the source to "GitHub Actions" in the repository settings (Settings → Pages), or approves the equivalent `gh api` call during apply. The workflow does not try to enable Pages itself, since that needs a token with administration rights.

## Risks / Trade-offs

- [The first run fails because Pages is not enabled] → Enabling it is a task before the first push; the README names the setting.
- [A test passes on macOS and fails on Linux] → The first workflow run is that check; the tests use jsdom and no platform-specific paths. A failure blocks publishing and changes nothing for pupils.
- [Safari deletes a site's stored data after seven days without a visit, so a pupil's progress on the published site can disappear] → Accepted for now and stated in the README; the Mac app is not affected. An export of progress would be a separate change.
- [Photos up to 1 MB load slowly on mobile data] → Out of scope by decision; a later change.
- [Every push to `main` is public within minutes, including a mistake in the content] → The content check and tests gate publishing; a wrong fact that passes them is fixed by the next push.
- [All project sites of the account share one origin and therefore one `localStorage`] → All keys start with `biomi.`; no other site of the account uses them.

## Migration Plan

1. Add the workflow and the documentation (no effect until pushed).
2. The owner enables Pages with the "GitHub Actions" source.
3. The owner pushes to `main`; the first run publishes the site.
4. Rollback: disable the workflow or Pages in the repository settings; nothing in the app depends on being published.
