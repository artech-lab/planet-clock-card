// End-to-end test in a real browser engine, with a simulated Home Assistant.
// Requires the dev dependencies:  npm install && npx playwright install chromium
// Run with:  npm run test:e2e   (a few seconds; CHROME_PATH=/path/to/chrome to use another browser)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const CARD = fileURLToPath(new URL("../dist/planet-clock-card.js", import.meta.url));
const NOW = Date.UTC(2026, 11, 30, 14, 20);

const STUBS = `
<style>body{margin:0;padding:16px;background:#111;font-family:sans-serif;
  --primary-color:#009ac7;--accent-color:#ff9800;--primary-text-color:#e1e1e1;--secondary-text-color:#9b9b9b}
  #host{width:430px}</style>
<div id="host"></div>
<script>
customElements.define("ha-card", class extends HTMLElement {
  constructor(){ super(); this.attachShadow({mode:"open"}).innerHTML = '<slot></slot>'; }
});
customElements.define("ha-icon", class extends HTMLElement {});
customElements.define("ha-form", class extends HTMLElement {});
window.makeHass = function (lang, over) {
  return Object.assign({ language: lang, locale: { language: lang, time_format: "24" }, themes: { darkMode: true },
    states: { "sun.sun": { state: "above_horizon", attributes: {} }, "sensor.moon": { state: "last_quarter", attributes: {} } },
    entities: { "sensor.moon": { platform: "moon" } },
    config: { latitude: 50, longitude: 8, elevation: 0, time_zone: "Europe/Berlin" } }, over);
};
window.mount = function (config, hass) {
  window.more = [];
  const card = document.createElement("planet-clock-card");
  card.setConfig(Object.assign({ type: "custom:planet-clock-card" }, config));
  card.addEventListener("hass-more-info", (ev) => window.more.push(ev.detail.entityId));
  document.getElementById("host").replaceChildren(card);
  card.hass = hass;
  window.card = card;
};
</script>`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 700, height: 1200 }, deviceScaleFactor: 2 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.clock.install({ time: NOW });
await page.setContent(STUBS);
await page.addScriptTag({ path: CARD });
const mount = async (config, lang = "en", over = {}) => {
  await page.evaluate(([c, l, o]) => window.mount(c, window.makeHass(l, o)), [config, lang, over]);
  await page.clock.runFor(100);
};
const q = (sel) => page.evaluate((s) => {
  const el = window.card.shadowRoot.querySelector(s);
  return el && !el.hidden ? el.textContent.trim() : null;
}, sel);
const pixel = (x, y) => page.evaluate(([x, y]) => {
  const c = window.card.shadowRoot.getElementById("cv");
  return [...c.getContext("2d").getImageData(Math.round(x * c.width / 430), Math.round(y * c.height / 372), 1, 1).data];
}, [x, y]);
/* centre of the dial in page coordinates, and the scale */
const dial = () => page.evaluate(() => {
  const r = window.card.shadowRoot.getElementById("cv").getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, k: r.width / 430 };
});

// 1. rendering without configuration
await mount({});
assert.equal(await q("#name"), "Earth and moon");
assert.equal(await q("#sub"), "Dec 30, 15:20");
assert.match(await q("#big"), /^1 h \d\d$/);
assert.equal(await q("#bigl"), "to sunset");
assert.match(await q("#su1"), /^Sunset 16:\d\d$/);
assert.equal(await q("#mo1"), "Last quarter");
assert.equal(await q("#now"), null, "no reset button while the card shows now");
assert.equal(await q(".hint"), null, "no hint at the bottom");
assert.equal(await page.evaluate(() => window.card.shadowRoot.querySelectorAll('[id="play"], .play').length), 0);
assert.ok((await pixel(215, 63))[2] > 180, "the ring is blue near noon");
assert.ok(Math.max(...(await pixel(215, 309)).slice(0, 3)) < 90, "and dark near midnight");
console.log("ok - rendering");

// 2. more-info
await page.evaluate(() => window.card.shadowRoot.querySelectorAll(".tile").forEach((t) => t.click()));
assert.deepEqual(await page.evaluate(() => window.more), ["sun.sun", "sensor.moon"]);
/* a missing entity leaves a plain tile, which becomes a button when the entity appears */
await mount({ entity: "sun.missing", moon_entity: "sensor.missing" });
assert.equal(await page.evaluate(() => window.card.shadowRoot.querySelectorAll("div.tile").length), 2);
assert.equal(await q("#mo1"), "Last quarter", "the values do not need the entity");
await page.evaluate(() => {
  const h = window.card._hass;
  window.card.hass = Object.assign({}, h, { states: Object.assign({ "sensor.missing": { state: "x", attributes: {} } }, h.states) });
  window.card.shadowRoot.querySelector(".tile.moon").click();
});
assert.deepEqual(await page.evaluate(() => window.more), ["sensor.missing"]);
console.log("ok - more-info");

