# Spec Delta

## ADDED Requirements

### Requirement: Multi-biome questions are answered with checkboxes
A question about a multi-biome species SHALL show a checkbox on each of the twelve biomes and a "Provjeri" button. The pupil SHALL be able to tick and untick biomes freely until "Provjeri" is activated. "Provjeri" SHALL NOT check an answer with no biome ticked. A question about a single-biome species SHALL show no checkboxes and SHALL be answered by choosing one biome, as before.

#### Scenario: Ticking does not answer
- **WHEN** the pupil ticks two biomes in a multi-biome question
- **THEN** both stay ticked, no biome is marked right or wrong, and no explanation is shown

#### Scenario: Unticking is allowed
- **WHEN** the pupil ticks a biome and ticks it again before checking
- **THEN** the biome is no longer ticked

#### Scenario: Checking the answer
- **WHEN** the pupil activates "Provjeri" with at least one biome ticked
- **THEN** the answer is checked and the feedback is shown

#### Scenario: Nothing ticked
- **WHEN** the pupil activates "Provjeri" with no biome ticked
- **THEN** the answer is not checked and the pupil is told to tick at least one biome

#### Scenario: Single-biome question is unchanged
- **WHEN** a question about a single-biome species is displayed
- **THEN** there are no checkboxes and no "Provjeri" button, and choosing a biome answers at once

### Requirement: A multi-biome question says how many biomes to find
A multi-biome question SHALL ask "U kojim biomima živi?" and SHALL tell the pupil how many biomes the species lives in, without naming them.

#### Scenario: Hint with the number
- **WHEN** a question about a species that lives in three biomes is displayed
- **THEN** the question says the animal lives in 3 biomes and asks the pupil to tick them all

### Requirement: Three outcomes for a multi-biome answer
A checked multi-biome answer SHALL have one of three outcomes. "Tačno": exactly the species' biomes are ticked. "Skoro!": no wrong biome is ticked, not all biomes are ticked, and the primary biome is ticked, or, for a species with no primary biome, at least one of its biomes is ticked. "Netačno": every other answer.

#### Scenario: Exact answer
- **WHEN** the wolf lives in four biomes and the pupil ticks exactly those four
- **THEN** the outcome is "Tačno" with a congratulation

#### Scenario: Primary ticked, one missed
- **WHEN** the pupil ticks the wolf's primary biome and one other of its biomes, and nothing else
- **THEN** the outcome is "Skoro!"

#### Scenario: A wrong biome is ticked
- **WHEN** the pupil ticks the wolf's primary biome and also a biome the wolf does not live in
- **THEN** the outcome is "Netačno"

#### Scenario: Primary missed
- **WHEN** the pupil ticks only biomes the wolf lives in, but not its primary biome
- **THEN** the outcome is "Netačno"

#### Scenario: Everything ticked
- **WHEN** the pupil ticks all twelve biomes
- **THEN** the outcome is "Netačno"

### Requirement: Per-biome markers after a multi-biome answer
After a multi-biome answer is checked, each biome SHALL be marked as in single-biome feedback: a ticked biome of the species green with a check mark, a ticked wrong biome red with a cross, and an unticked biome of the species marked as a correct answer that was missed. Other biomes SHALL carry no mark. The primary biome SHALL carry the note "glavni biom".

#### Scenario: Mixed answer
- **WHEN** the pupil ticked one right biome and one wrong biome and missed one right biome
- **THEN** the first is green with a check mark, the second is red with a cross, and the third is marked "tačan odgovor"

#### Scenario: Primary biome is pointed out
- **WHEN** feedback is shown for a multi-biome species that has a primary biome
- **THEN** that biome carries the note "glavni biom", whether or not the pupil ticked it

#### Scenario: No primary biome
- **WHEN** feedback is shown for a multi-biome species with no primary biome
- **THEN** no biome carries the note "glavni biom"

### Requirement: When a species counts as learned
A single-biome species SHALL count as learned when it is answered correctly at the first attempt. A multi-biome species SHALL count as learned when, at the first attempt, its primary biome is ticked and no wrong biome is ticked. A multi-biome species with no primary biome SHALL count as learned only with the outcome "Tačno". Answers in the repeat stage SHALL NOT change what is learned.

