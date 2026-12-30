/*
 * Planet Clock Card: a Home Assistant dashboard card
 * https://github.com/artech-lab/planet-clock-card
 *
 * A 24-hour clock with the Earth in the middle, seen from above the pole of
 * your hemisphere. The Earth is a mosaic of hexagons that shrink where it is
 * night; around it a ring shows the colours of the sky at home through the
 * day, and an outer arc the hours when the moon is up, with its real phase.
 *
 * Everything is computed in the browser from the position of your home:
 * no cloud service, no API key, no helpers.
 *
 * Copyright (C) 2026 The planet-clock-card contributors
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version. This program is distributed in the hope that it will be
 * useful, but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General
 * Public License for more details: <https://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Coastlines and lakes: Natural Earth 1:50m, public domain.
 *
 * The source is UTF-8 (no BOM, LF). Invisible or special-whitespace characters
 * are written as \u escapes with a comment; `npm test` checks the encoding.
 */

const PCC_VERSION = "1.0.0";
const PCC_TAG = "planet-clock-card";
const PCC_EDITOR_TAG = PCC_TAG + "-editor";
const PCC_REPO_URL = "https://github.com/artech-lab/planet-clock-card";
const PCC_CARD_NAME = "Planet Clock Card";
const PCC_CARD_DESCRIPTION = "Day, night and moon around the Earth: sunrise, sunset, golden hour and moon phases on a 24-hour globe.";

const PCC_DEFAULTS = {
  sea_color: "primary",
  land_color: "accent",
  show_hours: true,
  show_moon: true,
  show_tiles: true,
  show_details: true,
  details_open: false,
  show_hint: true,
  auto_return: 60
};

/* ------------------------------------------------------------------ */
/* Translations                                                        */
/* ------------------------------------------------------------------ */

const PCC_I18N = {
  en: {
    title: "Earth and moon",
    to_sunrise: "to sunrise",
    to_sunset: "to sunset",
    sunrise_at: "Sunrise {t}",
    sunset_at: "Sunset {t}",
    in_time: "in {d}",
    midnight_sun: "Midnight sun",
    polar_night: "Polar night",
    until_date: "until {d}",
    all_year: "for months",
    moon_rises: "rises {t}",
    moon_sets: "sets {t}",
    moon_up: "up all day",
    moon_down: "below the horizon",
    dur_min: "{m} min",
    dur_hours: "{h} h {m}",
    now: "Back to now",
    hint: "The hexagons shrink where it is night. Drag to change the time.",
    dial: "Time shown on the globe",
    globe: "The Earth seen from above the pole, with the night side",
    dial_value: "{d}, {t}. {s}",
    details: "Today's light",
    first_light: "First light",
    sunrise: "Sunrise",
    noon: "Solar noon",
    sunset: "Sunset",
    last_light: "Last light",
    day_length: "Daylight",
    golden: "Golden hour",
    next_full: "Full moon",
    next_new: "New moon",
    same_as_yesterday: "same as the day before",
    vs_yesterday: "{d} on the day before",
    in_days: "in {n} days",
    in_day: "tomorrow",
    today: "today",
    no_location: "Home location not available",
    no_location_hint: "Set it in Settings > System > General, or choose latitude and longitude in this card.",
    invalid_config: "Invalid configuration",
    invalid_position: "Invalid latitude or longitude",
    phases: ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"],
    ed_name: "Title",
    ed_sea_color: "Sea colour",
    ed_land_color: "Land colour",
    ed_show_hours: "Hours around the ring",
    ed_show_moon: "Moon",
    ed_show_tiles: "Sun and moon tiles",
    ed_show_details: "Today's light section",
    ed_details_open: "Section open at start",
    ed_show_hint: "Hint at the bottom",
    ed_auto_return: "Seconds before returning to now (0: never)",
    ed_latitude: "Latitude",
    ed_longitude: "Longitude",
    ed_entity: "Sun entity (opened with a tap)",
    ed_moon_entity: "Moon entity (opened with a tap)",
    ed_display: "What to show",
    ed_place: "Another place",
    ed_place_hint: "Leave empty to use the home location of Home Assistant.",
    ed_entities: "Entities"
  },
  it: {
    title: "Terra e luna",
    to_sunrise: "all'alba",
    to_sunset: "al tramonto",
    sunrise_at: "Alba {t}",
    sunset_at: "Tramonto {t}",
    in_time: "fra {d}",
    midnight_sun: "Sole di mezzanotte",
    polar_night: "Notte polare",
    until_date: "fino al {d}",
    all_year: "per mesi",
    moon_rises: "sorge {t}",
    moon_sets: "tramonta {t}",
    moon_up: "in cielo tutto il giorno",
    moon_down: "sotto l'orizzonte",
    dur_min: "{m} min",
    dur_hours: "{h} h {m}",
    now: "Torna ad adesso",
    hint: "Dove è notte gli esagoni si fanno piccoli. Trascina per cambiare ora.",
    dial: "Ora mostrata sul globo",
    globe: "La Terra vista dal polo, con la parte in ombra",
    dial_value: "{d}, {t}. {s}",
    details: "La luce di oggi",
    first_light: "Prima luce",
    sunrise: "Alba",
    noon: "Mezzogiorno solare",
    sunset: "Tramonto",
    last_light: "Ultima luce",
    day_length: "Ore di luce",
    golden: "Ora d'oro",
    next_full: "Luna piena",
    next_new: "Luna nuova",
    same_as_yesterday: "come il giorno prima",
    vs_yesterday: "{d} sul giorno prima",
    in_days: "fra {n} giorni",
    in_day: "domani",
    today: "oggi",
    no_location: "Posizione di casa non disponibile",
    no_location_hint: "Impostala in Impostazioni > Sistema > Generale, oppure scegli latitudine e longitudine in questa card.",
    invalid_config: "Configurazione non valida",
    invalid_position: "Latitudine o longitudine non valida",
    phases: ["Luna nuova", "Luna crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Luna calante"],
    ed_name: "Titolo",
    ed_sea_color: "Colore del mare",
    ed_land_color: "Colore delle terre",
    ed_show_hours: "Ore attorno alla corona",
    ed_show_moon: "Luna",
    ed_show_tiles: "Riquadri di sole e luna",
    ed_show_details: "Sezione La luce di oggi",
    ed_details_open: "Sezione aperta all'avvio",
    ed_show_hint: "Suggerimento in fondo",
    ed_auto_return: "Secondi prima di tornare ad adesso (0: mai)",
    ed_latitude: "Latitudine",
    ed_longitude: "Longitudine",
    ed_entity: "Entità del sole (si apre con un tocco)",
    ed_moon_entity: "Entità della luna (si apre con un tocco)",
    ed_display: "Cosa mostrare",
    ed_place: "Un altro luogo",
    ed_place_hint: "Lascia vuoto per usare la posizione di casa di Home Assistant.",
    ed_entities: "Entità"
  },
  de: {
    title: "Erde und Mond",
    to_sunrise: "bis Sonnenaufgang",
    to_sunset: "bis Sonnenuntergang",
    sunrise_at: "Aufgang {t}",
    sunset_at: "Untergang {t}",
    in_time: "in {d}",
    midnight_sun: "Mitternachtssonne",
    polar_night: "Polarnacht",
    until_date: "bis {d}",
    all_year: "monatelang",
    moon_rises: "Aufgang {t}",
    moon_sets: "Untergang {t}",
    moon_up: "den ganzen Tag oben",
    moon_down: "unter dem Horizont",
    dur_min: "{m} Min.",
    dur_hours: "{h} Std. {m}",
    now: "Zurück zu jetzt",
    hint: "Wo Nacht ist, werden die Sechsecke klein. Ziehen ändert die Uhrzeit.",
    dial: "Auf dem Globus gezeigte Uhrzeit",
    globe: "Die Erde vom Pol aus gesehen, mit der Nachtseite",
    dial_value: "{d}, {t}. {s}",
    details: "Das Licht heute",
    first_light: "Erstes Licht",
    sunrise: "Sonnenaufgang",
    noon: "Sonnenhöchststand",
    sunset: "Sonnenuntergang",
    last_light: "Letztes Licht",
    day_length: "Tageslicht",
    golden: "Goldene Stunde",
    next_full: "Vollmond",
    next_new: "Neumond",
    same_as_yesterday: "wie am Vortag",
    vs_yesterday: "{d} zum Vortag",
    in_days: "in {n} Tagen",
    in_day: "morgen",
    today: "heute",
    no_location: "Standort des Zuhauses nicht verfügbar",
    no_location_hint: "Unter Einstellungen > System > Allgemein festlegen oder in dieser Karte Breite und Länge angeben.",
    invalid_config: "Ungültige Konfiguration",
    invalid_position: "Ungültige Breite oder Länge",
    phases: ["Neumond", "Zunehmende Sichel", "Erstes Viertel", "Zunehmender Mond", "Vollmond", "Abnehmender Mond", "Letztes Viertel", "Abnehmende Sichel"],
    ed_name: "Titel",
    ed_sea_color: "Farbe des Meeres",
    ed_land_color: "Farbe des Landes",
    ed_show_hours: "Stunden um den Ring",
    ed_show_moon: "Mond",
    ed_show_tiles: "Kacheln für Sonne und Mond",
    ed_show_details: "Abschnitt Das Licht heute",
    ed_details_open: "Abschnitt beim Start geöffnet",
    ed_show_hint: "Hinweis unten",
    ed_auto_return: "Sekunden bis zur Rückkehr zu jetzt (0: nie)",
    ed_latitude: "Breite",
    ed_longitude: "Länge",
    ed_entity: "Sonnen-Entität (öffnet sich beim Tippen)",
    ed_moon_entity: "Mond-Entität (öffnet sich beim Tippen)",
    ed_display: "Anzeige",
    ed_place: "Ein anderer Ort",
    ed_place_hint: "Leer lassen, um den Standort von Home Assistant zu verwenden.",
    ed_entities: "Entitäten"
  }
};

/* ------------------------------------------------------------------ */
/* Text, numbers and time                                              */
/* ------------------------------------------------------------------ */

const PCC_MIN = 60000;
const PCC_HOUR = 3600000;
const PCC_DAY = 86400000;
const PCC_RAD = Math.PI / 180;
const PCC_TAU = 2 * Math.PI;

function pccClamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function pccMix(a, b, k) { return a + (b - a) * k; }
/* 0 to 1 with soft ends. */
function pccSmooth(x) { x = pccClamp(x, 0, 1); return x * x * (3 - 2 * x); }

function pccLocale(hass) {
  const raw = (hass && hass.locale && hass.locale.language) || (hass && hass.language) ||
    (typeof navigator !== "undefined" && navigator.language) || "en";
  return String(raw).replace("_", "-");
}

function pccLang(hass) {
  const base = pccLocale(hass).toLowerCase().split("-")[0];
  return PCC_I18N[base] ? base : "en";
}

function pccT(lang, key, vars) {
  const dict = PCC_I18N[lang] || PCC_I18N.en;
  let s = dict[key];
  if (s === undefined) s = PCC_I18N.en[key];
  if (s === undefined) return key;
  if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(String(vars[k])); });
  return s;
}

function pccEsc(v) {
  return String(v).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
  });
}

function pccDuration(lang, ms) {
  const min = Math.max(0, Math.round(Math.abs(ms) / PCC_MIN));
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? pccT(lang, "dur_hours", { h: h, m: (m < 10 ? "0" : "") + m }) : pccT(lang, "dur_min", { m: m });
}

/* The profile can ask for the time zone of the browser; otherwise the clock is
   the one of the home. */
function pccZone(hass) {
  const wanted = hass && hass.locale && hass.locale.time_zone;
  const home = hass && hass.config && hass.config.time_zone;
  return wanted === "local" || !home ? undefined : home;
}

const PCC_FORMATS = {};
function pccFormat(locale, options) {
  const key = locale + JSON.stringify(options);
  if (!PCC_FORMATS[key]) {
    try { PCC_FORMATS[key] = new Intl.DateTimeFormat(locale, options); }
    catch (e) { PCC_FORMATS[key] = new Intl.DateTimeFormat("en", Object.assign({}, options, { timeZone: undefined })); }
  }
  return PCC_FORMATS[key];
}

