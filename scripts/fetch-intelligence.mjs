// Downloads Epoch AI's public benchmark data (CC BY 4.0) and writes intelligence.json.
//   node scripts/fetch-intelligence.mjs          (DATA_DIR sets where intelligence.json is written, default "data")
//   EPOCH_ZIP=/path/benchmark_data.zip node ...  use a zip you already downloaded
// Only Epoch's own measurements are kept: the Epoch Capabilities Index (ECI) and benchmarks Epoch runs itself.
// Rows that Epoch collected from other projects keep their own licences, so they are left out.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const OUT = process.env.DATA_DIR || "data";
const URL_ZIP = "https://epoch.ai/data/benchmark_data.zip";
const KEEP = [
  [/gpqa/i, "GPQA Diamond"], [/math level 5/i, "MATH Level 5"], [/mock aime/i, "Mock AIME"],
  [/frontiermath/i, "FrontierMath"], [/swe[\s\-]?bench verified/i, "SWE-bench Verified"],
];

function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); f = ""; if (row.length > 1 || row[0] !== "") rows.push(row); row = []; }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  const [h, ...d] = rows; const headers = (h || []).map((x) => x.trim());
  return { headers, rows: d.map((r) => Object.fromEntries(headers.map((k, i) => [k, (r[i] ?? "").trim()]))) };
}
const col = (h, ...res) => { for (const r of res) { const f = h.find((x) => r.test(x)); if (f) return f; } return null; };
const num = (s) => { const n = parseFloat(String(s).replace(/[^0-9.\-eE]/g, "")); return Number.isFinite(n) ? n : null; };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

function extract(zip, tmp) {
  try { execFileSync("unzip", ["-o", "-q", zip, "-d", tmp], { stdio: "ignore" }); return; } catch (e) {
    if (process.platform !== "win32") { console.error("unzip failed:", e.message); process.exit(1); }
  }
  execFileSync("powershell", ["-NoProfile", "-Command", `Expand-Archive -Path '${zip.replace(/'/g, "''")}' -DestinationPath '${tmp.replace(/'/g, "''")}' -Force`], { stdio: "ignore" });
}

let zip = process.env.EPOCH_ZIP;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "epoch-"));
if (!zip) {
  const r = await fetch(URL_ZIP, { headers: { "User-Agent": "api-container-intelligence/1.0" } });
  if (!r.ok) { console.error("Download failed:", r.status); process.exit(1); }
  zip = path.join(tmp, "data.zip");
  fs.writeFileSync(zip, Buffer.from(await r.arrayBuffer()));
}
extract(zip, tmp);
const csvs = walk(tmp).filter((f) => f.toLowerCase().endsWith(".csv"));
const byBase = new Map(csvs.map((f) => [path.basename(f).toLowerCase(), f]));

// benchmark_metadata.csv lists each benchmark, where it lives (source_file) and which score column Epoch recommends.
const metaFile = byBase.get("benchmark_metadata.csv");
const meta = metaFile ? parseCSV(fs.readFileSync(metaFile, "utf8")).rows : [];
const benchFiles = new Map(); // lower-case file name -> [benchmark label, score column]
for (const m of meta) {
  const file = (m.source_file || "").toLowerCase();
  const label = m.benchmark || "";
  if (!file) continue;
  const hit = KEEP.find(([re]) => re.test(label)); if (!hit) continue;
  const prev = benchFiles.get(file);
  // Prefer the newer, non-superseded benchmark when several share a label.
  if (!prev || !m.superseded_by) benchFiles.set(file, [hit[1], m.score_column || ""]);
}
// Fallbacks for files that are not in the metadata list.
for (const [re, label] of KEEP) {
  for (const base of byBase.keys()) {
    if (base.endsWith("_external.csv") || base.includes("metadata")) continue;
    const labelText = base.replace(/\.csv$/i, "").replace(/[_\-]+/g, " ");
    if (!benchFiles.has(base) && re.test(labelText)) benchFiles.set(base, [label, ""]);
  }
}

const models = new Map();
const get = (name, org) => { const k = name.toLowerCase(); if (!models.has(k)) models.set(k, { name, org: org || "", eci: null, benchmarks: {} }); const m = models.get(k); if (org && !m.org) m.org = org; return m; };
const seenBench = new Set();
let eciRows = 0, benchRows = 0;

for (const file of csvs) {
  const base = path.basename(file), { headers, rows } = parseCSV(fs.readFileSync(file, "utf8"));
  console.log("file:", base, "| rows:", rows.length, "| columns:", headers.slice(0, 14).join(" ; "));
  const modelCol = col(headers, /^model$/i, /^model.?version$/i, /^model.?(name|id)$/i, /display.?name/i, /^name$/i, /model/i);
  const orgCol = col(headers, /organi[sz]ation|developer|company|creator/i);
  if (!modelCol) continue;
  if (/eci|capabilit/i.test(base)) {
    const sc = col(headers, /^eci(\s*score)?$/i, /^eci$/i, /^eci/i, /capabilit.*(index|score)/i, /^score$/i);
    if (!sc) continue;
    for (const r of rows) { const v = num(r[sc]); if (v == null || !r[modelCol]) continue; const m = get(r[modelCol], r[orgCol]); m.eci = Math.max(m.eci ?? -Infinity, v); eciRows++; }
  } else {
    const spec = benchFiles.get(base); if (!spec) continue;
    const [label, wanted] = spec;
    const sc = (wanted && headers.includes(wanted) ? wanted : null)
      || col(headers, /^mean.?score$/i, /^best score/i, /^mean/i, /^score$/i, /score/i, /accuracy/i, /performance/i);
    if (!sc) continue;
    for (const r of rows) {
      if (!r[modelCol]) continue;
      let v = num(r[sc]); if (v == null) continue; if (v <= 1) v *= 100;
      const m = get(r[modelCol], r[orgCol]); const prev = m.benchmarks[label];
      m.benchmarks[label] = +Math.max(prev ?? -Infinity, v).toFixed(1); seenBench.add(label); benchRows++;
    }
  }
}

const list = [...models.values()].filter((m) => m.eci != null || Object.keys(m.benchmarks).length)
  .map((m) => ({ ...m, eci: m.eci == null ? null : +m.eci.toFixed(1) }))
  .sort((a, b) => (b.eci ?? -1) - (a.eci ?? -1) || a.name.localeCompare(b.name)).slice(0, 400);

fs.mkdirSync(OUT, { recursive: true });
if (!list.length) {
  fs.writeFileSync(path.join(OUT, "intelligence.json"), JSON.stringify({ updated: null, source: "Epoch AI", models: [], benchmarkNames: [], error: "Could not recognise the CSV columns. See the job log for the column names." }));
  console.error("No models found. Send the 'file:' lines above to the project owner so the column names can be added.");
  process.exit(1);
}
fs.writeFileSync(path.join(OUT, "intelligence.json"), JSON.stringify({
  updated: new Date().toISOString().slice(0, 10),
  source: "Epoch AI", sourceUrl: "https://epoch.ai/benchmarks", license: "CC BY 4.0",
  note: "Epoch Capabilities Index (ECI) and Epoch-run benchmarks only.",
  benchmarkNames: [...seenBench].sort(), models: list,
}));
console.log("Wrote", list.length, "models |", eciRows, "ECI rows |", benchRows, "benchmark rows");