// 3. dragging on the ring, the reset button and the automatic return
let c = await dial();
await page.mouse.move(c.x, c.y + 123 * c.k);
await page.mouse.down();
await page.clock.runFor(50);
const night = await q("#sub");
assert.match(night, /, (23|00):\d\d$/, "the bottom of the ring is midnight, got " + night);
assert.equal(await q("#bigl"), "to sunrise");
await page.mouse.move(c.x - 123 * c.k, c.y, { steps: 6 });
await page.mouse.up();
await page.clock.runFor(50);
assert.match(await q("#sub"), /, 18:\d\d$/, "the left of the ring is six in the afternoon");
assert.notEqual(await q("#now"), null);
await page.evaluate(() => window.card.shadowRoot.getElementById("now").click());
await page.clock.runFor(1000);
assert.equal(await q("#sub"), "Dec 30, 15:20");
assert.equal(await q("#now"), null);
await page.mouse.click(c.x + 123 * c.k, c.y);
await page.clock.runFor(50);
assert.match(await q("#sub"), /, 0[56]:\d\d$/);
await page.clock.runFor(62000);
assert.equal(await q("#sub"), "Dec 30, 15:21", "back to now after a minute");
console.log("ok - drag, reset, automatic return");

// 4. the globe cannot be moved: it only follows the time, and the page scrolls under the finger
c = await dial();
const still = await q("#sub");
for (const r of [60, 98]) {
  await page.mouse.move(c.x, c.y - r * c.k);
  await page.mouse.down();
  await page.mouse.move(c.x - r * c.k, c.y, { steps: 6 });
  await page.mouse.up();
  await page.clock.runFor(50);
  assert.equal(await q("#sub"), still, "dragging the globe does nothing at " + r);
}
assert.equal(await q("#now"), null);
assert.deepEqual(await page.evaluate(() => {
  const s = getComputedStyle(window.card.shadowRoot.getElementById("globe"));
  return [s.touchAction, s.cursor];
}), ["auto", "default"]);
/* going round the ring, instead, changes the day */
await page.mouse.move(c.x, c.y - 123 * c.k);
await page.mouse.down();
for (let i = 1; i <= 36; i++) {
  const a = i / 36 * 2 * Math.PI;
  await page.mouse.move(c.x - 123 * c.k * Math.sin(a), c.y - 123 * c.k * Math.cos(a));
  await page.clock.runFor(20);
}
await page.mouse.up();
await page.clock.runFor(50);
assert.match(await q("#sub"), /^Dec 31, 12:\d\d$/, "a full turn of the ring is a day");
console.log("ok - globe");

// 5. keyboard
await mount({ auto_return: 0 });
await page.evaluate(() => window.card.shadowRoot.getElementById("ring").focus());
await page.keyboard.press("ArrowRight");
await page.clock.runFor(50);
await page.keyboard.press("PageUp");
await page.clock.runFor(50);
const kb = await q("#sub");
assert.match(kb, /^Dec 30, 16:3\d$/);
assert.ok((await page.evaluate(() => window.card.shadowRoot.getElementById("ring").getAttribute("aria-valuetext"))).startsWith(kb));
await page.clock.runFor(700000);
assert.equal(await q("#sub"), kb, "auto_return: 0 never goes back");
await page.keyboard.press("Home");
await page.clock.runFor(1000);
assert.equal(await q("#now"), null);
console.log("ok - keyboard");

// 6. details section
assert.match(await q("#secx"), /^8 h \d\d$/);
assert.equal(await q("#cells"), null);
await page.evaluate(() => window.card.shadowRoot.getElementById("sec").click());
assert.equal(await q("#secx"), "");
assert.equal(await page.evaluate(() => window.card.shadowRoot.querySelectorAll(".cell").length), 9);
assert.equal(await q('[data-cell="next_full"] .v'), "Jan 22");
await page.evaluate(() => { window.card.hass = Object.assign({}, window.card._hass); });
assert.notEqual(await q("#cells"), null, "a state update does not close it");
console.log("ok - details");

// 7. options, languages
await mount({ show_moon: false, show_details: false, name: "<i>Sky</i>" }, "it");
assert.equal(await q("#name"), "<i>Sky</i>", "the title is text, not HTML");
assert.equal(await page.evaluate(() => window.card.shadowRoot.querySelectorAll(".tile").length), 1);
assert.match(await q("#su1"), /^Tramonto /);
await mount({ entity: "sun.sun", moon_entity: "sensor.moon" }, "de");
assert.match(await q("#su1"), /^Untergang /);
console.log("ok - options");

