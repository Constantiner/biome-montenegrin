# Spec Delta

## ADDED Requirements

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
