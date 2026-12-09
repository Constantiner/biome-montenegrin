# app-experience Specification

## Purpose

Sets the qualities every screen of the app shares: its language, its light and dark appearance, its usability for all pupils including those who use a keyboard or cannot tell red from green, and its independence from the network.

## Requirements

### Requirement: Ijekavian Montenegrin/Serbian in Latin script
All text the pupil sees SHALL be in the ijekavian standard, in Latin script, using the terms of the Montenegrin subject programme for biology (for example "kopneni biomi", "vodeni biomi", "vječnozelena"). The only exceptions SHALL be Latin scientific names, the names of photo authors and the names of licences.

#### Scenario: No foreign-language interface text
- **WHEN** any screen is displayed
- **THEN** every label, button, message and explanation is in ijekavian Latin script

#### Scenario: No Cyrillic and no ekavian forms
- **WHEN** the app's text is checked
- **THEN** it contains no Cyrillic letters and no ekavian forms such as "reka" or "vreme"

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
Every action SHALL be possible with the keyboard alone, and the element that has focus SHALL be clearly visible. During a question, the pupil SHALL be able to choose a biome and move to the next question with the keyboard.

#### Scenario: A round without the mouse
- **WHEN** the pupil uses only the keyboard
- **THEN** a whole round can be started, answered and finished

#### Scenario: Enter moves on
- **WHEN** an answer has been given and the pupil presses Enter
- **THEN** the next question is shown

### Requirement: Screen reader support
Photos SHALL have a text alternative, controls SHALL have names, and the result of an answer SHALL be announced to assistive technology. During an unanswered question the text alternative of the photo SHALL NOT reveal the biome.

#### Scenario: Answer is announced
- **WHEN** the pupil answers a question while using a screen reader
- **THEN** the screen reader announces whether the answer was right and which biome is correct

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
