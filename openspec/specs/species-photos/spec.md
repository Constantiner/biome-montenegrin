# species-photos Specification

## Purpose

Makes sure the pupil can recognise the animal in every species photo: it defines how a photo is framed inside a layout and how the whole photo is opened in a lightbox.

## Requirements

### Requirement: Photos in a layout share one frame shape
Wherever a species photo sits in a layout (a question, a reverse question, "Upoznaj životinje", a species page, the species grid of a biome), it SHALL be shown in a frame with a width-to-height proportion of 3 to 2, whatever the proportions of the photo file. The frame SHALL have the same size for every species in the same place, so that the layout does not move from one species to the next.

#### Scenario: A tall photo in a question
- **WHEN** a question shows a species whose photo is taller than it is wide
- **THEN** the photo frame has the same size and place as for a species with a wide photo

### Requirement: Each photo has one of three framings
Every species photo SHALL be framed in one of three ways, recorded with the species in the content: a crop around the centre of the photo (the default, when nothing is recorded), a crop at a recorded position, or the whole photo. The same framing SHALL be used in every layout that shows the photo.

#### Scenario: Default framing
- **WHEN** a species records no framing
- **THEN** its photo fills the frame, cropped evenly around its centre

#### Scenario: Same framing everywhere
- **WHEN** the corsac fox records a crop at a position
- **THEN** its photo is cropped at that position in the species grid, on its species page, in "Upoznaj životinje" and in a question

### Requirement: A positioned crop starts at the animal
A crop at a recorded position SHALL fill the frame and SHALL show the part of the photo at that position: for a photo taller than the frame, the position moves the crop down from the top of the photo; for a wider photo, across from its left edge. The recorded position of a tall photo SHALL place the top of the animal (its head, ears or horns) at the top edge of the frame, with no deliberate margin above it.

#### Scenario: Head at the top edge
- **WHEN** the photo of the corsac fox, a sitting animal in a tall photo, is shown in a frame
- **THEN** the whole head is visible, the top of the ears is at the top edge of the frame, and the body fills the rest of the frame

#### Scenario: Position on a wide photo
- **WHEN** a photo much wider than the frame records a position
- **THEN** the crop is moved sideways to that position and the full height of the photo is shown

### Requirement: A whole-photo framing shows the entire photo
A photo framed as whole SHALL be shown entirely inside the frame, as large as the frame allows, without cropping. The parts of the frame that the photo does not cover SHALL be filled with a blurred, darkened copy of the same photo, not with an empty colour.

#### Scenario: A very wide photo
- **WHEN** the photo of the huchen, a long fish in a very wide photo, is framed as whole
- **THEN** the fish is visible from head to tail, and the frame above and below the photo is filled with a blurred copy of it

### Requirement: Recorded framings are checked
The content check SHALL reject a framing that is not one of the allowed values: the word for the whole photo, or a position that is a whole number from 0 to 100. It SHALL reject a position on a photo whose proportions already match the frame, because such a position has no effect.

#### Scenario: Invalid position
- **WHEN** a species records the position 140
- **THEN** the content check fails and names the species

#### Scenario: Position without effect
- **WHEN** a species whose photo is 960 by 640 pixels records a position
- **THEN** the content check fails and says the position has no effect

### Requirement: Every photo opens in a lightbox
Every species photo shown in a layout SHALL have a control that opens the photo in a lightbox covering the whole window. The lightbox SHALL show the entire photo, uncropped and in its own proportions, as large as the window allows but not enlarged beyond the size of the photo file.

#### Scenario: Whole animal in the lightbox
- **WHEN** the pupil opens the lightbox for a species whose framed photo shows only the head and upper body
- **THEN** the whole photo is shown, with the entire animal

#### Scenario: Narrow window
- **WHEN** the lightbox is opened in a window 360 pixels wide
- **THEN** the whole photo and the controls fit without scrolling sideways

### Requirement: How the lightbox is opened
A photo that is not part of another control SHALL open the lightbox when the pupil presses the photo. A photo inside a card that is a link or an answer (the species grid of a biome, the four species of a reverse question) SHALL have a separate button on the photo, named "Uvećaj fotografiju" with the species name, and pressing the rest of the card SHALL keep its own action. The button SHALL be at least 44 by 44 pixels.

#### Scenario: Photo in a question
- **WHEN** the pupil presses the photo of a question
- **THEN** the lightbox opens and no answer is given

#### Scenario: Card in the species grid
- **WHEN** the pupil presses the enlarge button on the card of the wolf in a biome's species grid
- **THEN** the lightbox opens with the wolf's photo and the species page is not opened

#### Scenario: The card keeps its action
- **WHEN** the pupil presses the name on the card of the wolf in the species grid
- **THEN** the species page of the wolf opens, as before

#### Scenario: Card in a reverse question
- **WHEN** the pupil presses the enlarge button on one of the four species of an unanswered reverse question
- **THEN** the lightbox opens and no species is chosen

### Requirement: The lightbox shows only essential information
Next to the photo the lightbox SHALL show the local name and the Latin scientific name of the species, and nothing else about the species except its Russian and English names and the photo credit under the rules below. It SHALL NOT show any biome, the explanation or the mark "Živi u Crnoj Gori". The photo's author and licence SHALL be shown except while the lightbox is opened from an unanswered question.

