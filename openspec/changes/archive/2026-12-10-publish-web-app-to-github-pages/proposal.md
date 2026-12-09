# Proposal

## Why

The web app can only be used by someone who builds it locally. Pupils and teachers need an address they can open on any device, and the build is already a plain static site, so it can be hosted on GitHub Pages at no cost and with no server to run.

## What Changes

- Add a GitHub Actions workflow that, on every push to `main`, runs the project checks, builds the web app and publishes `dist/` to the repository's GitHub Pages site (`https://constantiner.github.io/biome-montenegrin/`). The workflow can also be started by hand.
- A failed check or a failed build publishes nothing: the site keeps showing the last good version.
- Guard the property the hosting depends on: the published build must refer to its own files with relative addresses only.
- Document the public address and the publishing process in `README.md`.
- Confirm, and record in the README's manual-check table, the two facts this change relies on but that were never written down as checked: the web app keeps learning progress between browser sessions when served from a sub-path, and the Mac app keeps it between launches.

Out of scope, by decision of the product owner: making the photos smaller or otherwise speeding up loading. That will be a later change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `desktop-packaging`: adds the requirement that the web app is published to a public address from the `main` branch, and only when the checks pass. The existing requirements (static web app that works from a sub-path, self-contained Mac app, documented scripts) do not change.

## Impact

- New file `.github/workflows/deploy-pages.yml`. No change to application code, to `vite.config.ts` or to the Electron packaging.
- `README.md`: a section with the public address and how publishing works; new rows in the manual-check table.
- Repository settings on GitHub (a one-time step by the owner): Pages enabled with "GitHub Actions" as the source.
- From then on every push to `main` changes what pupils see within a few minutes. Git operations stay with the user, as `AGENTS.md` requires.
- The published site is about 61 MB (270 photos), within the limits of GitHub Pages.
