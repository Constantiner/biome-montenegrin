# Spec Delta

## ADDED Requirements

### Requirement: Two levels, "Osnovno" and "Sve"
Before a round the pupil SHALL choose between two levels: "Osnovno", which asks only core species, and "Sve", which asks all species. Both SHALL always be available. The app SHALL start with "Osnovno" and SHALL remember the last choice on the device. When fewer species are eligible than the round is long, the round SHALL be as long as the eligible species allow.

#### Scenario: Core species only
- **WHEN** the pupil starts a round at the level "Osnovno"
- **THEN** every question is about a species of rank 6 or higher

#### Scenario: All species
- **WHEN** the pupil starts a round at the level "Sve"
- **THEN** species of any rank can be asked

#### Scenario: First start
- **WHEN** the app is opened for the first time
- **THEN** the level "Osnovno" is selected

#### Scenario: Choice is remembered
- **WHEN** the pupil chooses "Sve", closes the app and opens it again
- **THEN** "Sve" is selected

#### Scenario: Small pool
- **WHEN** the pupil starts a round at "Osnovno" narrowed to a biome with 8 core species
- **THEN** the round has 8 questions and the progress reads out of 8

#### Scenario: Core set finished
- **WHEN** every core species of the chosen biomes is learned and the level is "Osnovno"
- **THEN** the start screen says so and suggests the level "Sve", and a round at "Osnovno" can still be played as review

### Requirement: Reverse questions
A round SHALL contain some reverse questions: the app names one biome and shows four species, each with photo and name, and the pupil picks the one that lives in that biome. Exactly one of the four SHALL live in the named biome, which SHALL be its primary or only biome and one of the biomes chosen for the round. No more than 4 of 20 questions, or 2 of 10, SHALL be reverse questions. The four species SHALL be selectable with the keys 1 to 4.

#### Scenario: Species without a primary biome
- **WHEN** a species has several biomes and no primary one
- **THEN** it is never the subject of a reverse question

#### Scenario: Only chosen biomes are named
- **WHEN** the round is limited to Tundra and Tajga and the tiger, whose primary biome is the tropical rainforest, is drawn
- **THEN** the tiger is asked about with the biome list, not as a reverse question about the rainforest

#### Scenario: The other three species
- **WHEN** a reverse question is drawn at the level "Osnovno"
- **THEN** the three other species are core species that do not live in the named biome

#### Scenario: A reverse question is shown
- **WHEN** a reverse question about the tundra is displayed
- **THEN** the question reads "Koja od ovih životinja živi u biomu: Tundra?" and four species are shown with photo and name, one of which lives in the tundra

#### Scenario: Share of the round
- **WHEN** a round of 20 questions is drawn
- **THEN** at most 4 of them are reverse questions

#### Scenario: Keys
- **WHEN** the pupil presses the key 3 on a reverse question
- **THEN** the third species is chosen

### Requirement: Feedback on a reverse question
The answer to a reverse question SHALL be final. After it the app SHALL mark the right and the chosen species with an icon and a word, show under each of the four species its biomes, and show the explanation of the right species. A right answer SHALL count as an exact answer for that species, and a wrong one as a wrong answer.

#### Scenario: Right answer
- **WHEN** the pupil picks the reindeer for the tundra
- **THEN** the reindeer is marked "Tačno", each of the four species shows its biomes, the reindeer's explanation is shown, and the reindeer counts as answered exactly

#### Scenario: Wrong answer
- **WHEN** the pupil picks the lion for the tundra
- **THEN** the lion is marked "Netačno", the reindeer is marked as the right answer, each of the four species shows its biomes, and the reindeer comes back at the end of the round as a reverse question

#### Scenario: Screen reader
- **WHEN** a reverse question is answered
- **THEN** the outcome and the name of the right species are announced

### Requirement: Species name in Russian and English during a question
Every question SHALL offer a button, "Prikaži prevod", that reveals the Russian and the English name of the species asked about, or of all four species in a reverse question, shown without language labels. The names SHALL stay visible until the pupil moves to the next question and SHALL be hidden at the start of every question. Revealing them SHALL NOT change the outcome or the score.

#### Scenario: Hidden at the start of each question
- **WHEN** the pupil revealed the names in question 4 and moves to question 5
- **THEN** no Russian or English name is visible in question 5

#### Scenario: Reveal does not cost anything
- **WHEN** the pupil reveals the names and then answers exactly
- **THEN** the answer counts as exact and the species as learned

### Requirement: A biome is marked when its core species are learned
When every core species that lists a biome is learned, the app SHALL mark that biome on the start screen with a badge that has an icon and a text alternative. The badge SHALL disappear when progress is reset.

#### Scenario: Badge appears
- **WHEN** the pupil learns the last core species of the tundra
- **THEN** the tundra shows the badge on the start screen

#### Scenario: Not by colour alone
- **WHEN** the badge is shown
- **THEN** it has an icon, and a screen reader reads that the core species of the biome are learned

## MODIFIED Requirements

