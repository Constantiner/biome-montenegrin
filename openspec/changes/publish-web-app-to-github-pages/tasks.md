# Tasks

## 1. Confirm what publishing relies on

- [x] 1.1 Build the web app (`npm run build`), serve `dist/` with a plain file server under the sub-path `/biome-montenegrin/`, and in a browser learn one species, reload at `#/atlas/tundra/vuk`, and return to the start; verify the wolf's page shows after the reload, the learned count is kept, the console has no errors and no request leaves the origin
- [x] 1.2 Build the Mac app (`npm run electron:build`), start the packaged app, learn one species, quit, start it again; verify the start screen still counts that species as learned (through the debugging tools if no person is at the computer, and say which)
- [x] 1.3 Add two rows to the manual-check table in `README.md` with the results of 1.1 and 1.2 ("Progress kept after closing and reopening", web from a sub-path and Mac app); verify `scripts/readme-scripts.test.ts` passes

## 2. Publishing workflow

- [x] 2.1 Add `.nvmrc` with the Node major version `22`; verify it satisfies the `engines` range in `package.json`
- [x] 2.2 Look up the current major versions of `actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact` and `actions/deploy-pages` in their documentation; verify each version used in the workflow matches what its README recommends
- [x] 2.3 Write `.github/workflows/deploy-pages.yml`: triggers `push` to `main` and `workflow_dispatch`; job `build` with `contents: read` running `npm ci` (with `ELECTRON_SKIP_BINARY_DOWNLOAD=1`), `npm run check`, `npm run build` and the upload of `dist/`; job `deploy` that needs `build`, with `pages: write` and `id-token: write`, the `github-pages` environment and the concurrency group; verify the file parses as YAML and `npm run format:check` passes
- [x] 2.4 Add the relative-address guard step after the build (fails on `src="/` or `href="/` in `dist/index.html` and on `url(/` in the built stylesheet); verify by running the same commands locally: they pass on the real build and fail on a copy of `index.html` with one address changed to start with `/`
- [x] 2.5 Run the build job's commands locally in a clean checkout with `ELECTRON_SKIP_BINARY_DOWNLOAD=1` (`npm ci`, `npm run check`, `npm run build`); verify all pass without the Electron binary

## 3. Documentation

- [x] 3.1 Add a section to `README.md` with the public address, that every push to `main` publishes after the checks pass, where to see the result (the Actions tab), the one-time Pages setting, and the note that a browser may clear progress stored on the site while the Mac app keeps it; verify the links and the address are correct
- [x] 3.2 Correct the README introduction where it still says a round has 20 questions; verify it matches the quiz spec (10 or 20)

## 4. First publish

- [x] 4.1 Ask the owner to set the Pages source to "GitHub Actions" (or to approve the `gh api` call that does it); verify `gh api repos/Constantiner/biome-montenegrin/pages` reports `build_type` `workflow`
- [ ] 4.2 After the owner commits and pushes to `main`, watch the workflow run; verify both jobs succeed and the run prints the public address
- [ ] 4.3 Open the public address; verify a round can be started, a photo and an atlas page load, a reload at an inner address keeps the screen, progress is kept after closing and reopening the page, and no request leaves the site
- [ ] 4.4 Record the result of 4.3 in the README's manual-check table and set the repository's website field to the public address if the owner agrees; verify the table row is filled

## Workflow follow-up

- Archive the change after the first publish is confirmed.