#### Scenario: Learned through the primary biome
- **WHEN** the pupil's first answer for the wolf is "Skoro!"
- **THEN** the wolf counts as learned

#### Scenario: Not learned with a wrong biome
- **WHEN** the pupil ticks the wolf's primary biome and a wrong biome
- **THEN** the wolf does not count as learned

#### Scenario: No primary biome needs the exact answer
- **WHEN** the pupil ticks one of the two biomes of a species with no primary biome
- **THEN** the outcome is "Skoro!" and the species does not count as learned

### Requirement: Higher-ranked species are asked more often
Within the species eligible for a round, the chance of a species being drawn SHALL grow with the square of its rank, so that over many rounds a species of rank 10 is asked about four times as often as a species of rank 5, and about a hundred times as often as a species of rank 1, in the same situation.

#### Scenario: Rank decides the odds
- **WHEN** many rounds are drawn from two unlearned species of rank 10 and rank 5 with room for only one of them
- **THEN** the rank 10 species is drawn in roughly four of every five rounds

### Requirement: A round mixes both kinds of question
A round SHALL mix single-biome and multi-biome questions in random order. No more than 8 of the 20 questions SHALL be multi-biome when enough single-biome species are eligible to fill the rest.

#### Scenario: Cap on multi-biome questions
- **WHEN** a round is drawn from all biomes
- **THEN** at most 8 of its 20 questions are about multi-biome species

#### Scenario: Cap gives way when singles run out
- **WHEN** the eligible species include only 5 single-biome species
- **THEN** the round is filled with multi-biome species beyond the cap

### Requirement: Streak of exact answers
During the main stage of a round, the app SHALL show a short note when the pupil reaches three or more first-attempt exact answers in a row, giving the length of the streak. The streak SHALL end with any answer that is not exact.

#### Scenario: Streak is shown
- **WHEN** the pupil gives the fifth exact answer in a row
- **THEN** the feedback includes the note "5 zaredom!"

#### Scenario: Streak ends
- **WHEN** the pupil gives a "Skoro!" or "Netačno" answer after a streak
- **THEN** no streak note is shown, and the count starts again from zero

## MODIFIED Requirements

### Requirement: A question shows one species
Each question SHALL show one species by its photo, its local name and its Latin scientific name, and SHALL ask in which biome, or for a multi-biome species in which biomes, it lives. The question SHALL NOT reveal any biome of the species before the pupil answers.

#### Scenario: Question is displayed
- **WHEN** a question about a single-biome species starts
- **THEN** the photo, local name and scientific name of one species are shown with the question "U kom biomu živi?"

#### Scenario: Multi-biome question is displayed
- **WHEN** a question about a multi-biome species starts
- **THEN** the photo, local name and scientific name are shown with the question "U kojim biomima živi?"

#### Scenario: Answer is not given away
- **WHEN** a question is displayed and not yet answered
- **THEN** no biome is marked and the explanation and the mark "Živi u Crnoj Gori" are hidden

### Requirement: Explanation after every answer
After every answer, right or wrong, the app SHALL show the species' explanation paragraph together with the name of the correct biome. For a multi-biome species it SHALL name all of its biomes and say which one is primary when there is one.

#### Scenario: Explanation appears
- **WHEN** the pupil has answered a question
- **THEN** the explanation of that species is shown without any further action

#### Scenario: All biomes are named
- **WHEN** the pupil has checked a multi-biome answer
- **THEN** the feedback names every biome the species lives in, with the primary one identified

### Requirement: An answer is final
Once the pupil has chosen a biome, or has checked a multi-biome answer with "Provjeri", the app SHALL lock the choices for that question until the pupil moves on.

#### Scenario: Second choice is ignored
- **WHEN** the pupil has answered and then selects another biome
- **THEN** the feedback does not change and the answer is not counted again

#### Scenario: Ticks are locked after checking
- **WHEN** the pupil has checked a multi-biome answer and then tries to tick or untick a biome
- **THEN** the ticks and the feedback do not change