function pccClock(hass, t) {
  const o = { hour: "2-digit", minute: "2-digit", timeZone: pccZone(hass) };
  const tf = hass && hass.locale && hass.locale.time_format;
  if (tf === "12") { o.hour = "numeric"; o.hourCycle = "h12"; } else if (tf === "24") o.hourCycle = "h23";
  /* rounded to the nearest minute, as every almanac does */
  return pccFormat(tf === "system" ? undefined : pccLocale(hass), o).format(Math.round(t / PCC_MIN) * PCC_MIN);
}

function pccDate(hass, t) {
  return pccFormat(pccLocale(hass), { day: "numeric", month: "short", timeZone: pccZone(hass) }).format(t);
}

/* Offset from UTC of a time zone at an instant, in milliseconds. */
function pccOffset(zone, t) {
  const p = {};
  pccFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(t).forEach(function (x) { p[x.type] = +x.value; });
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000;
}

/* Local midnight of the day that contains t. */
function pccMidnight(zone, t) {
  const o = pccOffset(zone, t);
  const m = Math.floor((t + o) / PCC_DAY) * PCC_DAY - o;
  return m + o - pccOffset(zone, m);
}

/* Whole calendar days from a to b. */
function pccDaysBetween(zone, a, b) {
  return Math.round((pccMidnight(zone, b) - pccMidnight(zone, a)) / PCC_DAY);
}

/* ------------------------------------------------------------------ */
/* Astronomy                                                           */
/* Low-precision formulas of the Astronomical Almanac: about a minute   */
/* on sunrise and sunset, a few minutes on the moon.                    */
/* ------------------------------------------------------------------ */

const PCC_OBLIQUITY = PCC_RAD * 23.4397;
const PCC_AU = 149598000;

/* Days since J2000. */
function pccDays(t) { return t / PCC_DAY + 2440587.5 - 2451545; }

function pccEquatorial(l, b) {
  const so = Math.sin(PCC_OBLIQUITY);
  const co = Math.cos(PCC_OBLIQUITY);
  return {
    ra: Math.atan2(Math.sin(l) * co - Math.tan(b) * so, Math.cos(l)),
    dec: Math.asin(Math.sin(b) * co + Math.cos(b) * so * Math.sin(l))
  };
}

/* Ecliptic longitude of the sun, equinox of date. */
function pccSunLongitude(d) {
  const M = PCC_RAD * (357.5291 + 0.98560028 * d);
  return M + PCC_RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 282.9372 + 0.0000471 * d);
}

function pccSunCoords(d) { return pccEquatorial(pccSunLongitude(d), 0); }

function pccMoonCoords(d) {
  const L = PCC_RAD * (218.316 + 13.176396 * d);
  const M = PCC_RAD * (134.963 + 13.064993 * d);
  const F = PCC_RAD * (93.272 + 13.22935 * d);
  /* the largest periodic terms: equation of the centre, evection, variation, annual equation */
  const Ms = PCC_RAD * (357.5291 + 0.98560028 * d);
  const D = PCC_RAD * (297.8502 + 12.19074912 * d);
  const l = L + PCC_RAD * (6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D) +
    0.214 * Math.sin(2 * M) - 0.186 * Math.sin(Ms) - 0.114 * Math.sin(2 * F));
  const b = PCC_RAD * (5.128 * Math.sin(F) + 0.281 * Math.sin(M + F) + 0.278 * Math.sin(M - F) + 0.173 * Math.sin(2 * D - F));
  const c = pccEquatorial(l, b);
  c.dist = 385001 - 20905 * Math.cos(M) - 3699 * Math.cos(2 * D - M) - 2956 * Math.cos(2 * D);
  return c;
}

/* Sidereal time at Greenwich, in radians. */
function pccSidereal(d) { return PCC_RAD * (280.46 + 360.9856474 * d); }

/* Geometric altitude of the sun or the moon, in degrees. */
function pccAltitude(t, lat, lon, moon) {
  const d = pccDays(t);
  const c = moon ? pccMoonCoords(d) : pccSunCoords(d);
  const H = pccSidereal(d) + PCC_RAD * lon - c.ra;
  const p = PCC_RAD * lat;
  let h = Math.asin(Math.sin(p) * Math.sin(c.dec) + Math.cos(p) * Math.cos(c.dec) * Math.cos(H));
  if (moon) h -= Math.asin(Math.cos(h) * 6371 / c.dist);
  return h / PCC_RAD;
}

/* Illuminated fraction f and phase p: 0 new, 0.25 first quarter, 0.5 full. */
function pccPhase(t) {
  const d = pccDays(t);
  const s = pccSunCoords(d);
  const m = pccMoonCoords(d);
  const e = Math.acos(pccClamp(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra), -1, 1));
  const i = Math.atan2(PCC_AU * Math.sin(e), m.dist - PCC_AU * Math.cos(e));
  const a = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra),
    Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
  return { f: (1 + Math.cos(i)) / 2, p: 0.5 + 0.5 * i * (a < 0 ? -1 : 1) / Math.PI };
}

/* Next instant when the phase is a (0, 0.25, 0.5, 0.75): the difference in
   ecliptic longitude between moon and sun reaches a full turn times a. */
