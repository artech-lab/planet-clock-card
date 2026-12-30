# Changelog

All notable changes to this project are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.2.0] - 2026-12-30

### Removed

- The time shown can no longer be changed by hand, neither from the ring nor with the keyboard: the Earth, the
  hand and the moon only follow the time. The button to go back to now and the option `auto_return` are gone;
  the option is ignored if still present.

## [1.1.0] - 2026-12-30

### Changed

- The globe can no longer be turned by hand: it follows the time by itself, and a finger on it scrolls the
  page. The ring still changes the time.

### Removed

- The hint at the bottom of the card and its option `show_hint`; the option is ignored if still present.

## [1.0.0] - 2026-12-30

First public release.

### Added

- The Earth seen from above the pole as a mosaic of hexagons that shrink where it is night, with real
  coastlines and lakes (Natural Earth) and the colours of the Home Assistant theme.
- A 24-hour ring with the colours of the sky at home, from noon blue through dusk to night.
- The moon with its real phase on an outer arc that covers the hours when it is above the horizon.
- Drag the ring or turn the globe to change the time; automatic return to the present, and a button for it.
- Time left to the next sunrise or sunset, a tile for the sun and one for the moon.
- "Today's light" section: first and last light, sunrise, solar noon, sunset, golden hour, length of the
  day compared with the day before, next full moon and next new moon.
- Southern hemisphere seen from above the South Pole; midnight sun and polar night.
- Another place than home with `latitude` and `longitude`.
- Visual editor, keyboard control, English, Italian and German.

[Unreleased]: https://github.com/artech-lab/planet-clock-card/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/artech-lab/planet-clock-card/releases/tag/v1.2.0
[1.1.0]: https://github.com/artech-lab/planet-clock-card/releases/tag/v1.1.0
[1.0.0]: https://github.com/artech-lab/planet-clock-card/releases/tag/v1.0.0
