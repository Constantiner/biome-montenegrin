# Spec Delta

## ADDED Requirements

### Requirement: Every species has a Russian and an English name
Every species SHALL have its common name in Russian, written in Cyrillic script, and in English, written in Latin script. No other languages SHALL be provided, and no other text of a species SHALL be translated. The content check SHALL reject a species that lacks either name, a Russian name with no Cyrillic letters, and an English name with Cyrillic letters.

#### Scenario: Both names are present
- **WHEN** the content is checked
- **THEN** every species has a Russian and an English name

#### Scenario: A missing name stops the build
- **WHEN** a species has no Russian name
- **THEN** the content check reports that species and the build fails

#### Scenario: Scripts are not mixed up
- **WHEN** the Russian name of a species is written in Latin letters
- **THEN** the content check reports that species

### Requirement: Core species are defined by rank
The species of rank 6 or higher SHALL form the core set, the animals a pupil should learn first. Every biome SHALL have at least 5 core species among the species that list it. The content check SHALL report a biome with fewer.

#### Scenario: Core set follows the ranks
- **WHEN** a species' rank is changed from 5 to 6
- **THEN** it becomes part of the core set with no other change

#### Scenario: Every biome has core species
- **WHEN** the content is checked
- **THEN** every biome is listed by at least 5 species of rank 6 or higher
