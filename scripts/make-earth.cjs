// Regenerates the PCC_EARTH constant of dist/planet-clock-card.js: the land/sea bit of every cell of the
// grid, and the simplified coastlines and lakes. Only needed to change the size of the grid.
//
// Source: Natural Earth 1:50m, public domain (https://www.naturalearthdata.com). Download
// ne_50m_land and ne_50m_lakes as GeoJSON, for example from
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
//
// Run with:  node scripts/make-earth.cjs <folder with ne_50m_land and ne_50m_lakes> [n]
const fs = require("fs");
const path = require("path");
const CARD = path.join(__dirname, "..", "dist", "planet-clock-card.js");
const dir = process.argv[2];
const n = Number(process.argv[3] || 19);
if (!dir) { console.error("usage: node scripts/make-earth.cjs <folder> [n]"); process.exit(1); }
const RAD = Math.PI / 180;

/* outer and inner rings larger than "min" square degrees */
function rings(name, min) {
  const file = [name + ".json", name + ".geojson"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  const out = [];
  JSON.parse(fs.readFileSync(file, "utf8")).features.forEach(({ geometry: g }) => {
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).forEach((p) => p.forEach((r) => {
      let a = 0;
      for (let i = 1; i < r.length; i++) a += (r[i][0] - r[i - 1][0]) * (r[i][1] + r[i - 1][1]) / 2;
      const lat = r.reduce((s, c) => s + c[1], 0) / r.length;
      if (Math.abs(a) * Math.cos(lat * RAD) > min) out.push(r);
    }));
  });
  return out;
}

const withBox = (r) => ({ r, x0: Math.min(...r.map((c) => c[0])), x1: Math.max(...r.map((c) => c[0])),
  y0: Math.min(...r.map((c) => c[1])), y1: Math.max(...r.map((c) => c[1])) });

function inside(list, x, y) {
  let c = false;
  for (const { r, x0, x1, y0, y1 } of list) {
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const p = r[i];
      const q = r[j];
      if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) c = !c;
    }
  }
  return c;
}

/* Douglas-Peucker on (lon * cos(lat), lat), tolerance e in degrees */
function simplify(r, e) {
  const K = r.map((c) => [c[0] * Math.cos(c[1] * RAD), c[1]]);
  const keep = new Set([0, r.length - 1]);
  const stack = [[0, r.length - 1]];
  while (stack.length) {
    const [a, z] = stack.pop();
    let far = 0;
    let at = -1;
    const dx = K[z][0] - K[a][0];
    const dy = K[z][1] - K[a][1];
    const l = dx * dx + dy * dy;
    for (let i = a + 1; i < z; i++) {
      const u = Math.max(0, Math.min(1, l ? ((K[i][0] - K[a][0]) * dx + (K[i][1] - K[a][1]) * dy) / l : 0));
      const d = Math.hypot(K[i][0] - K[a][0] - u * dx, K[i][1] - K[a][1] - u * dy);
      if (d > far) { far = d; at = i; }
    }
    if (far > e) { keep.add(at); stack.push([a, at], [at, z]); }
  }
  return [...keep].sort((a, b) => a - b).map((i) => r[i]);
}

/* tenths of a degree, each point relative to the previous one */
const encode = (list, e) => list.map((r) => simplify(r, e)).filter((r) => r.length > 3).map((r) => {
  let x = 0;
  let y = 0;
  return r.flatMap((c) => {
    const a = Math.round(c[0] * 10);
    const b = Math.round(c[1] * 10);
    const o = [a - x, b - y];
    x = a;
    y = b;
    return o;
  });
});

/* the grid is that of the card itself, so that the order of the cells is the same */
const source = fs.readFileSync(CARD, "utf8");
const cut = (from, to) => source.slice(source.indexOf(from), source.indexOf(to, source.indexOf(from)));
const pccGrid = new Function(cut("function pccNormal", "\n") + "\n" + cut("function pccGrid", "/* Rings of") + "\nreturn pccGrid;")();

const land = rings("ne_50m_land", 0.5);
const lakes = rings("ne_50m_lakes", 1.6);
const landBox = land.map(withBox);
const lakeBox = lakes.map(withBox);
const cells = pccGrid(n);
const bytes = Buffer.alloc(Math.ceil(cells.length / 8));
cells.forEach((c, i) => {
  /* a cell is land when at least half of its sample points are */
  const points = [c.v];
  c.t.forEach((q, k) => {
    const w = c.t[(k + 1) % c.t.length];
    [[0.45, 0], [0.85, 0], [0.4, 0.4]].forEach(([a, b]) => points.push([0, 1, 2].map((j) => c.v[j] * (1 - a - b) + q[j] * a + w[j] * b)));
  });
  const on = points.filter((v) => {
    const lat = Math.asin(v[2] / Math.hypot(...v)) / RAD;
    const lon = Math.atan2(v[1], v[0]) / RAD;
    return lat < -85 || (inside(landBox, lon, lat) && !inside(lakeBox, lon, lat));
  }).length;
  if (on / points.length >= 0.5) bytes[i >> 3] |= 1 << (i & 7);
});

const block = "const PCC_EARTH = {\n  n: " + n + ",\n  cells: \"" + bytes.toString("base64") + "\",\n  coasts: " +
  JSON.stringify(encode(land, 0.35)) + ",\n  lakes: " + JSON.stringify(encode(lakes, 0.3)) + "\n};";
const old = cut("const PCC_EARTH = {", "\n};") + "\n};";
if (old === block) console.log("PCC_EARTH is already up to date");
else {
  fs.writeFileSync(CARD, source.replace(old, () => block));
  console.log("PCC_EARTH written: " + cells.length + " cells, " + block.length + " characters");
}
