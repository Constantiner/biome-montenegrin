# Spec Delta

## ADDED Requirements

### Requirement: The primary biome is listed first
Wherever the app lists the biomes of one multi-biome species, on screen or in an announcement to a screen reader, the primary biome SHALL come first and the other biomes SHALL follow in the fixed biome order. A species with no primary biome SHALL have its biomes in the fixed biome order. The list of biomes a question offers as answers SHALL keep the fixed biome order.

#### Scenario: Every place that lists a species' biomes
- **WHEN** a multi-biome species with a primary biome is shown on its species page, in "Upoznaj životinje", in the results of a round, in the feedback of a reverse question, on the page "Izvori", or announced after a multi-biome answer
- **THEN** its primary biome is the first biome listed or named

#### Scenario: Primary biome first
- **WHEN** the pupil opens the species page of the brown bear, which lives in Tundra, Tajga, Listopadne šume umjerenog pojasa and Visokoplaninski biom and whose primary biome is Tajga
- **THEN** the biomes are listed as Tajga, Tundra, Listopadne šume umjerenog pojasa, Visokoplaninski biom, and Tajga carries the mark "glavni biom"

#### Scenario: The others keep the fixed order
- **WHEN** the red fox, whose primary biome is Listopadne šume umjerenog pojasa, is listed in the results of a round
- **THEN** its biomes are listed as Listopadne šume umjerenog pojasa, Tajga, Stepe, Mediteranska vječnozelena vegetacija

#### Scenario: No primary biome
- **WHEN** the Atlantic salmon, which has no primary biome, is shown
- **THEN** its biomes are listed in the fixed biome order

#### Scenario: Answers are not reordered
- **WHEN** a multi-biome question is displayed or its feedback is shown
- **THEN** the twelve biomes of the answer list are in the fixed biome order, in their three groups

### Requirement: A photo shows a recognisable animal
In its recorded framing, every photo SHALL show the animal so that it can be recognised: the head SHALL be inside the frame, and the animal SHALL NOT be hidden by its surroundings. A photo that cannot meet this in any framing SHALL be replaced by another photo of the same species.

#### Scenario: Head inside the frame
- **WHEN** the photos are reviewed as framed
- **THEN** no photo shows a body without its head

#### Scenario: Unusable photo is replaced
- **WHEN** a photo shows a camouflaged animal that cannot be made out in any framing
- **THEN** another photo of that species is used, with its own credit

### Requirement: A photo is large enough to be opened
The longer side of every photo file SHALL be at least 600 pixels. The catalog SHALL record the width and height of every photo, and the content check SHALL reject a photo that is too small or whose recorded size differs from the file.

#### Scenario: Photo too small
- **WHEN** a photo of 392 by 580 pixels is checked
- **THEN** the content check fails and names the species

#### Scenario: Size is recorded
- **WHEN** the catalog is checked
- **THEN** every photo has a recorded width and height equal to those of its file