#### Scenario: Opened from a species page
- **WHEN** the pupil opens the lightbox on the species page of the wolf
- **THEN** the photo, "Vuk", "Canis lupus" and the photo's author and licence are shown, and no biome is shown

#### Scenario: Opened from an unanswered question
- **WHEN** the pupil opens the lightbox during a question that is not yet answered
- **THEN** the photo and both names are shown, and neither a biome nor the photo credit is shown

### Requirement: The lightbox follows the translation decision of the page
The lightbox SHALL show the Russian and English names of a species exactly when they are revealed on the page it was opened from, for every photo it steps to. It SHALL NOT offer the button "Prikaži prevod" or any other way to reveal them.

#### Scenario: Already revealed on the page
- **WHEN** the pupil has pressed "Prikaži prevod" on a biome page and opens the lightbox for the wolf
- **THEN** "Волк" and "Wolf" are shown in the lightbox, and so are the names of every other species the lightbox steps to

#### Scenario: Hidden on the page
- **WHEN** the names are hidden on a biome page and the pupil opens the lightbox for the wolf
- **THEN** neither "Волк" nor "Wolf" is shown in the lightbox, and the lightbox has no button "Prikaži prevod"

#### Scenario: Still hidden for the next question
- **WHEN** the pupil reveals the names during question 4 and moves to question 5
- **THEN** no Russian or English name is visible in question 5, on the page or in the lightbox

### Requirement: Stepping through the photos of a page
When the lightbox is opened on a page that shows several species photos (the species grid of a biome, a reverse question), it SHALL offer a button for the previous and one for the next photo, in the order of the page, and SHALL show the position, for example "3 / 20". The left and right arrow keys SHALL do the same. At the first photo there SHALL be no step back, and at the last no step forward. On a page with one photo there SHALL be no stepping.

#### Scenario: Next photo in the grid
- **WHEN** the lightbox shows the third species of a biome's grid and the pupil presses the right arrow key
- **THEN** the photo and names of the fourth species are shown, with the position "4 / 20"

#### Scenario: First photo
- **WHEN** the lightbox shows the first species of the grid
- **THEN** the button for the previous photo cannot be used and the left arrow key does nothing

#### Scenario: Single photo
- **WHEN** the lightbox is opened on a species page
- **THEN** no buttons for the previous or next photo are shown

### Requirement: The close button sits in the corner
The lightbox SHALL have a round close button with a cross and no visible text, named "Zatvori" for assistive technology, in the top right corner of the window, where it MAY lie over the photo. It SHALL stay visible on light and dark photos and SHALL have focus when the lightbox opens.

#### Scenario: Opened on a tall photo
- **WHEN** the pupil opens the lightbox for a photo taller than the window allows
- **THEN** the photo fills the height, the cross is in the top right corner with focus on it, and a screen reader announces it as "Zatvori"

### Requirement: Closing the lightbox
The lightbox SHALL close with its close button, with the Escape key, and with a press outside the photo and its controls. Opening and closing the lightbox SHALL NOT change the address of the page, and the page behind SHALL be unchanged. After closing, focus SHALL return to the control of the photo that was shown last, and that photo SHALL be brought into view.

#### Scenario: Escape
- **WHEN** the lightbox is open and the pupil presses Escape
- **THEN** the lightbox closes and focus is on the control that opened it

#### Scenario: Closed after stepping
- **WHEN** the pupil opens the lightbox at the third card of the grid, steps to the ninth and closes it
- **THEN** focus is on the enlarge button of the ninth card and that card is visible

#### Scenario: The round is untouched
- **WHEN** the pupil opens and closes the lightbox during question 7
- **THEN** question 7 is still shown, unanswered, with the same score

### Requirement: The lightbox takes over the keyboard
While the lightbox is open, focus SHALL stay inside it and the keyboard shortcuts of the page behind SHALL NOT act: no biome or species is chosen, no answer is checked, and no question or species is changed.

#### Scenario: Keys during a question
- **WHEN** the lightbox is open during a question and the pupil presses 3 and then Enter
- **THEN** no biome is chosen and the question is not answered or left

#### Scenario: Arrow keys in "Upoznaj životinje"
- **WHEN** the lightbox is open in "Upoznaj životinje" and the pupil presses the right arrow key
- **THEN** the same species is still shown when the lightbox is closed

### Requirement: The lightbox works with a screen reader
The lightbox SHALL be announced as a dialog named after the species. Its photo SHALL have the same text alternative as on the page, its buttons SHALL have names, and stepping to another photo SHALL announce the name of the new species.

#### Scenario: Stepping is announced
- **WHEN** a screen reader user steps from the wolf to the next species in the lightbox
- **THEN** the name of that species is announced

### Requirement: No lightbox for a missing photo
When a photo cannot be displayed and its placeholder is shown, the app SHALL NOT offer the lightbox for it, and stepping in the lightbox SHALL skip it.

#### Scenario: Placeholder has no enlarge control
- **WHEN** the photo of a species cannot be displayed in the species grid
- **THEN** its card shows the placeholder with no enlarge button, and the card still opens the species page
