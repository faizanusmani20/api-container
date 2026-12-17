import { useState } from "react";

// Sample code and a live request for APIs that have a test endpoint (field "ep").
export default function TryPanel({ url }) {
  const code = {
    curl: `curl "${url}"`,
    JavaScript: `fetch("${url}")\n  .then((r) => r.json())\n  .then(console.log);`,
    Python: `import requests\n\nr = requests.get("${url}")\nprint(r.json())`,
  };
  const [tab, setTab] = useState("curl");
  const [copied, setCopied] = useState(false);
  const [out, setOut] = useState("Press the button to run it.");
  const [busy, setBusy] = useState(false);

  const copy = () => {
    try { navigator.clipboard.writeText(code[tab]).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); } catch {}
  };
  async function run() {
    setBusy(true); setOut("Loading...");
    const t0 = performance.now(), ac = new AbortController(), to = setTimeout(() => ac.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ac.signal });
      const txt = await r.text();
      const ms = Math.round(performance.now() - t0);
      let body = txt;
      try { body = JSON.stringify(JSON.parse(txt), null, 2); } catch {}
      setOut("Status " + r.status + " in " + ms + " ms (measured from your browser)\n\n" + body.slice(0, 1500) + (body.length > 1500 ? "\n..." : ""));
    } catch {
      setOut("The request did not work from the browser. This can be a network problem, a timeout, or the API blocking browser calls (CORS).");
    } finally { clearTimeout(to); setBusy(false); }
  }
  return (
    <>
      <div className="panel">
        <h2 style={{ fontSize: 22 }}>Sample code</h2>
        <div className="tabs" style={{ margin: "10px 0" }} role="group" aria-label="Language">
          {Object.keys(code).map((k) => (
            <button key={k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{k}</button>
          ))}
        </div>
        <pre>{code[tab]}</pre>
        <button className="btn sec" onClick={copy}>{copied ? "Copied" : "Copy code"}</button>
      </div>
      <div className="panel">
        <h2 style={{ fontSize: 22 }}>Try it live</h2>
        <p className="note" style={{ margin: "4px 0 10px" }}>Sends one request from your browser and shows the answer and how long it took.</p>
        <button className="btn pri" onClick={run} disabled={busy}>{busy ? "Running..." : "Run request"}</button>
        <pre>{out}</pre>
      </div>
    </>
  );
}