### Requirement: A round mixes both kinds of question
A round SHALL mix single-biome and multi-biome questions, and questions of the usual and the reverse form, in random order. No more than 8 of 20 questions, or 4 of 10, SHALL be about multi-biome species when enough single-biome species are eligible to fill the rest.

#### Scenario: Cap on multi-biome questions
- **WHEN** a round of 20 questions is drawn from all biomes
- **THEN** at most 8 of its questions are about multi-biome species

#### Scenario: Cap in a short round
- **WHEN** a round of 10 questions is drawn from all biomes
- **THEN** at most 4 of its questions are about multi-biome species

#### Scenario: Cap gives way when singles run out
- **WHEN** the eligible species include only 5 single-biome species
- **THEN** the round is filled with multi-biome species beyond the cap

### Requirement: Unlearned species are preferred
When drawing a round, the app SHALL prefer species the pupil has not yet learned on this device, so that over several rounds every eligible species is seen. When learned species exist, up to 5 of 20 questions, or 2 of 10, SHALL be learned species, as review; the rest SHALL be unlearned species while any remain.

#### Scenario: New species first
- **WHEN** the pupil has learned some species in earlier rounds and starts a round of 20 with many unlearned species left
- **THEN** at least 15 of the 20 questions are species not yet learned

#### Scenario: Review share
- **WHEN** the pupil has learned at least 5 species and starts a round of 20
- **THEN** no more than 5 of the 20 questions are learned species while unlearned species can fill the rest

#### Scenario: Review share in a short round
- **WHEN** the pupil has learned many species and starts a round of 10
- **THEN** no more than 2 of the 10 questions are learned species while unlearned species can fill the rest

#### Scenario: Few unlearned species left
- **WHEN** only 3 eligible species are not yet learned
- **THEN** the round contains those 3 and is filled with learned species

### Requirement: Results at the end of a round
At the end of a round the app SHALL show how many of the round's questions were answered exactly at the first attempt, list the species that were not, under the title "Za ponavljanje", with their correct biomes, and offer a new round. The wording SHALL encourage: it SHALL NOT call the listed species missed or failed. An answer with the outcome "Skoro!" SHALL NOT count toward the score. For a multi-biome species the list SHALL show all of its biomes with the primary one marked.

#### Scenario: Results are shown
- **WHEN** a round of 20 ends with 16 first-attempt exact answers
- **THEN** the result reads 16 of 20, the four other species are listed under "Za ponavljanje" with their correct biomes, and a new round can be started

#### Scenario: "Skoro!" is listed, not scored
- **WHEN** one of the four non-exact answers was "Skoro!"
- **THEN** the result still reads 16 of 20, and that species is listed with all of its biomes, the primary one marked

#### Scenario: Short round
- **WHEN** a round of 10 ends with 9 first-attempt exact answers
- **THEN** the result reads 9 of 10

### Requirement: Learning progress is kept on the device and can be reset
The app SHALL remember on the device which species the pupil has learned and SHALL let the pupil reset this. It SHALL show the learned core species out of all core species, the learned species out of all species, and a count for each biome that follows the chosen level: core species at "Osnovno", all species at "Sve". A multi-biome species SHALL count in each of its biomes and once in each total. Progress stored before multi-biome species existed SHALL stay valid.

#### Scenario: Progress survives a restart
- **WHEN** the pupil closes and reopens the app
- **THEN** the counts of learned species are the same as before

#### Scenario: Reset
- **WHEN** the pupil confirms "Počni ispočetka"
- **THEN** the counts of learned species return to zero

#### Scenario: Count per biome
- **WHEN** the pupil looks at the list of biomes before a round at the level "Osnovno"
- **THEN** each biome shows how many of its core species are learned out of how many

#### Scenario: Core goal
- **WHEN** the pupil has learned 34 of the 78 core species
- **THEN** the start screen reads "Osnovno: 34 od 78"

#### Scenario: Earlier progress is kept
- **WHEN** a pupil who learned 40 species with an earlier version opens the new version
- **THEN** those 40 species still count as learned

### Requirement: Rounds of ten or twenty questions
A round SHALL consist of 10 or 20 different species, as the pupil chooses before the round. The app SHALL start with 20 and SHALL remember the last choice on the device. The app SHALL show how far the pupil is in the round.

#### Scenario: Progress is visible
- **WHEN** the pupil is on the seventh question of a round of 20
- **THEN** the progress reads 7 of 20

#### Scenario: Short round
- **WHEN** the pupil chooses 10 questions and starts a round
- **THEN** the round has 10 questions and the progress reads out of 10

#### Scenario: No repeats among the twenty
- **WHEN** a round is drawn
- **THEN** no species is the subject of two of its questions

#### Scenario: Choice is remembered
- **WHEN** the pupil chooses 10 questions, closes the app and opens it again
- **THEN** 10 questions is selected

## RENAMED Requirements

- FROM: `### Requirement: Rounds of twenty questions`
- TO: `### Requirement: Rounds of ten or twenty questions`