function pccNextPhase(t, a) {
  const f = function (x) {
    const d = pccDays(x);
    const sun = pccSunLongitude(d);
    const m = pccMoonCoords(d);
    const lon = Math.atan2(Math.sin(m.ra) * Math.cos(PCC_OBLIQUITY) + Math.tan(m.dec) * Math.sin(PCC_OBLIQUITY), Math.cos(m.ra));
    const v = (lon - sun) / PCC_TAU - a;
    return v - Math.round(v);
  };
  const step = 6 * PCC_HOUR;
  let x = t;
  let v = f(x);
  for (let i = 0; i < 130; i++) {
    const y = x + step;
    const w = f(y);
    if (v < 0 && w >= 0 && w - v < 0.5) {
      let lo = x;
      let hi = y;
      for (let j = 0; j < 20; j++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
      return (lo + hi) / 2;
    }
    x = y;
    v = w;
  }
  return null;
}

/* Refraction near the horizon, in degrees (same formula as Home Assistant's
   "astral" library, so that sunrise and sunset match the sun.sun entity). */
function pccRefraction(alt) {
  const te = Math.tan(alt * PCC_RAD);
  if (alt >= 85) return 0;
  if (alt > 5) return (58.1 / te - 0.07 / Math.pow(te, 3) + 0.000086 / Math.pow(te, 5)) / 3600;
  if (alt > -0.575) return (1735 + alt * (-518.2 + alt * (103.4 + alt * (-12.79 + alt * 0.711)))) / 3600;
  return -20.774 / te / 3600;
}

/* Geometric altitude of the centre of the sun when it seems to be "depression"
   degrees below the horizon, for an observer at a height in metres. */
function pccHorizon(depression, metres) {
  const r = 6356900;
  const dip = metres > 0 ? Math.acos(r / (r + metres)) / PCC_RAD : 0;
  return -(depression + dip + pccRefraction(-(depression + dip)));
}

const PCC_SUN_RADIUS = 32 / 120;
const PCC_MOON_HORIZON = -0.833;

/* Crossings of an altitude between a and b: [{ t, up }]. */
function pccCrossings(a, b, limit, lat, lon, moon) {
  const out = [];
  const step = 15 * PCC_MIN;
  let t = a;
  let v = pccAltitude(t, lat, lon, moon) - limit;
  while (t < b) {
    const n = Math.min(b, t + step);
    const w = pccAltitude(n, lat, lon, moon) - limit;
    if ((v < 0) !== (w < 0)) {
      let lo = t;
      let hi = n;
      for (let i = 0; i < 16; i++) {
        const m = (lo + hi) / 2;
        if ((pccAltitude(m, lat, lon, moon) - limit < 0) === (v < 0)) lo = m; else hi = m;
      }
      out.push({ t: (lo + hi) / 2, up: v < 0 });
    }
    t = n;
    v = w;
  }
  return out;
}

/* Longitude (radians, east) where the sun or the moon is overhead. */
function pccOverhead(t, moon) {
  const d = pccDays(t);
  const c = moon ? pccMoonCoords(d) : pccSunCoords(d);
  return { lon: c.ra - pccSidereal(d), dec: c.dec };
}

/* Hour angle of the sun at the place: 0 at solar noon, grows with time. */
function pccHourAngle(t, lon) {
  const a = PCC_RAD * lon - pccOverhead(t).lon;
  return a - PCC_TAU * Math.round(a / PCC_TAU);
}

/* Everything that happens to the sun in the day that starts at d0. Missing
   events (polar regions) are null. */
function pccSunDay(d0, d1, place) {
  const at = function (limit) {
    const c = pccCrossings(d0, d1, limit, place.lat, place.lon);
    const up = c.find(function (x) { return x.up; });
    const down = c.filter(function (x) { return !x.up; }).pop();
    return [up ? up.t : null, down ? down.t : null];
  };
  const h = pccHorizon(PCC_SUN_RADIUS, place.elevation);
  const sun = at(h);
  const civil = at(pccHorizon(6, place.elevation));
  let noon = (d0 + d1) / 2;
  for (let i = 0; i < 3; i++) noon -= pccHourAngle(noon, place.lon) / PCC_TAU * PCC_DAY;
  let up = 0;
  let from = pccAltitude(d0, place.lat, place.lon) > h ? d0 : null;
  pccCrossings(d0, d1, h, place.lat, place.lon).forEach(function (x) {
    if (x.up) from = x.t;
    else { up += x.t - (from === null ? d0 : from); from = null; }
  });
  if (from !== null) up += d1 - from;
  /* the evening golden hour: sun from 6 degrees above to 4 below the horizon */
  const after = pccCrossings(noon, noon + PCC_DAY / 2, 6, place.lat, place.lon).find(function (x) { return !x.up; });
  const end = pccCrossings(noon, noon + PCC_DAY / 2, -4, place.lat, place.lon).find(function (x) { return !x.up; });
  return { rise: sun[0], set: sun[1], dawn: civil[0], dusk: civil[1], noon: noon, light: up,
    gold0: after ? after.t : null, gold1: after && end ? end.t : null };
}

/* Next sunrise or sunset after t: { t, up }, looking up to 200 days ahead. */
function pccNextSun(t, place) {
  const h = pccHorizon(PCC_SUN_RADIUS, place.elevation);
  for (let i = 0; i < 200; i++) {
    const c = pccCrossings(t + i * PCC_DAY, t + (i + 1) * PCC_DAY, h, place.lat, place.lon);
    if (c.length) return c[0];
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Colours                                                             */
/* ------------------------------------------------------------------ */

/* Colours of the sky by altitude of the sun: [degrees, top, bottom]. */
const PCC_SKY = [
  [-18, [6, 10, 24], [14, 20, 48]],
  [-12, [11, 18, 48], [30, 38, 87]],
  [-6, [26, 42, 96], [106, 84, 136]],
  [-2, [43, 74, 136], [229, 138, 92]],
  [1, [63, 106, 168], [255, 165, 98]],
  [7, [74, 136, 198], [255, 211, 148]],
  [16, [63, 142, 219], [170, 217, 243]],
  [60, [36, 120, 214], [134, 197, 240]]
];

/* One colour for the ring, from the bottom of the sky at twilight to its top
   when the sun is high. */
function pccSkyColor(alt) {
  const e = pccClamp(alt, -18, 60);
  let i = 0;
  while (i < PCC_SKY.length - 2 && e > PCC_SKY[i + 1][0]) i++;
  const a = PCC_SKY[i];
  const b = PCC_SKY[i + 1];
  const k = (e - a[0]) / (b[0] - a[0]);
  const top = pccSmooth((alt - 1) / 15) * 0.85;
  return [0, 1, 2].map(function (j) { return pccMix(pccMix(a[2][j], b[2][j], k), pccMix(a[1][j], b[1][j], k), top); });
}

const PCC_RING_STEPS = 240;

/* The ring of a day: 240 colours averaged over about an hour, so that no step
   is visible between day, twilight and night. */
function pccRingColors(d0, place) {
  const n = PCC_RING_STEPS;
  const raw = [];
  for (let i = 0; i < n; i++) raw.push(pccSkyColor(pccAltitude(d0 + i / n * PCC_DAY, place.lat, place.lon)));
  return raw.map(function (_, i) {
    const o = [0, 0, 0];
    let w = 0;
    for (let k = -7; k <= 7; k++) {
      const a = 8 - Math.abs(k);
      const c = raw[(i + k + n) % n];
      w += a;
      for (let j = 0; j < 3; j++) o[j] += c[j] * a;
    }
    return "rgb(" + o.map(function (v) { return Math.round(v / w); }).join(",") + ")";
  });
}

/* A colour option: a Home Assistant colour name ("accent", "teal"...) or any
   CSS colour. Returns a CSS value. */
function pccCssColor(value, fallback) {
  const v = typeof value === "string" ? value.trim() : "";
  const name = v || fallback;
  if (name === "primary") return "var(--primary-color, #009ac7)";
  if (name === "accent") return "var(--accent-color, #ff9800)";
  return /^[a-z]+(-[a-z]+)*$/.test(name) ? "var(--" + name + "-color, " + name + ")" : name;
}

/* ------------------------------------------------------------------ */
/* The Earth                                                           */
/* ------------------------------------------------------------------ */

/* n: size of the geodesic grid. cells: one bit per cell, 1 = land. coasts and
   lakes: rings of [dlon, dlat...] in tenths of a degree, each point relative to
   the previous one. Generated by scripts/make-earth.cjs from Natural Earth. */
const PCC_EARTH = {
  n: 19,
  cells: "AID//3/A/wH8A/gD+AF8IA9gAAAAAAAAAABwMQAAgAAAAAQMBg6Dc/zP//7///////8BAAAAIABAAAAAIAAAAAAAAAAAAAAAAACAsAIAwB/AP8A/8A88wQMcQAAAAAAAAAAAAAAAAAABgAEgAAAAAAAAAAAAAADg7v//D/cYf4AfwK/idz9///f///////9/AAh8PcB/gH/AP/if//c9A0gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gARzk8OPn5/OcCQAAAAAAAAAAAAADwAN4AAc4wCAhoQAA4AsAgL8IgA8APAAcAAAAAAAAAAAAAAAAgLD//wAAAD4APACAAYABkAEYgIGfv////////1UBwAeAD4AHwAEwAAAAAAAAAAAAAID/HwAA+APwA/AB+AAewAMc4IABA4NBADAAfwD8Af4B/oA/4AEcAAAAAAAAAAA08GTgcnAc2AMLPOKBBovIxzkvAAAAAAAAAAAAAAAAAHDg4fP//wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAC+AAf8IEPPnhgIIQB+P/x//H/+X/+z//9n3/88HgcAgA=",
  coasts: [[1432,-120,6,-23,7,1,8,-7,11,-41,24,-13,9,-21,10,0,1,-11,17,-13,7,-12,4,-27,-7,-27,-30,-61,-35,-16,-9,9,-8,-1,2,4,-14,-9,-21,4,-16,12,-5,18,-11,-2,-1,14,-12,-10,9,26,-22,-23,-14,24,-31,10,-52,-8,-27,-17,-33,0,-23,-11,-16,3,-10,5,7,24,-7,25,-18,32,6,-3,-3,9,7,-7,-8,19,6,25,1,-6,26,18,43,11,19,32,7,-11,0,13,12,-2,-4,9,17,15,14,0,7,-7,-1,-6,5,5,10,-3,-2,7,12,20,21,3,-7,9,30,-10,9,4,2,-6,8,2,-14,-27,37,-24,13,-3,9,15,11,54,7,-13],[1783,-174,4,-7,-13,0,9,7],[1642,-202,27,-19,-1,-3,-19,11,-7,11],[1277,8,10,8,-4,-9,6,-5,-10,1,5,-12,-7,7,-3,13,6,11,-3,-14],[692,-491,13,0,-17,-6,3,10,1,-4],[1173,84,19,21,3,8,2,-8,-24,-21],[1225,116,6,-3,-11,-9,-1,15,6,-3],[1231,91,-7,7,8,12,-1,-19],[1246,113,4,-13,-7,15,3,-2],[1252,125,5,-15,-14,16,9,-1],[1207,135,8,-4,-1,-8,-7,12],[1560,-67,-7,0,-6,13,13,-13],[1530,-48,-7,12,-15,10,22,-15,0,-7],[1385,-83,-8,-1,11,10,-3,-9],[1298,-29,8,-2,2,-8,-10,6,-19,-2,3,6,16,0],[1269,-31,0,-7,-8,4,8,3],[1228,-86,-30,-1,8,5,17,-4,6,5,-1,-5],[1200,-94,8,-6,-4,-3,-14,7,10,2],[1182,-83,9,-4,-23,-3,4,6,8,-3,-2,6,4,-2],[1060,-17,8,-9,-1,-5,-16,11,9,3],[216,786,33,-8,-21,-5,-12,13],[239,355,23,-5,-14,-1,-9,6],[345,356,-15,-10,-7,5,22,5],[126,558,-7,-10,-9,9,12,4,4,-3],[-981,-719,20,-7,-60,6,40,1],[-589,-513,11,-3,-16,-7,5,10],[-745,-491,-1,-9,-10,3,7,10,4,-4],[-618,491,-27,8,16,-2,11,-6],[-611,459,8,4,5,-4,-15,-3,9,14,-7,-11],[-773,185,11,-6,-10,-2,-11,6,10,2],[-661,184,5,-2,-16,-2,0,5,11,-1],[-1327,541,2,-4,8,4,-8,-9,-2,9],[1519,-43,5,0,-3,-12,-16,-8,-22,6,15,2,3,5,1,-5,7,1,10,11],[1273,-84,-37,-19,16,17,21,2],[1450,-408,13,-4,19,3,-2,-23,-3,3,-17,-6,-10,27],[965,811,7,-9,-56,1,36,10,13,-2],[977,802,17,-14,-63,7,19,6,27,1],[1029,793,18,-10,-54,-3,30,14,6,-1],[1400,758,8,-2,7,5,10,-13,-45,0,8,14,12,-4],[1733,-349,10,-3,4,-16,7,-4,1,7,6,-11,24,-1,-32,-39,-1,15,-14,8,11,22,-19,27,3,-5],[1731,-413,11,3,-34,-49,-15,-7,-26,4,62,57,2,-8],[1260,93,6,-21,-4,-9,-5,10,-4,-17,-12,8,1,10,-5,4,-3,-4,-8,4,-7,-7,3,8,12,8,4,-7,17,10,0,8,5,-5],[1211,186,12,-1,2,-14,-11,-18,4,-11,20,-4,3,-12,-15,13,0,-7,-8,7,-12,-1,3,8,-8,3,-3,14,5,-2,3,24,5,1],[1335,-7,6,-1,1,-15,9,-10,28,18,66,-23,13,-10,-1,-6,19,-7,2,-6,-8,-1,2,-6,14,-17,6,1,7,-10,9,-2,-5,-5,-25,6,-18,20,-15,5,-23,-6,12,-6,-8,-5,-15,1,-10,13,-12,-4,-2,10,5,1,-6,3,-3,12,-43,19,-2,7,-8,-10,-10,13,17,2,2,5,-16,-1,-4,6,-9,2,14,10,11,-3],[1249,10,-11,-7,-35,1,-3,-8,7,-10,27,6,-20,-11,15,-25,-13,-4,-9,21,-3,-29,-8,0,0,16,-8,13,15,37,8,3,28,-4,12,8,-2,-7],[1074,-60,13,-8,17,-1,4,5,17,-5,5,-8,14,-1,2,-9,-67,10,-26,9,8,9,13,-1],[965,52,10,0,30,-30,5,1,20,-17,-4,-4,11,1,-3,-9,10,-4,3,-16,7,2,6,-7,-3,-27,-11,3,0,-4,-21,17,-39,61,-34,37,13,-4],[1168,67,4,2,3,-10,18,-5,-10,-4,2,-6,-10,-3,3,-4,-7,-1,19,-26,-11,1,-3,-19,-13,-10,2,-6,-5,-12,-13,-6,-4,10,-6,-3,-7,6,-11,-7,-2,7,-14,-1,-3,17,-9,9,0,19,5,5,16,-6,3,13,15,5,10,14,14,4,14,17],[678,762,-64,-9,-50,-20,-26,5,21,14,116,18,3,-8],[553,733,19,-27,-57,10,18,16,20,1],[1428,544,19,-56,0,-2,-15,7,2,-33,-16,5,10,79],[1438,441,10,-2,6,4,4,-9,-18,-5,-8,-9,-27,6,7,-8,-12,-3,19,40,19,-14],[1412,414,7,-23,-20,-42,1,8,-11,-11,-21,5,1,-8,-12,-8,-10,13,-24,-5,-2,-5,-12,5,20,12,29,0,10,19,4,-6,11,4,26,43,3,-1],[1344,343,-2,-11,-6,3,-7,-7,-9,5,9,8,15,2],[1312,336,8,-7,-13,-19,-11,23,11,6,5,-3],[1210,226,-2,-7,-7,18,14,16,4,-3,-9,-24],[1109,200,-8,-16,-14,1,6,14,16,1],[800,98,18,-24,-4,-12,-13,0,-4,20,4,14,3,-1,-4,3],[495,-124,10,-30,-3,-6,-5,5,-3,-28,-18,-56,-9,-12,-12,-5,-12,4,-10,29,11,24,-5,23,5,14,27,8,9,7,-1,10,9,4,0,9,4,3,3,-3],[-452,-788,17,-14,-63,-6,-45,2,66,28,25,-10],[-597,-803,-9,-6,-60,7,50,-1,10,6,9,-6],[-701,-692,9,-33,-36,-1,1,3,25,1,-21,6,-17,-6,-14,4,12,4,20,1,-5,2,28,0,-21,21,19,-2],[-692,-527,39,-22,-66,3,16,1,-2,9,15,-8,-14,16,12,1],[-818,232,20,-3,57,-27,-36,-3,5,7,-9,2,-6,8,-31,6,0,5,-31,-8,31,13],[209,802,60,0,-13,-8,-55,1,-22,6,30,1],[168,799,46,-12,-47,-21,-27,9,29,4,-32,1,31,7,-36,-5,-25,13,30,4,3,-6,6,5,17,-8,5,9],[96,409,0,-17,-10,-3,-4,20,10,4,4,-4],[95,428,-3,-14,-6,10,9,4],[156,382,-5,-15,-27,11,32,4],[-527,699,-11,-6,-10,9,21,-3],[-1272,506,17,-3,16,-19,-12,4,3,4,-7,-3,-6,8,-18,4,7,5],[-720,197,20,0,17,-11,-27,-3,-4,-7,-7,6,-23,1,20,3,-3,8,-7,3,14,0],[-496,-2,12,-1,-4,-11,-17,-4,-1,15,10,1],[-31,585,-10,-9,23,-1,-15,-11,6,-1,-11,-2,21,-5,17,-27,17,-1,-13,-13,10,-3,-70,-11,32,16,-9,-3,-19,3,12,8,-3,6,16,2,-1,8,-8,4,6,5,-20,-2,4,11,-5,3,-6,-9,5,15,-9,-1,11,19,19,-1],[-72,551,11,1,6,-7,-8,-5,0,-18,-35,-7,-6,7,16,5,-11,-1,10,6,-12,2,0,8,16,0,2,9,11,0],[-1798,689,57,-27,21,8,23,-9,-35,-18,-37,13,-15,-1,-1,9,-15,-13,2,38],[-155,662,9,2,-2,-6,12,-3,-10,-11,-41,-10,-40,4,11,8,-24,3,22,5,-27,1,10,7,11,-3,-5,5,18,-11,9,8,21,-4,-2,5,28,0],[-1556,190,-3,13,7,-3,-4,-10],[-866,710,50,27,7,-18,52,7,7,-14,31,4,5,-15,15,7,15,-3,-17,-5,27,0,-19,-5,26,-3,-26,-3,26,-4,-2,-4,7,2,-2,-5,15,2,12,-12,16,2,8,-4,-23,-17,-18,9,10,5,-14,-3,-12,6,-17,-4,43,-25,-7,-11,-28,11,-10,0,26,-18,-50,12,-20,15,-47,-1,7,10,18,-7,19,7,14,18,-25,17,-19,-3,9,6,-34,13,-18,-9,-79,8,-4,26,41,7,-15,-28],[-695,830,10,-3,49,1,23,-5,-173,-32,41,-3,-14,-8,-62,-7,38,-3,0,-4,-25,-4,-17,5,-71,-2,18,13,31,-4,20,4,-24,-3,-17,13,50,2,-25,0,-22,13,28,-1,32,-6,36,18,-94,-8,30,5,-47,-4,31,6,-47,-3,20,5,-28,-1,-12,3,67,7,54,-5,-7,10,42,-4,65,5],[-943,718,14,-21,24,-2,3,-12,11,10,9,-4,8,-17,19,26,29,-1,13,-22,-22,-11,-15,6,11,-8,-28,3,-6,-11,-24,5,-17,1,44,-8,-17,-12,-21,-4,-29,5,12,-5,7,1,11,-4,-41,-28,-2,-14,7,-8,11,4,4,-18,22,3,49,-16,3,-5,30,0,6,-29,11,-4,-2,-7,8,2,8,-5,9,15,-13,24,32,17,-4,14,-16,8,4,37,44,2,23,-13,19,-2,-12,-10,10,-1,4,-6,-9,-5,18,-1,-6,-8,27,9,3,-4,15,19,10,-20,9,2,-7,-5,13,-1,-5,-4,12,-5,-12,-2,11,-8,11,-2,-3,-7,8,2,0,-5,5,4,19,-6,-29,-13,29,9,1,-7,13,0,3,-14,-44,-18,-64,-1,-32,-20,-13,3,11,-3,-1,-5,-47,-27,65,36,36,5,3,-7,-24,-4,20,-3,-6,-6,8,-9,17,-6,8,3,9,-6,-32,-7,-12,-11,-6,10,27,9,-15,0,6,4,-45,-12,-22,-23,11,-6,-41,-9,0,4,-9,-23,-2,11,-4,-2,5,-14,-9,-12,-1,24,-3,-15,-9,3,2,5,-3,-3,10,-12,-1,-4,-9,3,13,-4,5,-11,-4,9,-8,-7,9,0,0,-4,-12,-1,6,-7,-44,-24,-7,-15,14,-41,-4,-16,-6,-1,-6,9,-10,15,3,4,-4,-1,1,11,-13,12,-13,-4,-10,8,-39,-1,-1,-3,9,-1,0,-10,-8,5,-11,-2,-6,5,-31,-1,-28,-22,7,-15,-8,-34,7,-19,13,-19,15,-6,29,3,11,25,34,6,-19,-57,39,1,16,-8,-5,-39,18,-24,30,6,13,-4,10,-12,-1,7,13,9,2,11,38,18,5,-4,-9,-4,4,-9,-5,-9,5,-8,5,7,-4,13,17,5,-5,4,3,3,4,-7,12,-3,3,-7,19,1,11,-5,14,4,-6,1,24,1,-10,-2,2,-4,19,-7,-5,-10,11,2,14,-9,1,-13,7,4,8,-13,2,5,26,-1,2,-5,4,4,26,-17,5,-20,8,-9,-28,-28,18,7,5,-11,11,3,-3,-10,15,20,8,1,26,-11,0,-15,5,7,8,1,34,-5,28,-20,18,-4,6,-20,-4,-16,-30,-39,-7,0,-3,-49,-18,-43,-10,-9,-26,-2,-41,-23,-1,-32,-32,-35,14,17,-7,4,-14,-31,-15,-16,-36,2,-4,20,-3,-20,18,-19,-8,-17,-23,-7,-25,0,-1,-21,-27,0,1,-12,14,-6,-14,0,7,-3,-10,-6,-3,-14,-13,-3,-7,-7,18,-19,-17,-11,-4,-10,-11,0,-5,-16,11,-7,-24,-5,-5,-11,-11,5,6,-1,6,7,-13,-7,-6,3,4,4,12,2,-12,1,-4,-6,-9,5,-3,5,16,-3,2,6,-6,4,5,-4,-9,-2,-16,12,5,4,8,-5,-8,29,12,-1,-13,4,4,9,-14,1,17,13,2,-12,11,20,-5,7,9,24,-14,-2,-3,7,3,37,20,36,2,48,11,105,-55,38,-39,75,-13,10,-2,18,16,17,-1,5,-5,-6,-6,4,0,12,6,5,2,14,12,4,3,12,15,15,-4,3,1,24,-10,15,6,0,-3,4,-13,5,-11,-8,5,-7,-7,-3,-4,7,-18,2,-21,20,-1,-5,-6,4,0,11,-20,18,2,5,-10,-2,-29,8,-30,23,4,-3,-9,4,-16,-7,-69,26,-21,17,-3,26,-23,25,-13,6,1,8,-24,20,-13,27,-9,4,-10,3,3,-19,30,-33,9,-24,13,-8,-5,-6,-22,19,-1,11,-10,10,-4,-2,-14,10,9,0,1,7,-18,16,-17,33,-10,7,-21,6,-18,26,9,9,-15,-1,-13,23,11,59,-9,1,-6,21,19,-3,-2,-10,8,9,-27,29,-15,-4,-1,6,-12,1,7,16,-11,-10,-6,21,-9,-6,-7,4,7,18,-4,-4,0,8,-8,-11,-46,46,-12,-12,-32,13,4,5,-47,0,-6,7,-12,-2,-4,6,-16,-2,1,3,-39,-20,21,23,-89,-54,-48,-13,65,43,-22,-7,-14,7,-17,-5,2,21,-20,-9,3,11,-15,0,-11,8,51,32,-50,-3,-20,11,36,9,8,0,0,-5,27,1,-14,7,8,-4,14,-1,-66,20,49,19,-2,-1,56,12,5,-6,8,3,10,-3,19,0,4,-3,87,-4,79,-14,73,19,23,-12,11,8,3,-8,22,4,49,-9,16,1,2,-11,53,1,28,-16,15,22,-25,-4,0,4,21,3,18,-9,28,-3,30,4,11,-5,1,9,16,-19,15,52],[-935,750,-12,-4,1,10,11,-6],[-1000,739,28,-1,-20,-24,-35,14,27,11],[-849,653,4,2,25,-9,1,-6,16,-2,-7,-3,-23,6,-22,-10,-3,6,-14,-1,17,23,6,-6],[-795,737,23,-2,11,-6,-34,-1,0,9],[-977,765,-25,-15,-19,13,22,-4,22,6],[-1034,793,34,-15,-11,4,-37,2,14,9],[-919,811,69,-18,-64,-11,1,12,-38,-1,-17,8,49,10],[-943,769,8,-5,22,3,20,-4,4,-8,73,3,22,-9,-121,-2,-16,17,-22,-1,-16,4,26,2],[-1083,761,14,-4,10,3,-2,-9,-74,-7,25,8,-47,-2,-9,11,21,4,34,-10,20,0,3,13,5,-7],[-932,742,28,-3,-48,-19,20,22],[-974,696,21,-8,-22,-3,-21,5,22,6],[-1145,726,45,4,22,-14,10,17,23,-22,35,-10,-9,-11,-32,-1,-16,5,-64,-9,-41,16,56,2,-22,4,-38,-1,23,9,-26,-1,-11,4,44,16,1,-8],[-1197,741,22,1,21,-8,-77,-23,-27,9,45,25,16,-4],[-555,515,-13,-19,6,5,7,-1,-6,-4,9,-1,-2,-4,18,2,-5,-9,11,3,-9,-7,1,-3,9,4,-2,-14,-5,-1,0,5,-6,-2,0,10,-16,-10,10,8,-44,-1,22,34,15,5],[-300,836,42,-3,-62,-3,69,2,35,-6,-83,-5,56,-4,30,4,-19,-13,36,8,82,-1,-88,-15,-15,-23,22,0,12,-8,-43,-2,31,-9,0,-6,-27,-1,29,-6,-30,-2,18,-8,-18,-2,-32,6,-21,-8,35,3,21,-5,-3,-8,-23,9,-21,-3,19,2,-3,-6,31,-6,5,-12,-9,4,-9,-4,-38,11,14,-4,-34,-8,25,1,-8,-5,51,0,-42,-13,-45,-6,-13,3,-23,-20,-32,-8,-4,8,-29,-13,5,-14,-23,-10,8,-8,-18,-13,6,-7,-21,3,7,5,-13,-1,1,6,-22,-5,-7,14,-8,-1,-7,5,5,5,-6,-2,-11,8,15,8,-9,8,-12,-9,10,15,-21,-2,20,13,-24,-7,12,7,-13,1,-1,4,32,1,-31,0,34,17,0,8,-42,7,38,-3,-3,6,-20,2,12,5,-16,-1,-3,8,-16,-10,-32,43,-48,7,-48,-3,0,6,-30,3,47,3,-3,4,-27,-2,-34,7,70,10,50,27,42,-5,-27,6,48,4,9,-7,36,8,53,-7,33,10,-48,3,162,5],[-570,-634,-18,-11,-7,1,-22,-6,7,-13,-17,1,1,-5,-12,4,-17,-11,3,-12,23,2,22,-59,-14,-6,-11,2,-2,-8,-72,-12,-66,1,43,-10,-19,-6,-68,4,37,-9,-59,7,87,-29,127,-7,-37,-4,66,-15,62,14,70,2,5,-6,70,16,152,9,-126,12,21,14,80,14,78,6,9,10,28,5,-18,5,49,10,-9,10,16,-2,5,7,17,-8,8,9,19,1,-2,-6,50,0,6,-4,96,15,26,-6,14,7,50,-4,9,3,4,-7,23,6,13,-5,10,4,25,-6,61,10,9,13,19,-10,35,-5,13,14,64,15,18,-7,1,10,21,-2,-3,8,34,5,33,-6,-8,-8,134,-5,-23,-55,60,35,57,16,131,17,73,-1,33,7,68,-10,36,11,25,-10,-16,-6,119,10,16,-7,15,0,16,9,48,1,12,-3,61,-6,10,1,3,-10,20,3,11,-8,38,0,4,-4,18,-1,8,6,16,-7,24,-2,19,-3,24,-15,0,7,14,-3,30,-1,42,-10,-99,-36,62,-33,-58,-39,34,1,153,-20,-3600,-56,0,56,235,-8,-177,24,148,-7,26,23,87,3,0,10,-99,28,83,-7,0,14,14,3,29,-3,18,8,27,-1,55,10,202,2,6,6,5,-11,25,8,2,-10,126,-1,-43,26,122,-6,21,6,66,-12,18,10,34,-9,82,7,20,10,-19,27,13,0,-1,23,10,-2,27,23,7,-1,42,15,19,2],[180,593,-18,-7,7,-1,-9,-23,-31,-8,-23,44,-24,-17,-25,4,7,10,-12,-3,0,4,18,9,-19,-9,-1,14,26,2,-23,-1,-4,7,18,1,-16,3,26,4,-10,1,9,4,10,-3,0,8,22,-1,6,5,-18,-2,33,15,-1,8,12,2,-8,3,22,6,-4,4,6,-3,-6,7,26,4,-10,2,26,11,4,-3,7,5,-2,-6,5,6,14,-1,-6,4,20,-2,13,10,3,-9,31,9,1,-8,6,7,21,-5,-21,-3,9,-4,23,3,11,-9,28,1,51,-15,2,-9,-25,-7,-68,11,28,-12,3,-16,24,-6,-5,14,29,-6,0,10,24,9,19,-5,-8,27,26,-2,8,-7,-18,-4,16,-6,23,11,36,5,14,6,-5,-7,16,-1,42,8,6,-6,12,14,75,-15,-18,28,30,19,32,-3,8,-42,-21,-18,-24,1,1,-2,29,-3,27,15,-2,10,15,2,28,-14,-12,13,-39,3,10,36,9,-15,32,-4,-29,10,22,0,0,5,49,-7,0,-16,-25,35,63,3,-2,-8,3,21,71,7,-8,2,62,-3,45,19,97,-22,-86,-27,48,7,4,5,34,-14,4,10,84,-7,10,8,42,-2,33,-28,17,12,52,-8,28,18,118,-21,69,0,15,-23,15,11,81,-8,0,13,54,-2,41,-9,-15,-44,-21,5,7,-3,-26,-1,46,-24,-20,5,-67,-28,-12,6,-20,-2,-9,-5,1,6,-14,-7,-13,2,-16,-52,-20,-6,-1,-11,-15,-1,-18,-20,-7,57,77,42,17,16,-21,1,-31,-20,1,13,-28,-1,-23,-26,-39,-3,-17,9,-7,-5,-63,-1,-74,-44,21,-13,12,5,0,-5,2,8,27,-10,-13,-49,-50,-49,-19,-8,-14,6,-20,-16,-1,-8,-21,-11,18,-27,-2,-19,-15,-2,-4,-5,-1,3,-7,-5,-1,27,6,-1,-23,12,7,14,-10,5,-32,-13,11,18,-11,4,-22,-17,-11,0,-3,-5,17,-16,15,7,19,-4,-4,-6,-4,2,-11,-4,-2,-5,-4,1,-10,-14,27,-30,-19,1,19,-10,-17,-7,19,-3,-5,-16,-9,-3,-7,-14,-4,2,3,-5,-8,-2,5,-7,-4,0,-5,-8,-9,-1,3,-3,-7,-6,-5,0,-4,-7,-18,-1,-4,-5,-8,8,0,-9,-31,-9,-1,-10,-4,12,-13,4,-19,-9,-11,-20,32,-36,6,-28,-4,-13,-24,-8,0,-6,-5,3,5,-6,-8,4,4,-6,-14,-8,2,15,-18,8,-6,13,-17,5,1,7,-10,0,-7,-41,5,0,6,-21,28,-19,11,-39,-8,-1,-22,16,-10,33,-20,20,6,35,-12,49,-8,8,-1,-7,-6,1,1,-4,-9,-7,-7,8,-5,-5,4,16,-11,18,5,0,-34,42,-4,-18,-2,7,-4,-7,-1,5,-1,-6,-8,4,0,-4,-5,-1,-2,8,3,-3,-12,-7,-7,-15,-11,-1,-29,-32,-20,-9,-5,-54,-9,-7,5,-4,-10,-1,-9,-10,-9,8,-33,76,-5,57,-6,1,-2,-11,-13,-5,-17,16,12,3,3,5,-17,0,0,8,-12,0,-12,17,-50,-5,-41,7,-6,13,-19,-6,-11,2,-22,12,-14,23,-10,3,-3,-5,-8,0,-3,-6,24,-27,7,-19,2,12,5,-1,-2,-16,28,-1,23,22,2,-19,22,-10,10,-13,-13,-18,-6,-2,-1,-12,-23,-12,-4,-8,-25,-5,-4,-8,-35,-16,-52,-14,-8,40,-34,43,-8,27,-39,44,4,15,-8,-18,-16,22,32,-61,-1,-10,12,-9,6,-32,11,-7,9,-26,38,-30,-8,-10,24,-11,59,16,5,-2,1,-14,-5,-1,-1,-9,-28,-49,-78,-72,-10,-20,-4,-14,7,-9,-2,-14,4,-16,9,-7,2,-41,-10,-16,-52,-33,9,-26,-1,-19,-26,-14,-4,-29,-50,-49,-74,-14,-15,5,-6,15,3,11,-29,44,-8,49,-28,46,9,44,12,16,-8,28,4,6,-11,23,8,2,-9,1,-35,52,7,9,6,-1,-7,4,6,25,-2,10,-14,8,0,-3,-22,-3,-6,13,-18,10,-57,-18,-12,6,-51,-8,-42,28,-12,25,-17,13,3,8,-8,-2,-9,7,0,9,14,1,-10,-1,-11,14,9,9,6,22,-5,15,3,8,-9,7,2,10,40,60,15,5,15,14,7,28,23,14,10,18,6,1,7,-7,27,-1,32,14,84,8,14,-4,-6,-6,6,-11,-10,-10,2,-5,49,-13,5,-10,32,-11,11,5,1,14,15,7,36,-14,39,-7,20,8,15,-5,18,4,16,30,2,23,-15,0,-19,-8,-16,8,-15,-6,-22,5,7,3,-9,0,-1,10,-9,3,8,2,-2,10,-8,1,6,8,31,3,-7,5,22,-1,21,9,50,-11,30,5,0,13,-48,25,10,2,9,7,-7,5,14,7,-40,-9,-2,-7,14,-6,-25,-7,-14,10,11,7,-18,2,-2,3,10,0,-8,6,1,-6,-11,0,-12,-9,0,-9,-7,2,-3,-15,-11,-10,15,-15,-15,0,-13,-9,6,5,-17,4,-13,-3,1,-7,-13,5,7,-13,-7,-3,14,-8,0,-4,-5,3,-5,-1,5,-5,-8,1,5,-11,-13,3,-8,12,20,3,-20,2,-18,20,3,14,-36,17,-14,18,-7,-5,-3,10,-13,-4,1,-12,21,-20,17,-3,-3,-4,26,-13,-2,-4,-14,7,-4,-8,7,-7,-11,-11,-4,21,-46,24,-9,15,-14,5,-27,-13,-20,5,-8,-4,-1,-13,-25,-11,-10,-13,5,-7,-23,-20,-23,-1,-12,-7,-13,13,-21,-3,-2,62,15,6,57,-5,9,22,6,-5,-16,19,4,3,-26,6,-4,7,33,2,-5,10,23,-3,14,15,24,5,-8,1,9,0,12,18,30,1,1,5,12,-3,-17,20,1,10,10,1,-6,4,20,6,3,-13,-14,-14,14,-10,17,5,20,-9,-8,5,43,7,13,-4,17,12,1,-7,5,27,27,-3,-9,19,67,7,-17,8,-55,-9,-16,8,-3,21,42,22,-7,10,-22,0,-16,-20,-34,-14,-1,-18,17,-9,-10,-5],[507,469,-32,-12,-8,-11,37,-43,-9,-2,-5,-22,21,-12,29,1,-11,42,10,-4,8,5,-15,10,-3,-9,-3,16,-23,16,12,1,-1,9,18,-1,0,14,-25,2]],
  lakes: [[-831,423,6,-4,36,12,-14,-11,-27,-5,-1,8],[353,-143,-6,0,-4,9,-3,39,9,-20,-2,-9,6,-19],[347,-1,-15,-20,6,-1,-9,-2,-1,-6,0,5,-5,2,-5,-5,2,27,14,6,9,-9,4,3],[1099,555,-10,-22,-26,-10,-9,-7,-17,1,15,2,13,8,31,31,3,-3],[-964,507,-5,-3,1,13,-5,-3,-19,18,12,12,16,-37],[-1090,628,-48,-18,-34,1,26,8,-14,9,24,-8,46,8],[-1178,664,-34,-16,7,8,-29,-5,21,10,-35,-2,-3,3,52,8,-5,-6,27,3,-1,-3],[-848,458,-15,-11,0,-23,-11,-7,0,32,-6,-2,10,12,4,-3,12,5,6,-3],[-844,465,-30,0,-4,4,-6,-1,-3,4,-16,-6,-6,0,1,4,-13,-3,39,23,17,-2,6,-8,10,-1,5,-14],[-843,465,35,-5,11,-11,-12,-3,-8,7,-7,-23,-5,10,-10,-3,6,13,-15,8,5,7],[308,-86,-16,26,0,27,6,-18,-1,-11,8,-7,7,-18,-4,1]]
};

function pccVector(lon, lat) { return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]; }
function pccNormal(v) { const m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; }

/* Geodesic grid on the sphere: 10 n^2 + 2 cells, hexagons and 12 pentagons.
   Each cell has its centre v and its corners t. The order of the cells never
   changes: PCC_EARTH.cells relies on it. */
function pccGrid(n) {
  const f = (1 + Math.sqrt(5)) / 2;
  const V = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f],
    [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]].map(pccNormal);
  const T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6],
    [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const index = new Map();
  const cells = [];
  const at = function (p) {
    const v = pccNormal(p);
    const k = v.map(function (x) { return Math.round(x * 1e4) + 0; }).join();
    if (!index.has(k)) { index.set(k, cells.length); cells.push({ v: v, t: [] }); }
    return index.get(k);
  };
  T.forEach(function (tri) {
    const A = V[tri[0]];
    const B = V[tri[1]];
    const C = V[tri[2]];
    const g = function (i, j) { return at([0, 1, 2].map(function (q) { return A[q] * (n - i - j) + B[q] * i + C[q] * j; })); };
    const add = function (a, b, c) {
      const m = pccNormal([0, 1, 2].map(function (q) { return cells[a].v[q] + cells[b].v[q] + cells[c].v[q]; }));
      [a, b, c].forEach(function (z) { cells[z].t.push(m); });
    };
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - i; j++) {
        add(g(i, j), g(i + 1, j), g(i, j + 1));
        if (i + j < n - 1) add(g(i + 1, j), g(i + 1, j + 1), g(i, j + 1));
      }
    }
  });
  cells.forEach(function (c) {
    const v = c.v;
    const u = pccNormal(Math.abs(v[2]) < 0.9 ? [-v[1], v[0], 0] : [0, -v[2], v[1]]);
    const w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]];
    const angle = function (p) {
      return Math.atan2(p[0] * w[0] + p[1] * w[1] + p[2] * w[2], p[0] * u[0] + p[1] * u[1] + p[2] * u[2]);
    };
    c.t.sort(function (a, b) { return angle(a) - angle(b); });
  });
  return cells;
}

