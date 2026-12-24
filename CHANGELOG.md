# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-02

### Added

- First version of the Prix repère gaz (CRE) integration, created from the Gladys JavaScript template.
- Gas reference price device (GRDF zone): average price per kWh (TTC, HT) and yearly subscription, for heating and for cooking / hot water, read from the CRE page.
- Scene trigger `new_price`, scene action `refresh_price` and `gas_price` dashboard widget.
- France-only (`countries`), cloud transport, manifest and documentation in English, French, German and Spanish, new cover image.

### Changed

- SDK `@gladysassistant/integration-sdk` checked: 0.16.1 is already the latest version, tests pass.

### Removed

- The template's demo devices, weather driver, example trigger, action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-prix-repere-gaz-cre/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-prix-repere-gaz-cre/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-prix-repere-gaz-cre/releases/tag/v1.1.0
