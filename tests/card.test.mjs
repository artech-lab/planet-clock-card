// Unit tests for the pure logic of the card. Run with: npm test
// The card file is loaded in a sandbox with minimal DOM stubs, then its
// top-level functions are exercised directly.
//
// tests/reference.json holds sunrise, sunset and twilight computed with the Python library "astral" 2.2 (the one of
// Home Assistant's sun.sun), moon phases and moonrises computed with "ephem". Public places only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import vm from "node:vm";
import { checkEncoding } from "./check-encoding.mjs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const src = read("dist/planet-clock-card.js");
const ref = JSON.parse(read("tests/reference.json"));
const names = [...src.matchAll(/^(?:async )?function (pcc\w+)|^const (PCC_\w+)/gm)].map((m) => m[1] || m[2]);

const defined = {};
const ctx = {
  console: { info() {}, warn() {}, log() {} },
  HTMLElement: class {}, CustomEvent: class {},
  customElements: { get: (k) => defined[k], define: (k, v) => { defined[k] = v; } },
  window: {}, navigator: { language: "en-US" }, document: {}, Intl, atob
};
vm.createContext(ctx);
vm.runInContext(src + "\n;globalThis.__api = { " + names.join(", ") + ", PlanetClockCard, PlanetClockCardEditor };", ctx);
const api = ctx.__api;
const plain = (x) => JSON.parse(JSON.stringify(x));

