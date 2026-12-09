# biome-quiz Specification

## Purpose

Lets the pupil test which biome a species belongs to, see at once whether the answer was right, and read why, so that each question also teaches.

## Requirements

### Requirement: A question shows one species
Each question SHALL show one species by its photo, its local name and its Latin scientific name, and SHALL ask in which biome it lives. The question SHALL NOT reveal the biome before the pupil answers.

#### Scenario: Question is displayed
- **WHEN** a question starts
- **THEN** the photo, local name and scientific name of one species are shown with the question "U kom biomu živi?"

#### Scenario: Answer is not given away
- **WHEN** a question is displayed and not yet answered
- **THEN** no biome is marked and the explanation and the mark "Živi u Crnoj Gori" are hidden

### Requirement: The pupil chooses from the full grouped biome list
Every question SHALL offer all twelve biomes as choices, arranged in their groups with regional names visible, in the same order for every question.

#### Scenario: All biomes are selectable
- **WHEN** a question is displayed
- **THEN** each of the twelve biomes can be chosen and the regional names of each are visible

#### Scenario: Order never changes
- **WHEN** the pupil moves from one question to the next
- **THEN** the biomes are in the same positions as before

### Requirement: Feedback on a correct answer
When the pupil chooses the correct biome, the app SHALL mark that biome green and show a congratulation.

#### Scenario: Correct choice
- **WHEN** the pupil chooses the biome the species belongs to
- **THEN** that biome is marked green with a check mark and the word "Tačno", and a congratulation is shown

### Requirement: Feedback on a wrong answer
When the pupil chooses a wrong biome, the app SHALL mark the chosen biome red and mark the correct biome green.

#### Scenario: Wrong choice
- **WHEN** the pupil chooses a biome the species does not belong to
- **THEN** the chosen biome is marked red with a cross and the word "Netačno", and the correct biome is marked green with a check mark

### Requirement: Explanation after every answer
After every answer, right or wrong, the app SHALL show the species' explanation paragraph together with the name of the correct biome.

#### Scenario: Explanation appears
- **WHEN** the pupil has answered a question
- **THEN** the explanation of that species is shown without any further action

### Requirement: An answer is final
Once the pupil has chosen a biome, the app SHALL lock the choices for that question until the pupil moves on.

#### Scenario: Second choice is ignored
- **WHEN** the pupil has answered and then selects another biome
- **THEN** the feedback does not change and the answer is not counted again

### Requirement: The pupil moves on when ready
The app SHALL wait for the pupil to ask for the next question and SHALL NOT advance on a timer.

#### Scenario: Next question
- **WHEN** the pupil activates "Dalje" after an answer
- **THEN** the next question is shown with no biome marked

### Requirement: Rounds of twenty questions
A round SHALL consist of 20 different species. The app SHALL show how far the pupil is in the round.

#### Scenario: Progress is visible
- **WHEN** the pupil is on the seventh question of a round
- **THEN** the progress reads 7 of 20

#### Scenario: No repeats among the twenty
- **WHEN** a round is drawn
- **THEN** no species appears twice among its 20 questions

### Requirement: The pupil can limit a round to chosen biomes
Before a round, the pupil SHALL be able to choose which biomes the species are drawn from. All biomes SHALL be chosen by default. The answer choices SHALL always remain the full list of twelve.

#### Scenario: Default round
- **WHEN** the pupil starts a round without changing anything
- **THEN** species are drawn from all twelve biomes

#### Scenario: Narrowed round
- **WHEN** the pupil chooses only Tundra and Tajga and starts a round
- **THEN** every species in the round belongs to Tundra or Tajga, and all twelve biomes are still offered as answers

### Requirement: Missed species come back
A species answered wrongly SHALL be asked once more at the end of the same round, after the 20 questions. The repeat SHALL NOT change the round's score.

#### Scenario: Repeat after a mistake
- **WHEN** the pupil answers a species wrongly and finishes the 20 questions
- **THEN** that species is asked again before the results are shown

#### Scenario: No mistakes
- **WHEN** the pupil answers all 20 questions correctly
- **THEN** the results are shown straight after the twentieth question

### Requirement: Unlearned species are preferred
When drawing a round, the app SHALL prefer species the pupil has not yet answered correctly on this device, so that over several rounds every species is seen.

#### Scenario: New species first
- **WHEN** the pupil has correctly answered some species in earlier rounds and starts a new round
- **THEN** species not yet answered correctly are drawn before those already answered correctly

### Requirement: Results at the end of a round
At the end of a round the app SHALL show how many of the 20 questions were answered correctly at the first attempt, list the missed species with their correct biomes, and offer a new round.

#### Scenario: Results are shown
- **WHEN** the round ends with 16 first-attempt correct answers
- **THEN** the result reads 16 of 20, the four missed species are listed with their correct biomes, and a new round can be started

### Requirement: Learning progress is kept on the device and can be reset
The app SHALL remember on the device which species the pupil has answered correctly, SHALL show how many of all species have been learned, and SHALL let the pupil reset this.

#### Scenario: Progress survives a restart
- **WHEN** the pupil closes and reopens the app
- **THEN** the count of learned species is the same as before

#### Scenario: Reset
- **WHEN** the pupil confirms "Počni ispočetka"
- **THEN** the count of learned species returns to zero