/* Rings of the coastlines as vectors, with long edges split so that they
   follow the parallels. */
function pccRings(list) {
  return list.map(function (a) {
    const out = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < a.length; i += 2) {
      const px = x;
      const py = y;
      x += a[i];
      y += a[i + 1];
      const n = i ? Math.max(1, Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)) / 40)) : 1;
      for (let k = 1; k <= n; k++) {
        out.push(pccVector((i ? pccMix(px, x, k / n) : x) / 10 * PCC_RAD, (i ? pccMix(py, y, k / n) : y) / 10 * PCC_RAD));
      }
    }
    return out;
  });
}

let pccEarthCache = null;
function pccEarth() {
  if (pccEarthCache) return pccEarthCache;
  const bits = atob(PCC_EARTH.cells);
  const cells = pccGrid(PCC_EARTH.n);
  cells.forEach(function (c, i) { c.land = (bits.charCodeAt(i >> 3) >> (i & 7)) & 1; });
  pccEarthCache = { cells: cells, coasts: pccRings(PCC_EARTH.coasts), lakes: pccRings(PCC_EARTH.lakes) };
  return pccEarthCache;
}

/* The view: from above the pole, a little wider than a real one so that it
   reaches 18 degrees beyond the equator and the continents near the edge are
   not squashed. South of the equator it is the South Pole, with the turn of
   the Earth reversed. */
