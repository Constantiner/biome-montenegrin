# app-experience Specification

## Purpose

Sets the qualities every screen of the app shares: its language, its light and dark appearance, its usability for all pupils including those who use a keyboard or cannot tell red from green, and its independence from the network.

## Requirements

### Requirement: Ijekavian Montenegrin/Serbian in Latin script
All text the pupil sees SHALL be in the ijekavian standard, in Latin script, using the terms of the Montenegrin subject programme for biology (for example "kopneni biomi", "vodeni biomi", "vječnozelena"). The only exceptions SHALL be Latin scientific names, the names of photo authors, the names of licences, and the Russian and English names of species, which are shown only when the pupil asks for them.

#### Scenario: No foreign-language interface text
- **WHEN** any screen is displayed and no translation has been asked for
- **THEN** every label, button, message and explanation is in ijekavian Latin script

#### Scenario: No Cyrillic and no ekavian forms
- **WHEN** the app's text is checked
- **THEN** it contains no Cyrillic letters outside the Russian species names, and no ekavian forms such as "reka" or "vreme"

#### Scenario: Only species names are translated
- **WHEN** the pupil reveals a translation
- **THEN** only the species name appears in Russian and English, and every other text stays as it was

### Requirement: Light and dark themes follow the system
The app SHALL have a light and a dark theme. By default it SHALL use the theme the operating system is set to, and SHALL change when the system setting changes.

#### Scenario: System is dark
- **WHEN** the pupil opens the app for the first time on a system set to dark appearance
- **THEN** the app is shown in the dark theme

#### Scenario: System changes while the app is open
- **WHEN** the system switches from light to dark and the app is set to follow the system
- **THEN** the app switches to the dark theme without a restart

### Requirement: The pupil can override the theme
The app SHALL offer three theme choices: "Sistem", "Svijetla" and "Tamna". The choice SHALL be remembered on the device.

#### Scenario: Manual choice is kept
- **WHEN** the pupil chooses "Tamna", closes the app and opens it again
- **THEN** the app is in the dark theme whatever the system setting is

### Requirement: Meaning never depends on colour alone
Right and wrong answers SHALL be marked with an icon and a word as well as a colour.

#### Scenario: Colour-blind pupil
- **WHEN** an answer is marked and the screen is viewed without colour
- **THEN** the correct and the wrong biome can still be told apart by their icons and words

### Requirement: Readable contrast in both themes
Text and the answer markings SHALL meet the contrast level AA of WCAG (Web Content Accessibility Guidelines) 2.2 in both themes.

#### Scenario: Contrast check
- **WHEN** the screens are checked for contrast in the light and in the dark theme
- **THEN** body text has a contrast ratio of at least 4.5 to 1 against its background

### Requirement: Full keyboard use
Every action SHALL be possible with the keyboard alone, and the element that has focus SHALL be clearly visible. During a question, the pupil SHALL be able to choose a biome and move to the next question with the keyboard. In a multi-biome question the biome keys SHALL tick and untick biomes, and Enter SHALL check the answer once at least one biome is ticked.

#### Scenario: A round without the mouse
- **WHEN** the pupil uses only the keyboard
- **THEN** a whole round, with single-biome and multi-biome questions, can be started, answered and finished

#### Scenario: Enter moves on
- **WHEN** an answer has been given and the pupil presses Enter
- **THEN** the next question is shown

#### Scenario: Keys tick biomes in a multi-biome question
- **WHEN** a multi-biome question is open and the pupil presses 1 and then 2
- **THEN** the first and second biomes are ticked and the answer is not yet checked

#### Scenario: Enter checks, then moves on
- **WHEN** a multi-biome question has ticked biomes and the pupil presses Enter twice
- **THEN** the first press checks the answer and shows the feedback, and the second press shows the next question

#### Scenario: A held key does not skip the feedback
- **WHEN** the pupil holds Enter down on a multi-biome question with ticked biomes
- **THEN** the answer is checked once and the app stays on the feedback until Enter is pressed again

### Requirement: Screen reader support
Photos SHALL have a text alternative, controls SHALL have names, and the result of an answer SHALL be announced to assistive technology. During an unanswered question the text alternative of the photo SHALL NOT reveal the biome. For a multi-biome question the announcement SHALL give the outcome, the correct biomes and the primary biome when there is one.

#### Scenario: Answer is announced
- **WHEN** the pupil answers a question while using a screen reader
- **THEN** the screen reader announces whether the answer was right and which biome is correct

#### Scenario: Multi-biome answer is announced
- **WHEN** the pupil checks a multi-biome answer while using a screen reader
- **THEN** the screen reader announces "Tačno", "Skoro" or "Netačno", then all correct biomes, and names the primary biome when there is one

#### Scenario: Question kind is announced
- **WHEN** a multi-biome question starts
- **THEN** the screen reader user hears that several biomes are to be ticked and how many

### Requirement: Usable from phone to desktop width
The layout SHALL adapt to window widths from 360 pixels upward without horizontal scrolling, and touch targets SHALL be at least 44 by 44 pixels.

#### Scenario: Narrow window
- **WHEN** the app is shown in a window 360 pixels wide
- **THEN** the photo, the name and all twelve biomes can be reached without scrolling sideways

### Requirement: Reduced motion is respected
When the system asks for reduced motion, the app SHALL not play animations beyond simple fades.

#### Scenario: Reduced motion is on
- **WHEN** the system setting for reduced motion is on and an answer is marked
- **THEN** the marking appears without movement

### Requirement: Works without a network
The desktop app SHALL never need a network connection. Neither the desktop app nor the web app SHALL make requests to any server other than the one the web app is served from.

#### Scenario: Offline desktop app
- **WHEN** the desktop app is opened on a computer with no network connection
- **THEN** all photos and texts are shown and a full round can be played

#### Scenario: No outside requests
- **WHEN** the web app is used through a full round and an atlas visit
- **THEN** the browser makes no request to any other site

### Requirement: Photo credits are visible
Wherever a photo is shown outside an unanswered question, its author and licence SHALL be shown with it. The app SHALL also have a page listing the credits of all photos with links to their sources.

#### Scenario: Credit after answering
- **WHEN** the pupil has answered a question
- **THEN** the author and licence of the photo are shown

#### Scenario: Credits page
- **WHEN** the pupil opens the page "Fotografije i licence"
- **THEN** every photo's species, author, licence and source link are listed

### Requirement: A missing photo does not break a screen
If a photo cannot be displayed, the app SHALL show a placeholder with the species name and keep the screen usable.

#### Scenario: Photo fails to load
- **WHEN** the photo of a species cannot be displayed during a question
- **THEN** a placeholder is shown and the pupil can still answer