### Requirement: The pupil can limit a round to chosen biomes
Before a round, the pupil SHALL be able to choose which biomes the species are drawn from. All biomes SHALL be chosen by default. The answer choices SHALL always remain the full list of twelve. A multi-biome species SHALL be eligible when at least one of its biomes is chosen.

#### Scenario: Default round
- **WHEN** the pupil starts a round without changing anything
- **THEN** species are drawn from all twelve biomes

#### Scenario: Narrowed round
- **WHEN** the pupil chooses only Tundra and Tajga and starts a round
- **THEN** every species in the round lives in Tundra or Tajga, and all twelve biomes are still offered as answers

#### Scenario: Multi-biome species in a narrowed round
- **WHEN** the pupil chooses only Stepe and the wolf lists Stepe among its biomes
- **THEN** the wolf can be drawn, and its correct answer is still all of its biomes

### Requirement: Missed species come back
A species whose first answer was not exact, that is a wrong single-biome answer or a multi-biome answer with the outcome "Skoro!" or "Netačno", SHALL be asked once more at the end of the same round, after the 20 questions, in the same form as the first time. The repeat SHALL NOT change the round's score.

#### Scenario: Repeat after a mistake
- **WHEN** the pupil answers a species wrongly and finishes the 20 questions
- **THEN** that species is asked again before the results are shown

#### Scenario: Repeat after "Skoro!"
- **WHEN** the pupil's answer for a multi-biome species is "Skoro!" and the 20 questions are finished
- **THEN** that species is asked again, with checkboxes, before the results are shown

#### Scenario: No mistakes
- **WHEN** the pupil answers all 20 questions exactly
- **THEN** the results are shown straight after the twentieth question

### Requirement: Unlearned species are preferred
When drawing a round, the app SHALL prefer species the pupil has not yet learned on this device, so that over several rounds every species is seen. When learned species exist, up to 5 of the 20 questions SHALL be learned species, as review; the rest SHALL be unlearned species while any remain.

#### Scenario: New species first
- **WHEN** the pupil has learned some species in earlier rounds and starts a new round with many unlearned species left
- **THEN** at least 15 of the 20 questions are species not yet learned

#### Scenario: Review share
- **WHEN** the pupil has learned at least 5 species and starts a new round
- **THEN** no more than 5 of the 20 questions are learned species while unlearned species can fill the rest

#### Scenario: Few unlearned species left
- **WHEN** only 3 eligible species are not yet learned
- **THEN** the round contains those 3 and is filled with learned species

### Requirement: Results at the end of a round
At the end of a round the app SHALL show how many of the 20 questions were answered exactly at the first attempt, list the species that were not with their correct biomes, and offer a new round. An answer with the outcome "Skoro!" SHALL NOT count toward the score. For a multi-biome species the list SHALL show all of its biomes with the primary one marked.

#### Scenario: Results are shown
- **WHEN** the round ends with 16 first-attempt exact answers
- **THEN** the result reads 16 of 20, the four other species are listed with their correct biomes, and a new round can be started

#### Scenario: "Skoro!" is listed, not scored
- **WHEN** one of the four non-exact answers was "Skoro!"
- **THEN** the result still reads 16 of 20, and that species is listed with all of its biomes, the primary one marked

### Requirement: Learning progress is kept on the device and can be reset
The app SHALL remember on the device which species the pupil has learned, SHALL show how many of all species have been learned, in total and for each biome, and SHALL let the pupil reset this. A multi-biome species SHALL count in each biome it lives in and once in the total. Progress stored before multi-biome species existed SHALL stay valid.

#### Scenario: Progress survives a restart
- **WHEN** the pupil closes and reopens the app
- **THEN** the count of learned species is the same as before

#### Scenario: Reset
- **WHEN** the pupil confirms "Počni ispočetka"
- **THEN** the count of learned species returns to zero

#### Scenario: Count per biome
- **WHEN** the pupil looks at the list of biomes before a round
- **THEN** each biome shows how many of its species are learned out of how many

#### Scenario: Earlier progress is kept
- **WHEN** a pupil who learned 40 species with an earlier version opens the new version
- **THEN** those 40 species still count as learned