const PCC_EDGE = 108 * PCC_RAD;
const PCC_BEND = 0.74;

/* Returns a function: vector on the sphere -> [x, y, r] with r = 1 at the edge,
   y up, and the longitude "noon" (radians) at the top. */
function pccView(noon, south) {
  const s = Math.sin(noon);
  const c = Math.cos(noon);
  const side = south ? -1 : 1;
  const max = Math.sin(PCC_EDGE * PCC_BEND);
  return function (v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    const up = v[0] * c + v[1] * s;
    const across = (v[0] * s - v[1] * c) * side;
    const a = Math.min(PCC_EDGE * 1.12, Math.acos(pccClamp(v[2] * side / len, -1, 1)));
    const r = Math.sin(a * PCC_BEND) / max;
    const k = r / (Math.hypot(up, across) || 1);
    return [across * k, up * k, r];
  };
}

/* 1 in full daylight, 0 at night: from the cosine of the angle to the sun. */
function pccDaylight(v, sun) { return pccSmooth((v[0] * sun[0] + v[1] * sun[1] + v[2] * sun[2] + 0.3) / 0.45); }

/* ------------------------------------------------------------------ */
/* The moon                                                            */
/* ------------------------------------------------------------------ */

/* The largest maria: latitude, longitude and radius in degrees. */
const PCC_MARIA = [[33, -16, 18], [28, 17, 11], [8, 31, 14], [17, 59, 8], [-8, 51, 12], [-15, 35, 6], [-21, -17, 11],
  [-24, -39, 7], [18, -55, 19], [-2, -42, 14], [-10, -23, 7], [56, 0, 9], [55, -28, 8], [4, -3, 7]].map(function (q) {
  const la = q[0] * PCC_RAD;
  const lo = q[1] * PCC_RAD;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), q[2] * PCC_RAD];
});

/* SVG path of the lit part of a moon of radius r, for a phase from 0 to 1. */
function pccMoonPath(p, r) {
  const u = p > 0.5 ? 1 - p : p;
  const k = Math.cos(u * PCC_TAU);
  const right = p <= 0.5;
  return "M0 -" + r + "A" + r + " " + r + " 0 0 " + (right ? 1 : 0) + " 0 " + r +
    "A" + Math.abs(k * r).toFixed(2) + " " + r + " 0 0 " + ((k > 0) === right ? 0 : 1) + " 0 -" + r + "Z";
}

