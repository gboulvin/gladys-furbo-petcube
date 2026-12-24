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

## [1.1.0] - 2026-12-04

### Added

- First version of the Furbo / Petcube integration: cameras discovered from a cloud account (image, motion, treat button), polled at a configurable interval.
- Scene triggers `motion_detected`, `bark_detected` and `camera_offline`; scene actions `give_treat` and `refresh_cameras`; dashboard widget `pets_status`.
- `test_connection` configuration action; manifest texts, messages and docs in English, French, German and Spanish.

### Changed

- The integration is cloud-only (`transports: ["cloud"]`) and worldwide (no `countries`).
- Neither brand has an official public API: the cloud client talks to a documented REST contract at the user-supplied HTTPS address (see `src/cloud.js`).
- SDK `@gladysassistant/integration-sdk` checked: 0.16.1 is already the latest.

### Removed

- The template's demo devices, Open-Meteo weather driver and their manifest entries, tests and docs.

[Unreleased]: https://github.com/gboulvin/gladys-furbo-petcube/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-furbo-petcube/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-furbo-petcube/releases/tag/v1.1.0