// 8. theme colours: teal sea; a theme change repaints without reloading
await mount({ sea_color: "#00ff00", land_color: "#ff0000" });
const greens = async () => page.evaluate(() => {
  const c = window.card.shadowRoot.getElementById("cv");
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let g = 0, r = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200) continue;
    if (d[i + 1] > 150 && d[i] < 60 && d[i + 2] < 60) g++;
    if (d[i] > 150 && d[i + 1] < 60 && d[i + 2] < 60) r++;
    if (d[i + 2] > 150 && d[i] < 60 && d[i + 1] < 60) b++;
  }
  return { g, r, b };
});
let n = await greens();
assert.ok(n.g > 2000 && n.r > 2000, JSON.stringify(n));
await mount({});
await page.evaluate(() => {
  document.body.style.setProperty("--primary-color", "#0000ff");
  window.card.hass = Object.assign({}, window.card._hass, { themes: { darkMode: false } });
});
await page.clock.runFor(50);
n = await greens();
assert.ok(n.b > 2000, "the sea follows the theme " + JSON.stringify(n));
console.log("ok - colours");

// 9. southern hemisphere: the afternoon is on the right
await mount({ latitude: -34, longitude: 18.4 }, "en", { config: { latitude: 50, longitude: 8, time_zone: "Africa/Johannesburg" } });
c = await dial();
await page.mouse.click(c.x + 123 * c.k, c.y);
await page.clock.runFor(50);
assert.match(await q("#sub"), /, 18:\d\d$/);
console.log("ok - southern hemisphere");

// 10. polar night, no location, wrong configuration
await mount({ latitude: 78.2, longitude: 15.6 });
assert.equal(await q("#big"), "Polar night");
await mount({}, "en", { config: {} });
assert.match(await q(".empty"), /Home location not available/);
assert.match(await page.evaluate(() => { try { window.mount({ latitude: 120, longitude: 0 }, window.makeHass("en")); return ""; } catch (e) { return e.message; } }), /latitude/);
console.log("ok - polar night and errors");

// 11. narrow and wide cards: nothing overflows
for (const [w, k] of [[260, 260 / 430], [430, 1], [650, 1.25]]) {
  await page.evaluate((w) => { document.getElementById("host").style.width = w + "px"; }, w);
  await mount({ details_open: true }, "de");
  await page.clock.runFor(100);
  assert.ok(Math.abs((await dial()).k - k) < 0.01, "scale at " + w);
  const over = await page.evaluate(() => {
    const h = window.card.getBoundingClientRect();
    return [...window.card.shadowRoot.querySelectorAll("ha-card *")].filter((e) => e.getBoundingClientRect().right > h.right + 1).map((e) => e.id || e.className);
  });
  assert.deepEqual(over, [], "overflow at " + w);
}
await page.evaluate(() => { document.getElementById("host").style.width = "430px"; });
console.log("ok - sizes");

// 12. many state updates do not redraw; a new minute does
await mount({});
const paints = await page.evaluate(() => {
  let k = 0;
  const p = window.card._paint;
  window.card._paint = function () { k++; p.call(this); };
  for (let i = 0; i < 200; i++) window.card.hass = Object.assign({}, window.card._hass, { states: Object.assign({}, window.card._hass.states) });
  return k;
});
assert.equal(paints, 0);
const before = await q("#sub");
await page.clock.runFor(61000);
assert.notEqual(await q("#sub"), before);
console.log("ok - redraws");

// 13. visual editor
const saved = await page.evaluate(async () => {
  const ed = document.createElement("planet-clock-card-editor");
  ed.setConfig({ type: "custom:planet-clock-card", show_moon: true, moon_entity: "sensor.moon" });
  ed.hass = window.makeHass("it");
  document.body.appendChild(ed);
  await new Promise((r) => queueMicrotask(() => queueMicrotask(r)));
  const form = ed.querySelector("ha-form");
  let out = null;
  ed.addEventListener("config-changed", (ev) => { out = ev.detail.config; });
  form.dispatchEvent(new CustomEvent("value-changed", { detail: { value: Object.assign({}, form.data, { land_color: "green" }) } }));
  return { out, label: form.computeLabel({ name: "sea_color" }), helper: form.computeHelper({ name: "latitude" }) };
});
assert.deepEqual(saved.out, { type: "custom:planet-clock-card", moon_entity: "sensor.moon", land_color: "green" });
assert.equal(saved.label, "Colore del mare");
assert.ok(saved.helper);
console.log("ok - editor");

assert.deepEqual(errors, []);
await browser.close();
console.log("all end-to-end checks passed");