/* Pixels of a moon of n x n, lit from the direction of its phase. */
function pccMoonPixels(data, n, p, dark, south) {
  const lx = Math.sin(p * PCC_TAU);
  const lz = -Math.cos(p * PCC_TAU);
  const shade = dark ? [46, 53, 78] : [112, 125, 160];
  const lit = [246, 245, 240];
  const turn = south ? -1 : 1;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n * 2 - 1) * turn;
      const v = (1 - (j + 0.5) / n * 2) * turn;
      const d = u * u + v * v;
      if (d > 1.04) continue;
      const z = Math.sqrt(Math.max(0, 1 - d));
      let mare = 0;
      for (const m of PCC_MARIA) {
        mare = Math.max(mare, pccClamp((m[3] - Math.acos(pccClamp(u * m[0] + v * m[1] + z * m[2], -1, 1))) / 0.12 + 0.5, 0, 1));
      }
      const albedo = 1 - 0.24 * mare;
      const e = u * lx + z * lz;
      const b = pccClamp(e / 0.1 + 0.35, 0, 1);
      const light = (0.84 + 0.16 * pccClamp(e * 2, 0, 1)) * albedo;
      const k = (j * n + i) * 4;
      for (let q = 0; q < 3; q++) data[k + q] = pccMix(shade[q] * (0.7 + 0.3 * albedo), lit[q] * light, b);
      data[k + 3] = 255 * pccClamp((1 - Math.sqrt(d)) * n / 2 + 0.5, 0, 1);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Place and model                                                     */
/* ------------------------------------------------------------------ */

function pccNumber(v) {
  if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return isFinite(n) ? n : null;
}

/* Where the card looks from: the configured place (at sea level) or the home. */
function pccPlace(hass, config) {
  const la = pccNumber(config && config.latitude);
  const lo = pccNumber(config && config.longitude);
  const c = (hass && hass.config) || {};
  const own = la !== null && lo !== null;
  const lat = own ? la : pccNumber(c.latitude);
  const lon = own ? lo : pccNumber(c.longitude);
  if (lat === null || lon === null) return null;
  /* at the very pole every direction is the same: stay a step away from it */
  return { lat: pccClamp(lat, -89.8, 89.8), lon: lon, elevation: own ? 0 : Math.max(0, pccNumber(c.elevation) || 0) };
}

/* The entity opened by the moon tile: the configured one, or the sensor of the
   Moon integration. */
function pccMoonEntity(hass, config) {
  if (config && config.moon_entity) return config.moon_entity;
  const ents = (hass && hass.entities) || {};
  return Object.keys(ents).find(function (id) { return ents[id] && ents[id].platform === "moon" && id.indexOf("sensor.") === 0; }) || null;
}

/* Cells of the details section, in order. */
const PCC_CELLS = [
  { id: "first_light", icon: "mdi:weather-sunset-up" },
  { id: "sunrise", icon: "mdi:white-balance-sunny" },
  { id: "noon", icon: "mdi:sun-clock" },
  { id: "sunset", icon: "mdi:weather-sunset-down" },
  { id: "last_light", icon: "mdi:weather-night" },
  { id: "golden", icon: "mdi:camera-iris" },
  { id: "day_length", icon: "mdi:timer-sand" },
  { id: "next_full", icon: "mdi:moon-full", moon: true },
  { id: "next_new", icon: "mdi:moon-new", moon: true }
];

