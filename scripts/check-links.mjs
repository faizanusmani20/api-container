// Checks every "Get API" and docs link. An API is marked dead after 3 failed weekly checks in a row.
// Usage: node scripts/check-links.mjs      (LIMIT=20 node ... to test on a few)
import fs from "node:fs";
import path from "node:path";

const OUT = process.env.DATA_DIR || "data";
const UA = "Mozilla/5.0 (compatible; api-container-linkcheck/1.0)";
const apis = JSON.parse(fs.readFileSync("data/apis.json", "utf8")).slice(0, Number(process.env.LIMIT) || Infinity);
let prev = {};
try { prev = JSON.parse(fs.readFileSync(path.join(OUT, "link-status.json"), "utf8")).byName || {}; } catch {}

async function check(url) {
  for (const method of ["HEAD", "GET"]) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 12000);
    try {
      const r = await fetch(url, { method, signal: ac.signal, redirect: "follow", headers: { "User-Agent": UA } });
      if (r.status < 400 || [401, 403, 429, 999].includes(r.status)) return r.status; // alive, maybe restricted
      if (method === "GET") return r.status;
    } catch { if (method === "GET") return 0; }
    finally { clearTimeout(to); }
  }
  return 0;
}

const cache = new Map();
const cached = u => { if (!cache.has(u)) cache.set(u, check(u)); return cache.get(u); };
const byName = {};
let i = 0;
async function worker() {
  while (i < apis.length) {
    const a = apis[i++];
    const g = await cached(a.g);
    const o = a.o && a.o !== a.g ? await cached(a.o) : g;
    const ok = g > 0 && g < 400 || [401, 403, 429, 999].includes(g);
    const failCount = ok ? 0 : (prev[a.n]?.failCount || 0) + 1;
    byName[a.n] = { g, o, ok, failCount, dead: failCount >= 3 };
  }
}
await Promise.all(Array.from({ length: 12 }, worker));
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "link-status.json"), JSON.stringify({ updated: new Date().toISOString(), byName }));
const bad = Object.values(byName).filter(x => !x.ok).length;
console.log("checked", apis.length, "APIs;", bad, "with a broken main link;", Object.values(byName).filter(x => x.dead).length, "marked dead");
