# desktop-packaging Specification

## Purpose

Makes the app available in two forms from one code base: a web app that runs in a browser, and a self-contained Mac desktop app that installs in the usual way, with documented commands to run, check and build both.

## Requirements

### Requirement: Runs as a web app
The project SHALL produce a static web app that can be served from any plain file server and from a sub-path of a site.

#### Scenario: Served build works
- **WHEN** the production build is served locally and opened in a current browser
- **THEN** the quiz and the atlas work, with all photos shown

### Requirement: Runs as a self-contained desktop app
The project SHALL produce a Mac desktop app that contains all code, texts and photos and needs nothing else installed.

#### Scenario: Launch on a clean Mac
- **WHEN** the app is opened on a Mac that has no developer tools installed
- **THEN** the app starts and shows the same quiz and atlas as the web app

### Requirement: Standard Mac installation
The project SHALL produce a `.dmg` disk image that shows the app next to a shortcut to the Applications folder, so that the app installs by dragging. The app SHALL run on both Apple Silicon and Intel Macs.

#### Scenario: Drag to install
- **WHEN** the disk image is opened
- **THEN** a window shows the app icon and the Applications folder, and dragging the icon installs the app

#### Scenario: Both processor types
- **WHEN** the installed app is opened on an Apple Silicon Mac or on an Intel Mac
- **THEN** it starts

### Requirement: Runs without an Apple Developer ID
The Mac build SHALL NOT require an Apple Developer account. It SHALL carry an ad-hoc signature so that it can start on Apple Silicon. The project documentation SHALL explain the one-time approval in System Settings that macOS asks for when the app arrives as a download.

#### Scenario: Build without credentials
- **WHEN** the Mac build is run on a machine with no signing certificate
- **THEN** it finishes and produces the disk image

#### Scenario: Approval is documented
- **WHEN** a reader opens the project's README
- **THEN** it explains how to approve the app in System Settings → Privacy & Security on first launch

### Requirement: The desktop app has a name and an icon
The desktop app SHALL be named "Biomi" and SHALL have its own icon in the Dock, the Applications folder and the disk image.

#### Scenario: Name and icon
- **WHEN** the app is installed and running
- **THEN** the Dock and the menu bar show "Biomi" with the app's icon

### Requirement: The desktop app is confined to its own content
The desktop app SHALL show only its bundled content. Links to outside sites, such as photo sources, SHALL open in the system's default browser, and the app's window SHALL NOT navigate to outside pages.

#### Scenario: Source link
- **WHEN** the pupil activates a photo's source link in the desktop app
- **THEN** the link opens in the default browser and the app's window stays on the app

### Requirement: Documented scripts for every routine job
The project's `package.json` SHALL provide scripts to start the web app for development, build it, preview the build, start the desktop app for development, build the Mac disk image, run the tests, check types, check code style, check the content, and fetch the photos. The README SHALL list each script and what it does.

#### Scenario: Every script is documented and runs
- **WHEN** a reader runs each script listed in the README on a Mac after installing dependencies
- **THEN** each script exists and finishes without error

### Requirement: The build fails on broken content
The content check SHALL fail, and SHALL stop a production build, when the catalog breaks a rule of the `biome-catalog` spec that can be checked automatically: a missing field, a duplicate species, a species pointing to an unknown biome, a missing photo file or missing credit data.

#### Scenario: Missing photo file
- **WHEN** a species refers to a photo file that does not exist and the production build is run
- **THEN** the build stops with a message naming the species

### Requirement: The web app is published from the main branch
The project SHALL publish the web app as a static site at a public address on GitHub Pages. Every push to the `main` branch SHALL publish the build of that commit, and the project SHALL also allow publishing to be started by hand. The published site SHALL be the same build that the Mac app packages, with no server-side logic.

#### Scenario: A push is published
- **WHEN** a commit is pushed to `main` and the checks pass
- **THEN** the public address shows the web app built from that commit, with the quiz, the atlas and all photos working

#### Scenario: Served from the repository's sub-path
- **WHEN** the published site is opened at its address, which ends in the repository's name
- **THEN** every script, style and photo loads, and reloading the page at an inner address such as `#/atlas/stepe` shows the same screen

#### Scenario: Progress is kept on the published site
- **WHEN** a pupil learns a species on the published site, closes the browser and opens the site again
- **THEN** the species still counts as learned

#### Scenario: Started by hand
- **WHEN** the owner starts the publishing workflow by hand for `main`
- **THEN** the site is built and published as after a push

### Requirement: Only a checked build is published
Publishing SHALL run the project's checks (types, code style, content rules and tests) and the production build first, and SHALL publish nothing when any of them fails. The site SHALL then keep showing the last version that was published successfully.

#### Scenario: A failing test stops publishing
- **WHEN** a commit that breaks a test is pushed to `main`
- **THEN** the workflow fails, and the public address still shows the previous version

#### Scenario: Broken content stops publishing
- **WHEN** a commit whose content breaks a rule of the content check is pushed to `main`
- **THEN** the workflow fails, and the public address still shows the previous version

#### Scenario: An absolute address stops publishing
- **WHEN** the built page refers to one of its own files with an address that starts at the root of the site
- **THEN** the workflow fails before publishing, because that file would not load from the repository's sub-path

### Requirement: The public address is documented
The project documentation SHALL give the public address of the web app and SHALL explain that a push to `main` publishes it and how to see whether publishing succeeded.

#### Scenario: Address in the documentation
- **WHEN** someone reads the README
- **THEN** they find the public address and a short description of how the site is published