/* Everything the card writes for the instant t. */
function pccModel(hass, place, t, lang) {
  const zone = pccZone(hass);
  const T = function (k, v) { return pccT(lang, k, v); };
  const clock = function (x) { return x === null ? "\u2013" : pccClock(hass, x); };
  const d0 = pccMidnight(zone, t);
  const d1 = pccMidnight(zone, d0 + 26 * PCC_HOUR);
  const day = pccSunDay(d0, d1, place);
  const before = pccSunDay(pccMidnight(zone, d0 - 2 * PCC_HOUR), d0, place);
  const next = pccNextSun(t, place);
  const up = pccAltitude(t, place.lat, place.lon) > pccHorizon(PCC_SUN_RADIUS, place.elevation);
  const m = { t: t, d0: d0, d1: d1, up: up, day: day, date: pccDate(hass, t), clock: pccClock(hass, t) };
  const near = next && next.t - t < PCC_DAY;
  if (near) {
    m.big = pccDuration(lang, next.t - t);
    m.bigLabel = T(up ? "to_sunset" : "to_sunrise");
    m.sun = T(up ? "sunset_at" : "sunrise_at", { t: clock(next.t) });
    m.sunNote = T("in_time", { d: m.big });
  } else {
    m.sun = m.big = T(up ? "midnight_sun" : "polar_night");
    m.sunNote = m.bigLabel = next ? T("until_date", { d: pccDate(hass, next.t) }) : T("all_year");
  }
  const ph = pccPhase(t);
  const mc = pccCrossings(t, t + PCC_DAY * 1.1, PCC_MOON_HORIZON, place.lat, place.lon, true)[0];
  m.moonUp = pccAltitude(t, place.lat, place.lon, true) > PCC_MOON_HORIZON;
  m.phase = ph.p;
  m.phaseIndex = Math.round(ph.p * 8) % 8;
  m.phaseName = T("phases")[m.phaseIndex];
  m.moonNote = Math.round(ph.f * 100) + "%, " +
    (mc ? T(mc.up ? "moon_rises" : "moon_sets", { t: clock(mc.t) }) : T(m.moonUp ? "moon_up" : "moon_down"));
  const diff = Math.round((day.light - before.light) / PCC_MIN);
  const ago = function (x) {
    const n = pccDaysBetween(zone, t, x);
    return n <= 0 ? T("today") : n === 1 ? T("in_day") : T("in_days", { n: n });
  };
  const full = pccNextPhase(t, 0.5);
  const fresh = pccNextPhase(t, 0);
  m.light = pccDuration(lang, day.light);
  m.cells = [
    { id: "first_light", v: clock(day.dawn) },
    { id: "sunrise", v: clock(day.rise) },
    { id: "noon", v: clock(day.noon) },
    { id: "sunset", v: clock(day.set) },
    { id: "last_light", v: clock(day.dusk) },
    { id: "golden", v: day.gold0 !== null && day.gold1 !== null ? clock(day.gold0) + " \u2013 " + clock(day.gold1) : "\u2013" },
    { id: "day_length", v: m.light, n: diff ? T("vs_yesterday", { d: (diff > 0 ? "+" : "\u2212") + pccDuration(lang, diff * PCC_MIN) }) : T("same_as_yesterday") },
    { id: "next_full", v: full ? pccDate(hass, full) : "\u2013", n: full ? ago(full) : "" },
    { id: "next_new", v: fresh ? pccDate(hass, fresh) : "\u2013", n: fresh ? ago(fresh) : "" }
  ];
  return m;
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

/* Drawing units: the stage is 430 x 372, scaled to the width of the card. */
const PCC_W = 430;
const PCC_H = 372;
const PCC_CX = 215;
const PCC_CY = 186;
const PCC_EARTH_R = 102;
const PCC_RING_IN = 110;
const PCC_RING_OUT = 136;
const PCC_RING_MID = 123;
const PCC_MOON_R = 147;
const PCC_HOURS_R = 166;

function pccDisc(g, x, y, r, color) {
  g.beginPath();
  g.arc(x, y, r, 0, PCC_TAU);
  g.fillStyle = color;
  g.fill();
}

/* Cuts a shape out of what is already drawn, so that the background of the
   card shows through, whatever it is. */
function pccCut(g, draw) {
  g.save();
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = g.strokeStyle = "#000";
  draw();
  g.restore();
}

function pccDrawEarth(g, view, sun, south, colors, dark) {
  const E = pccEarth();
  const Q = PCC_EARTH_R;
  const side = south ? -1 : 1;
  const edge = Math.cos(PCC_EDGE);
  const xy = function (v) { const p = view(v); return [PCC_CX + Q * p[0], PCC_CY - Q * p[1]]; };
  const trace = function (rings) {
    g.beginPath();
    rings.forEach(function (r) {
      if (!r.some(function (v) { return v[2] * side > edge; })) return;
      r.forEach(function (v, i) { const q = xy(v); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
      g.closePath();
    });
  };
  g.save();
  g.beginPath();
  g.arc(PCC_CX, PCC_CY, Q, 0, PCC_TAU);
  g.clip();
  /* faint sea and continents under the hexagons: the coasts stay readable at night */
  g.globalAlpha = 0.1;
  g.fillStyle = colors.sea;
  g.fillRect(PCC_CX - Q, PCC_CY - Q, Q * 2, Q * 2);
  trace(E.coasts);
  g.globalAlpha = 0.2;
  g.fillStyle = colors.land;
  g.fill("evenodd");
  E.cells.forEach(function (c) {
    if (c.v[2] * side < edge - 0.05) return;
    const e = pccDaylight(c.v, sun);
    const z = c.land ? pccMix(0.36, 0.9, e) : pccMix(0.2, 0.84, e);
    g.globalAlpha = pccMix(0.8, 1, e) * (c.land ? 1 : 0.8);
    g.fillStyle = c.land ? colors.land : colors.sea;
    g.beginPath();
    c.t.forEach(function (t, i) {
      const q = xy([pccMix(c.v[0], t[0], z), pccMix(c.v[1], t[1], z), pccMix(c.v[2], t[2], z)]);
      if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
    });
    g.closePath();
    g.fill();
  });
  g.globalAlpha = 1;
  const shade = g.createRadialGradient(PCC_CX, PCC_CY, Q * 0.62, PCC_CX, PCC_CY, Q);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0," + (dark ? 0.38 : 0.13) + ")");
  g.fillStyle = shade;
  g.fillRect(PCC_CX - Q, PCC_CY - Q, Q * 2, Q * 2);
  g.restore();
}

/* colors: the ring from pccRingColors; start: canvas angle of midnight; turn:
   +1 when the hours go clockwise (southern hemisphere), -1 otherwise. */
function pccDrawRing(g, colors, start, turn) {
  const n = colors.length;
  if (g.createConicGradient) {
    const q = g.createConicGradient(start, PCC_CX, PCC_CY);
    for (let i = 0; i <= n; i++) q.addColorStop(i / n, colors[(turn > 0 ? i : n - i) % n]);
    g.fillStyle = q;
    g.beginPath();
    g.arc(PCC_CX, PCC_CY, PCC_RING_OUT, 0, PCC_TAU);
    g.arc(PCC_CX, PCC_CY, PCC_RING_IN, PCC_TAU, 0, true);
    g.fill();
    return;
  }
  /* older browsers of wall tablets */
  g.lineWidth = PCC_RING_OUT - PCC_RING_IN;
  colors.forEach(function (c, i) {
    const a = start + turn * i / n * PCC_TAU;
    const b = start + turn * (i + 1.3) / n * PCC_TAU;
    g.strokeStyle = c;
    g.beginPath();
    g.arc(PCC_CX, PCC_CY, PCC_RING_MID, Math.min(a, b), Math.max(a, b));
    g.stroke();
  });
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const PCC_STYLE = `
:host { display: block; --pcc-sun: #ffb300; --pcc-sun-text: #a85a00; --pcc-moon: #4a58ad; }
:host([dark]) { --pcc-sun-text: #ffc046; --pcc-moon: #aab4ea; }
ha-card { overflow: hidden; padding: 16px; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px;
  color: var(--primary-text-color); }
button { font: inherit; color: inherit; border: none; margin: 0; padding: 0; background: none; text-align: start; }
button:not(:disabled) { cursor: pointer; }
button:focus-visible, .ring:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
[hidden] { display: none !important; }
.head { display: flex; align-items: center; gap: 10px; min-height: 44px; }
.ico { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none;
  color: var(--pcc-sun-text); background: rgba(255, 179, 0, .2); }
.tx { flex: 1; min-width: 0; }
.t1 { font-size: 14px; font-weight: 500; line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.t2 { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.next { text-align: end; flex: none; max-width: 55%; }
.next .n1 { font-size: 20px; font-weight: 500; line-height: 24px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.now { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none;
  color: var(--pcc-sun-text); background: rgba(255, 179, 0, .2); }
.stage { position: relative; margin: 0 -16px; display: flex; justify-content: center; }
canvas { display: block; flex: none; }
.ring, .globe { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 50%; cursor: grab; }
.ring { width: calc(316px * var(--k, 1)); height: calc(316px * var(--k, 1)); touch-action: none; }
.globe { width: calc(200px * var(--k, 1)); height: calc(200px * var(--k, 1)); touch-action: pan-y; }
.drag .ring, .drag .globe { cursor: grabbing; }
.tiles { display: flex; flex-wrap: wrap; gap: 8px; }
.tile { flex: 1 1 140px; min-width: 0; min-height: 56px; box-sizing: border-box; border-radius: 12px; padding: 8px 10px;
  display: flex; align-items: center; gap: 10px; }
.tile.sun { background: rgba(255, 179, 0, .18); }
.tile.sun > ha-icon { color: var(--pcc-sun-text); }
.tile.moon { background: rgba(120, 134, 203, .2); }
.tile svg { flex: none; }
.dim { fill: var(--primary-text-color); opacity: .15; }
.lit { fill: var(--pcc-moon); }
.sec-btn { width: 100%; min-height: 40px; display: flex; align-items: center; gap: 8px; border-radius: 8px; }
.sec-btn ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); }
.sec-t { flex: 1; min-width: 0; font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sec-x { font-size: 14px; font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums; }
.sec-btn .chev { --mdc-icon-size: 22px; transition: transform .2s ease; }
.sec-btn[aria-expanded="false"] .chev { transform: rotate(180deg); }
.cells { display: grid; grid-template-columns: repeat(auto-fit, minmax(112px, 1fr)); gap: 8px; margin-top: 8px; }
.cell { min-width: 0; border-radius: 12px; padding: 8px 10px; position: relative; }
.cell::before { content: ""; position: absolute; inset: 0; border-radius: 12px; background: var(--primary-text-color); opacity: .05; }
.cell .l { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); display: flex; align-items: center; gap: 4px; }
.cell .l span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cell ha-icon { --mdc-icon-size: 16px; flex: none; }
.cell .v { font-size: 14px; font-weight: 500; line-height: 20px; font-variant-numeric: tabular-nums; }
.cell .n { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
.hint { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); text-align: center; }
.empty { display: flex; gap: 12px; align-items: center; }
.empty ha-icon { color: var(--warning-color, #ffa600); flex: none; }
@media (prefers-reduced-motion: reduce) { .sec-btn .chev { transition: none; } }
`;

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

class PlanetClockCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._time = null;       /* chosen instant, or null for "now" */
    this._colors = {};
    this._moonArt = {};
    this._ringArt = {};
    /* the shadow root outlives every _build: one listener is enough */
    this.shadowRoot.addEventListener("click", (ev) => this._click(ev));
  }

  static getConfigElement() { return document.createElement(PCC_EDITOR_TAG); }
  static getStubConfig() { return {}; }

  setConfig(config) {
    const lang = pccLang(this._hass);
    if (!config || typeof config !== "object") throw new Error(pccT(lang, "invalid_config"));
    [["latitude", 90], ["longitude", 180]].forEach(function (x) {
      const v = config[x[0]];
      if (v === undefined || v === null || v === "") return;
      const n = pccNumber(v);
      if (n === null || Math.abs(n) > x[1]) throw new Error(pccT(lang, "invalid_position"));
    });
    this._config = Object.assign({}, PCC_DEFAULTS, config);
    this._open = this._config.details_open === true;
    this._built = false;
    this._sig = "";
    if (this._hass) this._update();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._config) this._update();
  }

  getCardSize() {
    const c = this._config || PCC_DEFAULTS;
    return 8 + (c.show_tiles ? 1 : 0) + (c.show_details ? (this._open ? 4 : 1) : 0);
  }

  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  connectedCallback() {
    this._timer = setInterval(() => this._update(), 10000);
    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(() => this._resize());
      this._ro.observe(this);
    }
    if (this._hass && this._config) { this._sig = ""; this._update(); }
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    clearTimeout(this._back);
    cancelAnimationFrame(this._raf);
    this._raf = this._anim = 0;
    this._grab = null;
    this._time = null;
    if (this._ro) this._ro.disconnect();
  }

  _t(key, vars) { return pccT(this._lang, key, vars); }
  _el(id) { return this.shadowRoot.getElementById(id); }

  /* Home Assistant sets hass at every state change, many times a second: the
     card redraws only when the minute, the place, the theme or the language change. */
  _update() {
    const h = this._hass;
    const c = this._config;
    if (!h || !c) return;
    const lang = pccLang(h);
    const place = pccPlace(h, c);
    const l = h.locale || {};
    const found = pccMoonEntity(h, c);
    const moon = found && h.states[found] ? found : null;
    const base = [lang, pccLocale(h), l.time_format, pccZone(h), JSON.stringify(place), moon, !!h.states[c.entity || "sun.sun"]].join("|");
    if (!this._built || this._base !== base) {
      this._base = base;
      this._lang = lang;
      this._place = place;
      this._moonId = moon;
      this._sig = "";
      this._build();
    }
    if (!place) return;
    const themes = h.themes || {};
    if (this._themes !== themes || this._dark !== themes.darkMode) {
      this._themes = themes;
      this._dark = themes.darkMode;
      this._colors = {};
      this._sig = "";
    }
    const t = this._time === null ? Math.floor(Date.now() / PCC_MIN) * PCC_MIN : this._time;
    const sig = t + "|" + (this._time === null);
    if (sig === this._sig) return;
    this._sig = sig;
    this._show(t);
  }

  _build() {
    const c = this._config;
    const T = (k) => pccEsc(this._t(k));
    this._built = true;
    if (!this._place) {
      this.shadowRoot.innerHTML = `<style>${PCC_STYLE}</style><ha-card><div class="empty"><ha-icon icon="mdi:map-marker-question"></ha-icon>
        <div><div class="t1">${T("no_location")}</div><div class="hint" style="text-align:start">${T("no_location_hint")}</div></div></div></ha-card>`;
      this._canvas = null;
      return;
    }
    const sunId = c.entity || "sun.sun";
    const tile = (kind, id, body) => id
      ? `<button type="button" class="tile ${kind}" data-entity="${pccEsc(id)}">${body}</button>` : `<div class="tile ${kind}">${body}</div>`;
    const pair = (a, b) => `<span class="tx"><div class="t1" id="${a}"></div><div class="t2" id="${b}"></div></span>`;
    const model = PCC_CELLS.filter((x) => c.show_moon || !x.moon);
    this.shadowRoot.innerHTML = `<style>${PCC_STYLE}</style><ha-card>
  <div class="head">
    <div class="ico"><ha-icon icon="mdi:earth"></ha-icon></div>
    <div class="tx"><div class="t1" id="name"></div><div class="t2" id="sub"></div></div>
    <div class="next"><div class="n1" id="big"></div><div class="t2" id="bigl"></div></div>
    <button type="button" class="now" id="now" aria-label="${T("now")}" title="${T("now")}" hidden><ha-icon icon="mdi:restore"></ha-icon></button>
  </div>
  <div class="stage" id="stage">
    <canvas id="cv" role="img" aria-label="${T("globe")}"></canvas>
    <div class="ring" id="ring" role="slider" tabindex="0" aria-label="${T("dial")}" aria-valuemin="0" aria-valuemax="1439"></div>
    <div class="globe" id="globe"></div>
  </div>
  ${c.show_tiles ? `<div class="tiles">
    ${tile("sun", this._hass.states[sunId] ? sunId : null, `<ha-icon icon="mdi:white-balance-sunny"></ha-icon>${pair("su1", "su2")}`)}
    ${c.show_moon ? tile("moon", this._moonId, `<svg width="24" height="24" viewBox="-12 -12 24 24" aria-hidden="true"><circle class="dim" r="10"></circle><path class="lit" id="mp"${this._place.lat < 0 ? ' transform="rotate(180)"' : ""}></path></svg>${pair("mo1", "mo2")}`) : ""}
  </div>` : ""}
  ${c.show_details ? `<div class="details">
    <button type="button" class="sec-btn" id="sec" aria-expanded="${this._open}" aria-controls="cells"><ha-icon icon="mdi:sun-clock-outline"></ha-icon><span class="sec-t">${T("details")}</span><span class="sec-x" id="secx"></span><ha-icon class="chev" icon="mdi:chevron-up"></ha-icon></button>
    <div class="cells" id="cells"${this._open ? "" : " hidden"}>${model.map((x) => `<div class="cell" data-cell="${x.id}"><div class="l"><ha-icon icon="${x.icon}"></ha-icon><span>${T(x.id)}</span></div><div class="v"></div><div class="n"></div></div>`).join("")}</div>
  </div>` : ""}
  ${c.show_hint ? `<div class="hint">${T("hint")}</div>` : ""}
</ha-card>`;
    this._el("name").textContent = c.name === undefined || c.name === null || c.name === "" ? this._t("title") : c.name;
    this._canvas = this._el("cv");
    this._width = 0;
    this._pointer(this._el("ring"), true);
    this._pointer(this._el("globe"), false);
    this._el("ring").addEventListener("keydown", (ev) => this._key(ev));
    this._resize();
  }

  _text(id, value) {
    const el = this._el(id);
    if (el && el.textContent !== value) el.textContent = value;
  }

  /* Writes and draws the instant t. */
  _show(t) {
    const m = pccModel(this._hass, this._place, t, this._lang);
    this._model = m;
    this._text("sub", m.date + ", " + m.clock);
    this._text("big", m.big);
    this._text("bigl", m.bigLabel);
    this._text("su1", m.sun);
    this._text("su2", m.sunNote);
    this._text("mo1", m.phaseName);
    this._text("mo2", m.moonNote);
    this._text("secx", this._open ? "" : m.light);
    const mp = this._el("mp");
    if (mp) mp.setAttribute("d", pccMoonPath(m.phase, 10));
    m.cells.forEach((x) => {
      const el = this.shadowRoot.querySelector('[data-cell="' + x.id + '"]');
      if (!el) return;
      el.querySelector(".v").textContent = x.v;
      el.querySelector(".n").textContent = x.n || "";
    });
    this._el("now").hidden = this._time === null;
    const ring = this._el("ring");
    ring.setAttribute("aria-valuenow", String(pccClamp(Math.round((t - m.d0) / PCC_MIN), 0, 1439)));
    ring.setAttribute("aria-valuetext", this._t("dial_value", { d: m.date, t: m.clock, s: m.big + " " + m.bigLabel }));
    this._paint();
  }

  /* ---- drawing ---- */

  _resize() {
    const cv = this._canvas;
    if (!cv) return;
    const w = this._el("stage").clientWidth;
    if (!w) return;
    const k = Math.min(1.25, w / PCC_W);
    const dpr = pccClamp(window.devicePixelRatio || 1, 1, 3);
    if (this._width === w && this._dpr === dpr) return;
    this._width = w;
    this._dpr = dpr;
    this._k = k;
    this._el("stage").style.setProperty("--k", k.toFixed(4));
    cv.style.width = (PCC_W * k).toFixed(1) + "px";
    cv.style.height = (PCC_H * k).toFixed(1) + "px";
    cv.width = Math.round(PCC_W * k * dpr);
    cv.height = Math.round(PCC_H * k * dpr);
    this._paint();
  }

  /* A CSS value (also a variable of the theme) as [r, g, b]. */
  _rgb(css) {
    if (this._colors[css]) return this._colors[css];
    const s = document.createElement("span");
    s.style.color = css;
    this.shadowRoot.appendChild(s);
    const v = getComputedStyle(s).color;
    s.remove();
    if (!this._probe) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      this._probe = c.getContext("2d", { willReadFrequently: true });
    }
    const g = this._probe;
    g.clearRect(0, 0, 1, 1);
    g.fillStyle = "#808080";
    g.fillStyle = v;
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return (this._colors[css] = [d[0], d[1], d[2]]);
  }

  _moonCanvas(dark) {
    const m = this._model;
    const n = Math.round(34 * this._k * this._dpr);
    const key = [n, dark, m.phase.toFixed(3)].join("|");
    if (this._moonArt.key !== key) {
      const c = document.createElement("canvas");
      c.width = c.height = n;
      const g = c.getContext("2d");
      const im = g.createImageData(n, n);
      pccMoonPixels(im.data, n, m.phase, dark, this._place.lat < 0);
      g.putImageData(im, 0, 0);
      this._moonArt = { key: key, canvas: c };
    }
    return this._moonArt.canvas;
  }

  _paint() {
    const cv = this._canvas;
    const m = this._model;
    if (!cv || !m || !this._width) return;
    const c = this._config;
    const g = cv.getContext("2d");
    const place = this._place;
    const south = place.lat < 0;
    const turn = south ? 1 : -1;
    const css = (x) => "rgb(" + this._rgb(x).join(",") + ")";
    const text = this._rgb("var(--primary-text-color)");
    /* the theme decides: light text means a dark card */
    const dark = text[0] * 0.3 + text[1] * 0.59 + text[2] * 0.11 > 128;
    this.toggleAttribute("dark", dark);
    const textCss = "rgb(" + text.join(",") + ")";
    const s = this._k * this._dpr;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.clearRect(0, 0, PCC_W, PCC_H);

    const sun = pccOverhead(m.t);
    const hour = (t) => pccHourAngle(t, place.lon);
    const canvasAngle = (t) => -Math.PI / 2 + turn * hour(t);
    const at = (a, r) => [PCC_CX + turn * r * Math.sin(a), PCC_CY - r * Math.cos(a)];

    const key = m.d0 + "|" + place.lat + "|" + place.lon;
    if (this._ringArt.key !== key) {
      const up = [];
      let from = pccAltitude(m.d0, place.lat, place.lon, true) > PCC_MOON_HORIZON ? m.d0 : null;
      pccCrossings(m.d0, m.d0 + PCC_DAY, PCC_MOON_HORIZON, place.lat, place.lon, true).forEach(function (x) {
        if (x.up) from = x.t;
        else { up.push([from === null ? m.d0 : from, x.t]); from = null; }
      });
      if (from !== null) up.push([from, m.d0 + PCC_DAY]);
      this._ringArt = { key: key, colors: pccRingColors(m.d0, place), moon: up };
    }
    pccDrawRing(g, this._ringArt.colors, canvasAngle(m.d0), turn);

    const moon = pccOverhead(m.t, true);
    const moonAngle = moon.lon - sun.lon;
    if (c.show_moon) {
      g.strokeStyle = dark ? "#c3ccf7" : "#5c6bc0";
      g.lineWidth = 5;
      const arcs = this._ringArt.moon;
      const joined = arcs.length > 1 && arcs[0][0] === m.d0;
      arcs.forEach((x) => {
        const a = canvasAngle(x[0]);
        /* two arcs that meet at midnight overlap a little, to hide the seam */
        const over = joined && x[1] === m.d0 + PCC_DAY ? 0.02 : 0;
        const b = a + turn * ((x[1] - x[0]) / PCC_DAY * PCC_TAU + over);
        g.beginPath();
        g.arc(PCC_CX, PCC_CY, PCC_MOON_R, Math.min(a, b), Math.max(a, b));
        g.stroke();
      });
    }
    if (c.show_hours) {
      const zone = pccZone(this._hass);
      const o0 = pccOffset(zone, m.d0);
      g.fillStyle = textCss;
      g.font = "500 " + pccClamp(13 / this._k, 11, 17).toFixed(1) + "px " + (getComputedStyle(this).fontFamily || "sans-serif");
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let H = 0; H < 24; H += 3) {
        const t = m.d0 + H * PCC_HOUR;
        const a = hour(t + o0 - pccOffset(zone, t));
        /* the moon hides the number it covers */
        if (c.show_moon && Math.abs(Math.sin((a - moonAngle) / 2)) < 0.1) continue;
        const p = at(a, PCC_HOURS_R);
        g.fillText(String(H), p[0], p[1] + 1);
      }
    }
    /* the sun at the top: noon is where the sun is overhead */
    const view = pccView(sun.lon, south);
    pccDrawEarth(g, view, pccVector(sun.lon, sun.dec), south,
      { sea: css(pccCssColor(c.sea_color, "primary")), land: css(pccCssColor(c.land_color, "accent")) }, dark);

    /* the hand: from home to the hour on the ring */
    const h = view(pccVector(place.lon * PCC_RAD, place.lat * PCC_RAD));
    const a = hour(m.t);
    const p0 = [PCC_CX + PCC_EARTH_R * h[0], PCC_CY - PCC_EARTH_R * h[1]];
    const p1 = at(a, PCC_RING_MID);
    const line = (w) => { g.lineWidth = w; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); };
    pccCut(g, function () { pccDisc(g, p0[0], p0[1], 12, "#000"); line(7); });
    g.strokeStyle = textCss;
    line(2.5);
    const spot = m.up ? "#ff8f00" : "#5c6bc0";
    pccDisc(g, p0[0], p0[1], 8, textCss);
    pccDisc(g, p0[0], p0[1], 5, spot);
    pccDisc(g, p1[0], p1[1], 11, dark ? "#fff" : textCss);
    pccDisc(g, p1[0], p1[1], 7, spot);

    if (c.show_moon) {
      const q = at(moonAngle, PCC_MOON_R);
      pccCut(g, function () { pccDisc(g, q[0], q[1], 19, "#000"); });
      g.drawImage(this._moonCanvas(dark), q[0] - 17, q[1] - 17, 34, 34);
    }
  }

  /* ---- interaction ---- */

  /* Moves to the instant t. */
  _go(t) {
    this._time = Math.round(t / PCC_MIN) * PCC_MIN;
    this._later();
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._update(); });
  }

  /* Restarts the countdown to go back to now. */
  _later() {
    clearTimeout(this._back);
    const s = pccNumber(this._config.auto_return);
    if (s > 0) this._back = setTimeout(() => this._return(), s * 1000);
  }

  _return() {
    clearTimeout(this._back);
    cancelAnimationFrame(this._anim);
    if (this._time === null) return;
    const done = () => { this._time = null; this._sig = ""; this._update(); };
    const from = this._time;
    const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { done(); return; }
    const start = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - start) / 600);
      if (k >= 1) { done(); return; }
      this._time = Math.round(pccMix(from, Date.now(), 1 - Math.pow(1 - k, 3)) / PCC_MIN) * PCC_MIN;
      this._update();
      this._anim = requestAnimationFrame(step);
    };
    this._anim = requestAnimationFrame(step);
  }

  /* Angle of the pointer around the centre, as an hour angle, and distance. */
  _polar(ev) {
    const r = this._canvas.getBoundingClientRect();
    const k = r.width / PCC_W;
    const x = (ev.clientX - r.left) / k - PCC_CX;
    const y = (ev.clientY - r.top) / k - PCC_CY;
    return { a: Math.atan2(this._place.lat < 0 ? x : -x, -y), r: Math.hypot(x, y) };
  }

  /* On the ring the hand jumps under the finger; on the globe the Earth turns
     with it, and a vertical swipe still scrolls the page. */
  _pointer(el, jump) {
    const turnTo = (d) => {
      d -= PCC_TAU * Math.round(d / PCC_TAU);
      if (d) this._go((this._time === null ? Date.now() : this._time) + d / PCC_TAU * PCC_DAY);
    };
    const hour = () => pccHourAngle(this._time === null ? Date.now() : this._time, this._place.lon);
    el.addEventListener("pointerdown", (ev) => {
      if (ev.button) return;
      cancelAnimationFrame(this._anim);
      const p = this._polar(ev);
      this._grab = { id: ev.pointerId, a: p.a };
      try { el.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic pointer */ }
      this._el("stage").classList.add("drag");
      if (jump) turnTo(p.a - hour());
    });
    el.addEventListener("pointermove", (ev) => {
      if (!this._grab || this._grab.id !== ev.pointerId) return;
      const p = this._polar(ev);
      if (jump) { turnTo(p.a - hour()); return; }
      if (p.r < 12) { this._grab.a = p.a; return; }
      turnTo(p.a - this._grab.a);
      this._grab.a = p.a;
    });
    const end = () => { this._grab = null; this._el("stage").classList.remove("drag"); };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => el.addEventListener(n, end));
  }

  _key(ev) {
    const step = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 60, PageDown: -60 }[ev.key];
    if (step) {
      cancelAnimationFrame(this._anim);
      this._go((this._time === null ? Date.now() : this._time) + step * PCC_MIN);
    } else if (ev.key === "Home" || ev.key === "Escape") this._return();
    else return;
    ev.preventDefault();
  }

  _click(ev) {
    const el = ev.target.closest && ev.target.closest("button");
    if (!el) return;
    if (el.id === "now") { this._return(); this._el("ring").focus({ preventScroll: true }); return; }
    if (el.id === "sec") {
      this._open = !this._open;
      el.setAttribute("aria-expanded", String(this._open));
      this._el("cells").hidden = !this._open;
      this._text("secx", this._open ? "" : this._model.light);
      return;
    }
    if (el.dataset.entity) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: el.dataset.entity } }));
    }
  }
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

