# Planet Clock Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
[![GitHub release](https://img.shields.io/github/v/release/artech-lab/planet-clock-card)](https://github.com/artech-lab/planet-clock-card/releases)
[![Validate](https://github.com/artech-lab/planet-clock-card/actions/workflows/validate.yml/badge.svg)](https://github.com/artech-lab/planet-clock-card/actions/workflows/validate.yml)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)

**English** | [Italiano](README.it.md)

A Home Assistant dashboard card that shows day, night and moon at a glance. The Earth, seen from above the
pole, is the dial of a 24-hour clock: its hexagons shrink where it is night, the ring around it has the
colours of the sky at your home, and the moon runs along the hours when it is up. Drag to see any other
moment. Nothing to configure, nothing to download, no cloud.

<img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/preview.png" alt="The card in the afternoon in dark theme, in Italian with light theme, and on a night with a full moon" width="820">

<sub>Screenshots made with demo data (London).</sub>

## Features

- **Zero configuration**: position, time zone, language and colours come from Home Assistant.
- **A living Earth**: real coastlines and lakes on a mosaic of about 3,600 hexagons, full size in daylight and
  small at night, in the **primary and accent colours of your theme** (or two colours you choose).
- **The sky of your day**: a softly blended 24-hour ring with the light at your home, hour by hour.
- **The moon as it is**: real phase and illumination, and an outer arc over the hours when it is above the
  horizon.
- **Explore**: drag the ring to a time, or turn the globe to move through the days. The card returns to the
  present after a minute, or with a tap.
- **What matters, in words**: time left to the next sunrise or sunset, and two tiles for sun and moon.
- **Today's light**, a section you can open: first and last light, sunrise, solar noon, sunset, golden hour,
  length of the day and how it changed since the day before, next full moon and next new moon.
- **Everywhere on Earth**: the southern hemisphere is seen from above the South Pole; midnight sun and polar
  night are handled.
- **English, Italian and German**, with the time format of your profile.
- **Native look**: theme colours, light and dark mode, sections layout, keyboard accessible, a visual editor
  for every option.

<img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/details.png" alt="The Today's light section open, dark theme" width="380"> <img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/south-light.png" alt="Sydney seen from above the South Pole, light theme" width="380">

## Requirements

Home Assistant 2024.8 or newer, with the home location set. No integration is needed; the **Moon**
integration is optional and only adds an entity to open with a tap.

## Installation

### HACS (recommended)

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=artech-lab&repository=planet-clock-card&category=plugin)

1. Click the button above, or in HACS open ⋮ > **Custom repositories** and add
   `https://github.com/artech-lab/planet-clock-card` with type **Dashboard**.
2. Download **Planet Clock Card**.
3. Reload the browser (or restart the companion app).

From Home Assistant 2026.11, HACS is built in as the **Marketplace**: the steps are the same.
HACS registers the dashboard resource automatically. If your dashboards are in YAML mode, add
`/local/community/planet-clock-card/planet-clock-card.js` as a resource of type `module`.

### Manual

1. Download `planet-clock-card.js` from the [latest release](https://github.com/artech-lab/planet-clock-card/releases/latest).
2. Copy it to `/config/www/planet-clock-card.js`.
3. Settings > Dashboards > ⋮ > **Resources** > Add resource: URL `/local/planet-clock-card.js`, type **JavaScript module**.
4. Reload the browser.

## Usage

Edit a dashboard, add a card and pick **Planet Clock Card**, or paste:

```yaml
type: custom:planet-clock-card
```

How to read it:

- The **hand** points to the present on the ring; its inner end is your home on the globe. Solar noon is at
  the top, so the hours around the ring shift a little through the year and with daylight saving time.
- **Hexagons**: large where it is day, small where it is night.
- **Outer arc**: the hours of the day when the moon is above your horizon; the moon sits at its present
  position with its present phase.
- **Drag the ring** to jump to an hour of the day. **Turn the globe** to move forwards or backwards: a full
  turn is a day. With the keyboard: arrows ±10 minutes, Page Up / Page Down ±1 hour, Home to return.
- Tap a tile to open the more-info dialog of the sun or of the moon.

<img src="https://raw.githubusercontent.com/artech-lab/planet-clock-card/main/images/themes.png" alt="The card with a teal and amber theme and with a violet and pink theme" width="700">

## Configuration

Every option is available in the visual editor. All of them are optional.

| Option | Default | Description |
| --- | --- | --- |
| `name` | "Earth and moon" | Card title |
| `sea_color` | `primary` | Colour of the sea: a Home Assistant colour name or any CSS colour |
| `land_color` | `accent` | Colour of the land |
| `show_moon` | `true` | Show the moon, its arc and its tile |
| `show_hours` | `true` | Show the hours around the ring |
| `show_tiles` | `true` | Show the two tiles of sun and moon |
| `show_details` | `true` | Show the "Today's light" section |
| `details_open` | `false` | Section open when the card opens |
| `show_hint` | `true` | Show the hint at the bottom |
| `auto_return` | `60` | Seconds before the card returns to the present after you move the time; `0` never |
| `latitude`, `longitude` | home | Show another place; the clock stays that of Home Assistant |
| `entity` | `sun.sun` | Entity opened by the sun tile |
| `moon_entity` | Moon integration | Entity opened by the moon tile |

A complete example is in [`examples/full.yaml`](examples/full.yaml).

## Accuracy

All values are computed in the browser from the position and the time.

- Sunrise and sunset use the same definition as Home Assistant, including the elevation of your home: in the
  tests they match the reference values within a minute. First and last light are the civil twilight (sun 6°
  below the horizon). The golden hour is the evening one, with the sun between 6° above and 4° below.
- Moon phases match an astronomical ephemeris within an hour, moonrise and moonset within five minutes.
- Mountains, buildings and weather are not considered. Do not use the card for navigation or safety.

## Privacy

The card makes no network request and stores nothing. Your position never leaves the browser.

## Languages

The card follows the language of your Home Assistant user profile: English, Italian and German are included,
any other language falls back to English. To add one, copy the `en` block of `PCC_I18N` in
[`dist/planet-clock-card.js`](dist/planet-clock-card.js), translate the strings and open a pull request: the unit tests
check that every key and placeholder is present.

## Troubleshooting

- **"Custom element doesn't exist: planet-clock-card"**: the resource is missing or cached. Check Settings >
  Dashboards > Resources, then reload the page clearing the cache.
- **"Home location not available"**: set it in Settings > System > General, or choose latitude and longitude
  in the card.
- **The hours are not symmetric around the top**: the top is solar noon, not 12:00. They differ by up to a
  couple of hours, depending on where you are in your time zone and on daylight saving time.
- **The old card still appears**: if you installed a copy by hand, remove it from Settings > Dashboards >
  Resources so that only the HACS resource remains. With two copies the browser console shows a warning
  starting with `PLANET-CLOCK-CARD`.

## Support

Open an [issue](https://github.com/artech-lab/planet-clock-card/issues) in this repository.

## Development

The card is a single dependency-free file, [`dist/planet-clock-card.js`](dist/planet-clock-card.js), with no build step.

```bash
npm test             # unit tests: astronomy, map, translations, editor, personal-data check (Node 20+)
npm install && npx playwright install chromium   # once, for the commands below
npm run test:e2e     # browser tests with a simulated Home Assistant
npm run screenshots  # regenerates the images of this page
```

`scripts/make-earth.cjs` rebuilds the map from the Natural Earth data.

## Credits

Coastlines and lakes: [Natural Earth](https://www.naturalearthdata.com), public domain.

## License

Copyright © 2026 The planet-clock-card contributors. Released under the
[GNU General Public License v3.0 or later](LICENSE).
