// Regenerates the README images with demo data (a public place, fixed dates, no real home).
// Needs the dev dependencies:  npm install && npx playwright install chromium
// Run with:  npm run screenshots   (CHROME_PATH=/path/to/chrome to use another browser)
const { chromium } = require("playwright");
const mdi = require("@mdi/js");
const path = require("path");
const fs = require("fs");
const os = require("os");
const ROOT = path.join(__dirname, "..");
const CARD = path.join(ROOT, "dist", "planet-clock-card.js");
const OUT = path.join(ROOT, "images");

const icons = {};
for (const i of new Set(fs.readFileSync(CARD, "utf8").match(/mdi:[a-z0-9-]+/g))) {
  const k = "mdi" + i.slice(4).split("-").map((x) => x[0].toUpperCase() + x.slice(1)).join("");
  if (!mdi[k]) throw new Error("unknown icon " + i);
  icons[i] = mdi[k];
}

const COLORS = { ha: ["#009ac7", "#ff9800"], teal: ["#26a69a", "#ffca28"], violet: ["#7e57c2", "#ec407a"] };
const theme = (dark, colors) => `--primary-color:${COLORS[colors][0]};--accent-color:${COLORS[colors][1]};` + (dark
  ? "--primary-text-color:#e1e1e1;--secondary-text-color:#a8a8a8;--card-background-color:#1c1c1c;--divider-color:rgba(225,225,225,.12);background:#111111;"
  : "--primary-text-color:#212121;--secondary-text-color:#5f5f5f;--card-background-color:#ffffff;--divider-color:rgba(0,0,0,.12);background:#f2f2f2;");
const html = (dark, colors) => `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;padding:16px;display:inline-block;font-family:Roboto,Inter,"DejaVu Sans",sans-serif;-webkit-font-smoothing:antialiased;${theme(dark, colors)}}
#host{width:430px}</style></head><body><div id="host"></div><script>
const ICONS = ${JSON.stringify(icons)};
customElements.define("ha-card", class extends HTMLElement { constructor(){ super(); this.attachShadow({mode:"open"}).innerHTML =
 '<style>:host{display:block;background:var(--card-background-color);border-radius:12px;border:1px solid var(--divider-color);box-sizing:border-box}</style><slot></slot>'; } });
customElements.define("ha-icon", class extends HTMLElement { connectedCallback(){ if(this.shadowRoot) return;
  this.attachShadow({mode:"open"}).innerHTML = '<style>:host{display:inline-flex;width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px)}svg{width:100%;height:100%;fill:currentColor}</style><svg viewBox="0 0 24 24"><path d="'+(ICONS[this.getAttribute("icon")]||"")+'"/></svg>'; } });
</script></body></html>`;

(async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const shot = async (file, o) => {
    const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 520, height: 1100 } });
    page.on("pageerror", (e) => { console.error("PAGE ERROR", e.message); process.exitCode = 1; });
    await page.clock.setFixedTime(o.time);
    await page.setContent(html(o.dark, o.colors || "ha"));
    await page.addScriptTag({ path: CARD });
    await page.evaluate(([lang, config, where]) => {
      const card = document.createElement("planet-clock-card");
      card.setConfig(Object.assign({ type: "custom:planet-clock-card" }, config));
      document.getElementById("host").appendChild(card);
      card.hass = { language: lang, locale: { language: lang, time_format: "24" }, themes: {}, entities: {},
        states: { "sun.sun": {} }, config: Object.assign({ latitude: 51.5, longitude: -0.1, elevation: 0, time_zone: "Europe/London" }, where) };
    }, [o.lang || "en", o.config || {}, o.where || {}]);
    await page.waitForTimeout(300);
    await page.locator("body").screenshot({ path: file });
    await page.close();
    console.log("wrote", path.basename(file));
  };
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pcc-shots-"));
  const at = (...x) => Date.UTC(...x);
  const t = (n) => path.join(tmp, n);
  const jobs = [
    [t("day.png"), { dark: true, time: at(2026, 11, 30, 14, 20) }],
    [t("light.png"), { dark: false, time: at(2026, 11, 30, 14, 20), lang: "it" }],
    [t("full.png"), { dark: true, time: at(2027, 0, 22, 19, 0) }],
    [path.join(OUT, "details.png"), { dark: true, time: at(2027, 3, 10, 9, 30), config: { details_open: true, show_hint: false } }],
    [path.join(OUT, "south-light.png"), { dark: false, time: at(2026, 11, 21, 3, 0), config: { name: "Sydney", show_hint: false },
      where: { latitude: -33.9, longitude: 151.2, time_zone: "Australia/Sydney" } }],
    [t("teal.png"), { dark: true, time: at(2027, 5, 21, 17, 0), colors: "teal", config: { show_hint: false } }],
    [t("violet.png"), { dark: false, time: at(2027, 5, 21, 17, 0), colors: "violet", config: { show_hint: false } }]
  ];
  await Promise.all(jobs.map((j) => shot(j[0], j[1])));

  /* composites on one background */
  const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  const compose = async (file, list) => {
    const page = await browser.newPage({ deviceScaleFactor: 1.5, viewport: { width: 1600, height: 1000 } });
    await page.setContent('<style>body{margin:0}#c{display:inline-flex;gap:12px;padding:12px;background:#111;border-radius:16px}img{display:block;height:640px;border-radius:12px}</style><div id="c">' +
      list.map((n) => '<img src="' + b64(t(n)) + '">').join("") + "</div>");
    await page.locator("#c").screenshot({ path: file, omitBackground: true });
    await page.close();
    console.log("wrote", path.basename(file));
  };
  await compose(path.join(OUT, "preview.png"), ["day.png", "light.png", "full.png"]);
  await compose(path.join(OUT, "themes.png"), ["teal.png", "violet.png"]);
  fs.rmSync(tmp, { recursive: true, force: true });
  await browser.close();
})();