/* ha-form is loaded by Home Assistant only when an editor needs it. */
async function pccEnsureHaForm() {
  if (customElements.get("ha-form")) return;
  try {
    const helpers = await window.loadCardHelpers();
    const card = await helpers.createCardElement({ type: "entities", entities: [] });
    if (card && card.constructor && card.constructor.getConfigElement) await card.constructor.getConfigElement();
    await customElements.whenDefined("ha-form");
  } catch (e) {
    console.warn("PLANET-CLOCK-CARD: the visual editor could not be loaded", e);
  }
}

function pccEditorSchema() {
  const bool = function (name) { return { name: name, selector: { boolean: {} } }; };
  return [
    { name: "name", selector: { text: {} } },
    { type: "grid", name: "", schema: [
      { name: "sea_color", selector: { ui_color: {} } },
      { name: "land_color", selector: { ui_color: {} } }
    ] },
    { type: "expandable", name: "", title: "display", icon: "mdi:eye-outline", schema: [
      { type: "grid", name: "", schema: ["show_moon", "show_hours", "show_tiles", "show_details", "details_open", "show_hint"].map(bool) },
      { name: "auto_return", selector: { number: { min: 0, max: 600, step: 5, mode: "box", unit_of_measurement: "s" } } }
    ] },
    { type: "expandable", name: "", title: "place", icon: "mdi:map-marker-outline", schema: [
      { type: "grid", name: "", schema: [
        { name: "latitude", selector: { number: { min: -90, max: 90, step: "any", mode: "box" } } },
        { name: "longitude", selector: { number: { min: -180, max: 180, step: "any", mode: "box" } } }
      ] }
    ] },
    { type: "expandable", name: "", title: "entities", icon: "mdi:weather-night", schema: [
      { name: "entity", selector: { entity: { filter: { domain: "sun" } } } },
      { name: "moon_entity", selector: { entity: { filter: { domain: "sensor" } } } }
    ] }
  ];
}

/* The configuration to save after an edit: empty values, options equal to the
   default are left out. */
function pccCleanConfig(value) {
  const out = {};
  Object.keys(value).forEach(function (k) {
    const v = value[k];
    if (v === undefined || v === null || v === "") return;
    if (k in PCC_DEFAULTS && PCC_DEFAULTS[k] === v) return;
    if (k === "entity" && v === "sun.sun") return;
    out[k] = v;
  });
  return out;
}

class PlanetClockCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({}, config || {});
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    if (this._form && pccLang(hass) !== this._lang) this._render();
  }

  async _render() {
    await pccEnsureHaForm();
    if (!this._form) {
      const f = document.createElement("ha-form");
      const T = (key) => pccT(pccLang(this._hass), key);
      f.computeLabel = (s) => T("ed_" + (s.title || s.name));
      f.computeHelper = (s) => (s.name === "latitude" ? T("ed_place_hint") : undefined);
      f.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const cfg = pccCleanConfig(ev.detail.value);
        this._config = cfg;
        this._form.data = Object.assign({}, PCC_DEFAULTS, cfg);
        this.dispatchEvent(new CustomEvent("config-changed", { bubbles: true, composed: true, detail: { config: cfg } }));
      });
      this._form = f;
      this.appendChild(f);
    }
    this._lang = pccLang(this._hass);
    this._form.schema = pccEditorSchema();
    this._form.data = Object.assign({}, PCC_DEFAULTS, this._config);
    if (this._hass) this._form.hass = this._hass;
  }
}

/* ------------------------------------------------------------------ */
/* Registration                                                        */
/* ------------------------------------------------------------------ */

if (customElements.get(PCC_TAG)) {
  console.warn("PLANET-CLOCK-CARD: another copy of the card is already loaded; remove the duplicate resource.");
} else {
  customElements.define(PCC_TAG, PlanetClockCard);
  customElements.define(PCC_EDITOR_TAG, PlanetClockCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: PCC_TAG,
    name: PCC_CARD_NAME,
    description: PCC_CARD_DESCRIPTION,
    preview: true,
    documentationURL: PCC_REPO_URL
  });
  console.info("%c PLANET-CLOCK-CARD %c v" + PCC_VERSION + " ",
    "background:#ff9800;color:#fff;border-radius:4px 0 0 4px;padding:2px 6px",
    "background:#444;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px");
}
