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
