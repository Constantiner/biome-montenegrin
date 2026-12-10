# Spec Delta

## ADDED Requirements

### Requirement: The species of a biome are listed best-known first
For an open biome, the atlas SHALL list the species in the order of their rank, highest first. A multi-biome species SHALL take the place its rank gives it, not a separate place after the single-biome species. Species of the same rank SHALL keep one fixed order, the same on every visit.

#### Scenario: Highest rank first
- **WHEN** the pupil opens a biome whose species have the ranks 10, 8, 8, 5 and 2
- **THEN** the species of rank 10 is first and the species of rank 2 is last

#### Scenario: A multi-biome species is not pushed to the end
- **WHEN** the pupil opens Listopadne šume umjerenog pojasa, where the red deer, a multi-biome species of rank 10, has a higher rank than every single-biome species
- **THEN** the red deer is listed before every single-biome species of that biome

#### Scenario: Same order as "Upoznaj životinje"
- **WHEN** the pupil opens "Upoznaj životinje" from a biome page at the level "Sve"
- **THEN** the species come in the same order as in that biome's species list

### Requirement: Names of all species of a biome on request
Above the species list of an open biome, the atlas SHALL offer one button, "Prikaži prevod", that adds the Russian and the English name to every species of the list, shown without language labels and marked with their language for screen readers. The button SHALL disappear once pressed. The names SHALL be hidden again whenever another biome or page is shown.

#### Scenario: Hidden until asked
- **WHEN** a biome page is opened
- **THEN** no Russian or English name is visible in its species list

#### Scenario: Revealed for the whole list
- **WHEN** the pupil presses "Prikaži prevod" above the species list of the tundra
- **THEN** every species of the list shows its Russian and its English name, and the button is gone

#### Scenario: Hidden again on another biome
- **WHEN** the pupil has revealed the names for the tundra and opens the taiga
- **THEN** no Russian or English name is visible in the taiga's species list

#### Scenario: Hidden again after leaving
- **WHEN** the pupil has revealed the names for the tundra, opens a species page and returns to the tundra
- **THEN** no Russian or English name is visible until the button is pressed again
