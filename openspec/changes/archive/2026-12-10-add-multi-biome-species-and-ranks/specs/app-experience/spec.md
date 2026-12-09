# Spec Delta

## MODIFIED Requirements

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