const MIN = 60000;
const hassAt = (lat, lon, zone, extra) => Object.assign({
  language: "en", locale: { language: "en", time_format: "24" }, states: { "sun.sun": {} }, entities: {},
  config: { latitude: lat, longitude: lon, elevation: 0, time_zone: zone }
}, extra);
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${new Date(a).toISOString()} vs ${new Date(b).toISOString()}`);

test("the card registers itself in the card picker", () => {
  assert.equal(ctx.window.customCards.length, 1);
  assert.equal(ctx.window.customCards[0].type, "planet-clock-card", "the tag never changes");
  assert.equal(ctx.window.customCards[0].preview, true);
  assert.deepEqual(Object.keys(defined), ["planet-clock-card", "planet-clock-card-editor"]);
});

test("the version is the same everywhere", () => {
  assert.equal(JSON.parse(read("package.json")).version, api.PCC_VERSION);
  assert.ok(read("CHANGELOG.md").includes("## [" + api.PCC_VERSION + "]"));
});

test("every translation has the same keys and placeholders", () => {
  const holes = (s) => (JSON.stringify(s).match(/\{\w+\}/g) || []).sort().join();
  for (const lang of Object.keys(api.PCC_I18N)) {
    const d = api.PCC_I18N[lang];
    assert.deepEqual(Object.keys(d).sort(), Object.keys(api.PCC_I18N.en).sort(), lang);
    for (const k of Object.keys(d)) assert.equal(holes(d[k]), holes(api.PCC_I18N.en[k]), lang + "." + k);
    assert.equal(d.phases.length, 8, lang);
  }
});

test("every editor field has a label and every cell a name", () => {
  const walk = (list) => list.flatMap((s) => [s.title || s.name].concat(s.schema ? walk(s.schema) : []));
  const fields = walk(api.pccEditorSchema()).filter(Boolean);
  for (const f of fields) assert.ok(api.PCC_I18N.en["ed_" + f], "missing label ed_" + f);
  for (const k of Object.keys(api.PCC_DEFAULTS)) assert.ok(fields.includes(k), k + " is not in the editor");
  for (const c of api.PCC_CELLS) assert.ok(api.PCC_I18N.en[c.id], c.id);
});

test("entity fields of the editor use the current selector format", () => {
  const walk = (list) => list.flatMap((s) => [s].concat(s.schema ? walk(s.schema) : []));
  const found = walk(plain(api.pccEditorSchema())).filter((s) => s.selector && s.selector.entity);
  assert.deepEqual(found.map((s) => [s.name, s.selector.entity]),
    [["entity", { filter: { domain: "sun" } }], ["moon_entity", { filter: { domain: "sensor" } }]]);
});

test("language and locale", () => {
  assert.equal(api.pccLang({ locale: { language: "it" } }), "it");
  assert.equal(api.pccLang({ language: "de-CH" }), "de");
  assert.equal(api.pccLang({ language: "fi" }), "en");
  assert.equal(api.pccLocale({ language: "pt_BR" }), "pt-BR");
  assert.equal(api.pccT("it", "in_time", { d: "2 h" }), "fra 2 h");
  assert.equal(api.pccDuration("en", 101 * MIN), "1 h 41");
  assert.equal(api.pccDuration("en", 9 * MIN), "9 min");
  assert.equal(api.pccEsc("<b a='1'>&\""), "&lt;b a=&#39;1&#39;&gt;&amp;&quot;");
});

test("clock: 12/24 hours and time zone of the home or of the browser", () => {
  const t = Date.UTC(2026, 6, 1, 12, 5);
  const h = hassAt(0, 0, "Europe/Berlin");
  assert.equal(api.pccClock(h, t), "14:05");
  h.locale.time_format = "12";
  assert.match(api.pccClock(h, t), /^2:05\sPM$/);
  assert.equal(api.pccZone(h), "Europe/Berlin");
  h.locale.time_zone = "local";
  assert.equal(api.pccZone(h), undefined);
  assert.equal(api.pccClock(hassAt(0, 0, "UTC"), Date.UTC(2026, 6, 1)), "00:00");
});

test("local midnight, also when the clocks change", () => {
  const iso = (t) => new Date(t).toISOString().slice(0, 16);
  const mid = (z, ...d) => iso(api.pccMidnight(z, Date.UTC(...d)));
  assert.equal(mid("Europe/Berlin", 2026, 6, 1, 12), "2026-06-30T22:00");
  assert.equal(mid("Europe/Berlin", 2026, 2, 29, 12), "2026-03-28T23:00", "spring forward");
  assert.equal(mid("Europe/Berlin", 2026, 9, 25, 12), "2026-10-24T22:00", "fall back");
  assert.equal(mid("Asia/Kolkata", 2026, 0, 1, 20), "2026-01-01T18:30");
  assert.equal(mid("America/New_York", 2026, 0, 1, 2), "2025-12-31T05:00");
  assert.equal(api.pccDaysBetween("Europe/Berlin", Date.UTC(2026, 2, 28, 12), Date.UTC(2026, 2, 30, 12)), 2);
});

test("sunrise, sunset and twilight match Home Assistant within a minute", () => {
  for (const r of ref.sun) {
    const place = { lat: r.lat, lon: r.lon, elevation: r.elevation };
    for (const [k, depression] of [["rise", api.PCC_SUN_RADIUS], ["set", api.PCC_SUN_RADIUS], ["dawn", 6], ["dusk", 6]]) {
      if (r[k] === null) continue;
      const c = plain(api.pccCrossings(r[k] - 30 * MIN, r[k] + 30 * MIN, api.pccHorizon(depression, r.elevation), r.lat, r.lon));
      assert.ok(c.length, r.place + " " + r.date + " " + k);
      const tol = k === "dawn" || k === "dusk" ? 1.5 * MIN : MIN;
      near(c[0].t, r[k], tol, r.place + " " + r.date + " " + k);
    }
    const day = api.pccSunDay(r.noon - 12 * 60 * MIN, r.noon + 12 * 60 * MIN, place);
    near(day.noon, r.noon, MIN, r.place + " noon");
  }
});

test("moon phases match the ephemeris within an hour, moonrise and moonset within five minutes", () => {
  for (const r of ref.phases) near(api.pccNextPhase(r.after, r.phase), r.at, 60 * MIN, "phase " + r.phase);
  for (const r of ref.moon) {
    for (const k of ["rise", "set"]) {
      const c = plain(api.pccCrossings(r[k] - 60 * MIN, r[k] + 60 * MIN, api.PCC_MOON_HORIZON, r.lat, r.lon, true));
      assert.ok(c.length && c[0].up === (k === "rise"), r.place + " " + k);
      near(c[0].t, r[k], 5 * MIN, r.place + " moon" + k);
    }
  }
});

test("phase value and drawing agree with the calendar", () => {
  for (const r of ref.phases) {
    const p = api.pccPhase(r.at);
    const d = Math.abs(p.p - r.phase);
    assert.ok(Math.min(d, 1 - d) < 0.02, "phase " + r.phase + " is " + p.p);
  }
  const lit = (p, south) => {
    const n = 40;
    const data = new Uint8ClampedArray(n * n * 4);
    api.pccMoonPixels(data, n, p, true, south);
    const px = (i) => data[(20 * n + i) * 4];
    return [px(4) > 150, px(35) > 150];
  };
  assert.deepEqual(lit(0.25), [false, true], "first quarter: right side lit in the north");
  assert.deepEqual(lit(0.25, true), [true, false], "and left side in the south");
  assert.deepEqual(lit(0.5), [true, true]);
  assert.deepEqual(lit(0), [false, false]);
});

test("polar day and night", () => {
  const tromso = (t) => api.pccModel(hassAt(69.6, 18.9, "Europe/Oslo"), { lat: 69.6, lon: 18.9, elevation: 0 }, t, "en");
  const s = tromso(Date.UTC(2026, 5, 21, 12));
  assert.equal(s.big, "Midnight sun");
  assert.match(s.bigLabel, /^until \w+ \d+$/);
  assert.equal(s.light, "24 h 00");
  assert.equal(s.cells.find((c) => c.id === "sunrise").v, "\u2013");
  const w = tromso(Date.UTC(2026, 11, 21, 12));
  assert.equal(w.big, "Polar night");
  assert.equal(w.up, false);
  assert.equal(w.light, "0 min");
});

test("the model of an ordinary day", () => {
  const h = hassAt(51.5, -0.1, "Europe/London");
  const m = api.pccModel(h, api.pccPlace(h, {}), Date.UTC(2026, 11, 30, 14), "en");
  assert.equal(m.clock, "14:00");
  assert.match(m.sun, /^Sunset 16:0\d$/);
  assert.match(m.big, /^2 h 0\d$/);
  assert.equal(m.bigLabel, "to sunset");
  assert.equal(m.phaseName, "Last quarter");
  assert.match(m.moonNote, /^\d+%, (rises|sets) \d\d:\d\d$/);
  const cell = Object.fromEntries(m.cells.map((c) => [c.id, c]));
  assert.match(cell.golden.v, /^\d\d:\d\d \u2013 \d\d:\d\d$/);
  assert.match(cell.day_length.n, /^\+1 min on the day before$|^same as the day before$/);
  assert.equal(cell.next_full.v, "Jan 22");
  assert.equal(cell.next_full.n, "in 23 days");
  assert.deepEqual(plain(m.cells.map((c) => c.id)), plain(api.PCC_CELLS.map((c) => c.id)));
});

test("place: home, another place, missing", () => {
  const h = hassAt(10, 20, "UTC");
  h.config.elevation = 300;
  assert.deepEqual(plain(api.pccPlace(h, {})), { lat: 10, lon: 20, elevation: 300 });
  assert.deepEqual(plain(api.pccPlace(h, { latitude: 0, longitude: "0" })), { lat: 0, lon: 0, elevation: 0 });
  assert.deepEqual(plain(api.pccPlace(h, { latitude: 5 })), { lat: 10, lon: 20, elevation: 300 }, "half a position is ignored");
  assert.equal(api.pccPlace({ config: {} }, {}), null);
  const e = { "sensor.m": { platform: "moon" }, "sensor.x": { platform: "demo" } };
  assert.equal(api.pccMoonEntity({ entities: e }, {}), "sensor.m");
  assert.equal(api.pccMoonEntity({ entities: e }, { moon_entity: "sensor.y" }), "sensor.y");
  assert.equal(api.pccMoonEntity({}, {}), null);
});

test("the grid is complete and the land is where it should be", () => {
  const E = api.pccEarth();
  const n = api.PCC_EARTH.n;
  assert.equal(E.cells.length, 10 * n * n + 2);
  assert.equal(E.cells.filter((c) => c.t.length === 5).length, 12);
  assert.ok(E.cells.every((c) => c.t.length === 5 || c.t.length === 6));
  const land = E.cells.filter((c) => c.land).length / E.cells.length;
  assert.ok(land > 0.26 && land < 0.32, "land is 29% of the Earth, here " + land);
  const at = (lat, lon) => {
    const v = api.pccVector(lon * api.PCC_RAD, lat * api.PCC_RAD);
    const dot = (c) => c.v[0] * v[0] + c.v[1] * v[1] + c.v[2] * v[2];
    return E.cells.reduce((a, b) => (dot(b) > dot(a) ? b : a)).land;
  };
  for (const [p, lat, lon, want] of [["Sahara", 23, 10, 1], ["Siberia", 62, 100, 1], ["Kansas", 38, -98, 1], ["Amazon", -5, -62, 1],
    ["Australia", -25, 134, 1], ["Antarctica", -82, 40, 1], ["Atlantic", 30, -45, 0], ["Pacific", 10, -150, 0], ["North Pole", 89, 0, 0],
    ["Indian Ocean", -20, 80, 0]]) assert.equal(at(lat, lon), want, p);
});

test("the view: noon at the top, turned the right way in both hemispheres", () => {
  const V = (lat, lon) => api.pccVector(lon * api.PCC_RAD, lat * api.PCC_RAD);
  const north = api.pccView(0, false);
  const south = api.pccView(0, true);
  assert.ok(north(V(40, 0))[1] > 0 && Math.abs(north(V(40, 0))[0]) < 1e-9);
  assert.ok(north(V(40, 90))[0] < 0, "from the north, places in the afternoon are on the left");
  assert.ok(south(V(-40, 90))[0] > 0, "from the south, on the right");
  assert.ok(north(V(90, 0))[2] < 1e-9);
  assert.ok(north(V(0, 0))[2] < 1 && north(V(-30, 0))[2] > 1, "a little beyond the equator");
  assert.ok(api.pccDaylight(V(0, 0), V(0, 0)) === 1 && api.pccDaylight(V(0, 180), V(0, 0)) === 0);
});

test("the ring is continuous, blue at noon and dark at night", () => {
  const rgb = Array.from(api.pccRingColors(Date.UTC(2026, 2, 20), { lat: 45, lon: 0 }), (c) => c.match(/\d+/g).map(Number));
  assert.equal(rgb.length, api.PCC_RING_STEPS);
  rgb.forEach((c, i) => {
    const d = rgb[(i + 1) % rgb.length];
    assert.ok(Math.max(...c.map((v, j) => Math.abs(v - d[j]))) < 32, "a visible step at " + i);
  });
  assert.ok(rgb[120][2] > 200 && rgb[120][2] > rgb[120][0]);
  assert.ok(Math.max(...rgb[0]) < 80);
});

test("colour options", () => {
  assert.equal(api.pccCssColor("accent"), "var(--accent-color, #ff9800)");
  assert.equal(api.pccCssColor("", "primary"), "var(--primary-color, #009ac7)");
  assert.equal(api.pccCssColor("deep-purple"), "var(--deep-purple-color, deep-purple)");
  assert.equal(api.pccCssColor("#ff0000"), "#ff0000");
  assert.equal(api.pccCssColor("var(--x)"), "var(--x)");
});

test("the editor saves only what differs", () => {
  const old = { type: "custom:planet-clock-card", entity: "sun.sun", moon_entity: "sensor.moon",
    show_moon: true, grid_options: { columns: 12 } };
  assert.deepEqual(plain(api.pccCleanConfig(Object.assign({}, api.PCC_DEFAULTS, old))),
    { type: "custom:planet-clock-card", moon_entity: "sensor.moon", grid_options: { columns: 12 } });
  assert.deepEqual(plain(api.pccCleanConfig({ show_hours: false, name: "", auto_return: 0 })), { show_hours: false, auto_return: 0 });
});

test("source file is clean UTF-8 (no BOM, LF, no invisible characters)", () => {
  assert.deepEqual(checkEncoding(readFileSync(new URL("dist/planet-clock-card.js", root))), []);
  assert.ok(checkEncoding('const s = "a\u202Eb";\n')[0].startsWith("1:13 U+202E"));
  assert.ok(checkEncoding("a\r\n").length);
});

test("no storage, no network, no dependencies", () => {
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie|\bfetch\(|XMLHttpRequest|callApi|callWS|\bimport\s*[({'"]/);
  assert.equal(JSON.parse(read("package.json")).dependencies, undefined);
});

test("no personal data in the repository", () => {
  const skip = /^(\.git|node_modules|images|package-lock\.json|LICENSE|test-results)$/;
  const files = [];
  const walk = (dir) => readdirSync(new URL(dir, root)).forEach((f) => {
    if (skip.test(f)) return;
    if (statSync(new URL(dir + f, root)).isDirectory()) walk(dir + f + "/");
    else files.push(dir + f);
  });
  walk("");
  for (const f of files) {
    const s = read(f);
    assert.doesNotMatch(s, /[A-Za-z0-9._%+-]+@(?!users\.noreply)[A-Za-z0-9-]+\.[a-z]{2,}/, "e-mail address in " + f);
    assert.doesNotMatch(s, /\b192\.168\.\d+\.\d+|[A-Z]:\\Users\\/, "address or path in " + f);
  }
});
