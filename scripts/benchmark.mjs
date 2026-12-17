// Measures speed and uptime and writes rolling results plus summary.json
//   node scripts/benchmark.mjs endpoints   -> APIs that have a test endpoint ("ep") and need no key
//   node scripts/benchmark.mjs ai          -> AI providers listed in data/ai-providers.json (needs keys in env)
// DATA_DIR (default "data") is where results/ and summary.json are written.
import fs from "node:fs";
import path from "node:path";

const mode = process.argv[2] || "endpoints";
const OUT = process.env.DATA_DIR || "data";
const DAYS = 30;
const UA = "api-container-benchmark/1.0 (student project; contact via the repo)";
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const apis = JSON.parse(fs.readFileSync("data/apis.json", "utf8"));
fs.mkdirSync(path.join(OUT, "results"), { recursive: true });

const file = id => path.join(OUT, "results", id + ".json");
const load = id => { try { return JSON.parse(fs.readFileSync(file(id), "utf8")); } catch { return []; } };
function save(id, rows) {
  const cut = Date.now() - DAYS * 864e5;
  fs.writeFileSync(file(id), JSON.stringify(rows.filter(r => Date.parse(r.t) > cut)));
}
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

async function timedGet(url, headers = {}, ms = 10000) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms), t0 = performance.now();
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { "User-Agent": UA, ...headers } });
    await r.arrayBuffer();
    return { status: r.status, ms: Math.round(performance.now() - t0) };
  } catch (e) { return { status: 0, ms: Math.round(performance.now() - t0), err: e.name }; }
  finally { clearTimeout(to); }
}

async function runEndpoints() {
  const list = apis.filter(a => a.ep && !a.k || (a.ep && a.ep.includes("DEMO_KEY")));
  for (const a of list) {
    const r = await timedGet(a.ep);
    const id = slug(a.n), rows = load(id);
    rows.push({ t: new Date().toISOString(), ok: r.status >= 200 && r.status < 400, limited: r.status === 429, status: r.status, ms: r.ms });
    save(id, rows);
    console.log(a.n, r.status, r.ms + "ms");
    await sleep(500); // be polite
  }
}

async function runAI() {
  const providers = JSON.parse(fs.readFileSync("data/ai-providers.json", "utf8"));
  for (const p of providers) {
    const key = process.env[p.keyEnv];
    if (!key || !p.model || p.model.startsWith("FILL_IN")) { console.log("skip", p.name, "(no key or model set)"); continue; }
    const id = slug(p.name), rows = load(id), t0 = performance.now();
    const row = { t: new Date().toISOString(), ok: false, limited: false, status: 0 };
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 30000);
    try {
      const r = await fetch(p.baseUrl.replace(/\/$/, "") + "/chat/completions", {
        method: "POST", signal: ac.signal,
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + key, "User-Agent": UA },
        body: JSON.stringify({ model: p.model, messages: [{ role: "user", content: "Reply with the single word: pong" }], max_tokens: 20, temperature: 0, stream: true, stream_options: { include_usage: true } }),
      });
      row.status = r.status; row.limited = r.status === 429;
      if (r.ok) {
        const dec = new TextDecoder(); let buf = "", text = "", tokens = 0, ttft = null;
        for await (const chunk of r.body) {
          buf += dec.decode(chunk, { stream: true });
          const lines = buf.split("\n"); buf = lines.pop();
          for (const l of lines) {
            if (!l.startsWith("data:") || l.includes("[DONE]")) continue;
            try {
              const j = JSON.parse(l.slice(5));
              const d = j.choices?.[0]?.delta?.content;
              if (d) { if (ttft === null) ttft = Math.round(performance.now() - t0); text += d; }
              if (j.usage?.completion_tokens) tokens = j.usage.completion_tokens;
            } catch {}
          }
        }
        const total = Math.round(performance.now() - t0);
        row.ok = ttft !== null; row.ms = total; row.ttft = ttft;
        if (row.ok) { tokens = tokens || Math.max(1, Math.ceil(text.length / 4)); row.tps = total > ttft ? +(tokens / ((total - ttft) / 1000)).toFixed(1) : null; }
      } else row.ms = Math.round(performance.now() - t0);
    } catch (e) { row.ms = Math.round(performance.now() - t0); row.err = e.name; }
    finally { clearTimeout(to); }
    rows.push(row); save(id, rows);
    console.log(p.name, row.status, row.ok ? "ok" : "fail", row.ms + "ms"); // never print keys
    await sleep(1500);
  }
}

function writeSummary() {
  const byName = {};
  for (const a of apis) {
    const rows = load(slug(a.n));
    if (!rows.length) continue;
    const counted = rows.filter(r => !r.limited);
    const oks = counted.filter(r => r.ok);
    byName[a.n] = {
      checks: rows.length,
      uptime: counted.length ? +(100 * oks.length / counted.length).toFixed(1) : null,
      medianMs: median(oks.map(r => r.ms)),
      medianTtft: median(oks.map(r => r.ttft).filter(x => x != null)),
      tps: median(oks.map(r => r.tps).filter(x => x != null)),
      last: rows[rows.length - 1].t,
    };
  }
  fs.writeFileSync(path.join(OUT, "summary.json"), JSON.stringify({ updated: new Date().toISOString(), byName }));
  console.log("summary for", Object.keys(byName).length, "APIs");
}

if (mode === "ai") await runAI(); else await runEndpoints();
writeSummary();
