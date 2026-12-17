import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PRICE, catName } from "../lib/data.js";
import { useApis } from "../lib/live.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useIntelligence } from "../lib/intelligence.jsx";
import ApiLogo from "../components/ApiLogo.jsx";

export default function Compare() {
  usePageTitle("Compare APIs");
  const [sp] = useSearchParams();
  const { byId } = useApis();
  const intel = useIntelligence();
  const [shared, setShared] = useState("");
  const ids = (sp.get("ids") || "").split(",").filter(Boolean).slice(0, 3);
  const list = ids.map((i) => byId[i]).filter(Boolean);

  if (list.length < 2) {
    return (<div className="panel"><h2>Compare APIs</h2><p className="note">Pick at least two APIs with “Add to compare” on any card, then press Compare in the bar at the bottom.</p><Link className="btn pri" to="/apis">Browse APIs</Link></div>);
  }
  const share = () => {
    const url = window.location.href;
    setShared(url);
    try { navigator.clipboard.writeText(url); } catch {}
  };
  const mx = Math.max(1, ...list.map((x) => x.lat || x.ms || 0));
  const any = (fn) => list.some(fn);
  const Row = ({ label, cell }) => (<tr><th scope="row">{label}</th>{list.map((x) => <td key={x.id}>{cell(x)}</td>)}</tr>);
  return (
    <section>
      <div className="pagehead compact row-head">
        <div>
          <div className="eyebrow"><span className="dot" />Side by side</div>
          <h1>Compare APIs</h1>
        </div>
        <Link className="btn sec" to="/apis">Back to browse</Link>
      </div>
      <div className="panel tablewrap">
        <table>
          <thead>
            <tr><th></th>{list.map((x) => (
              <td key={x.id}>
                <b className="compare-name"><ApiLogo api={x} size={26} /> <Link to={"/api/" + x.id}>{x.n}</Link></b><br />
                <Link className="note" to={"/compare?ids=" + ids.filter((i) => i !== x.id).join(",")}>Remove</Link>
              </td>))}</tr>
          </thead>
          <tbody>
            <Row label="Category" cell={(x) => catName(x.c)} />
            <Row label="Pricing" cell={(x) => <span className={"b " + PRICE[x.p][1]}>{PRICE[x.p][0]}</span>} />
            <Row label="Free plan" cell={(x) => x.f} />
            <Row label="Key needed" cell={(x) => (x.k ? "Yes" : "No")} />
            <Row label="Credit card" cell={(x) => (x.cc ? "Needed" : "Not needed")} />
            {any((x) => x.fm !== undefined) ? <Row label="Free models" cell={(x) => x.fm || "Not applicable"} /> : null}
            {any((x) => x.fm !== undefined) ? <Row label="Paid models" cell={(x) => x.pm || "Not applicable"} /> : null}
            {any((x) => x.up != null) ? <Row label="Uptime, last 30 days" cell={(x) => (x.up != null ? x.up + "%" : "Not measured yet")} /> : null}
            <Row label="Typical response" cell={(x) => {
              const v = x.lat || x.ms;
              return v ? (<>{v} ms ({x.lat ? "measured" : "demo value"})<div className="lat" style={{ width: Math.round((v / mx) * 100) + "%" }} /></>) : "Not measured yet";
            }} />
            {intel.ready && any((x) => x.c === "ai") ? <Row label="Smartest model family (Epoch index)" cell={(x) => { const b = intel.best(x); return b ? b.name + " (" + b.eci + ")" : "Not available"; }} /> : null}
            <Row label="Verified" cell={(x) => (x.u ? "Not yet" : "Hand-checked")} />
            <Row label="Get it" cell={(x) => <a href={x.g} target="_blank" rel="noopener noreferrer">{x.p === "paid" ? "View pricing" : x.u ? "Visit site" : "Get API"}</a>} />
          </tbody>
        </table>
      </div>
      <p className="note">Response times marked demo are placeholders. Measured values appear once the benchmark job is connected.</p>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn sec" onClick={share}>Copy share link</button>
        {shared ? <input readOnly value={shared} aria-label="Share link" onFocus={(e) => e.target.select()} style={{ flex: 1, minWidth: 220, padding: 8, border: "2px solid var(--line)", borderRadius: 10, background: "var(--bg)", color: "var(--ink)" }} /> : null}
      </div>
    </section>
  );
}
