import { Suspense, lazy } from "react";
import { Link, useParams } from "react-router-dom";
import { PRICE, catName } from "../lib/data.js";
import { similar } from "../lib/filter.js";
import { useApis } from "../lib/live.jsx";
import { useCompare } from "../lib/compare.jsx";
import { DATA_URL, CONTACT_EMAIL } from "../lib/config.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import HeartButton from "../components/HeartButton.jsx";
import ModelRows from "../components/ModelRows.jsx";
import TryPanel from "../components/TryPanel.jsx";
import ApiCard from "../components/ApiCard.jsx";
import IntelligenceBox from "../components/IntelligenceBox.jsx";
import ApiLogo from "../components/ApiLogo.jsx";

const LatencyChart = lazy(() => import("../components/LatencyChart.jsx"));

export default function ApiDetail() {
  const { id } = useParams();
  const { byId, apis } = useApis();
  const cmp = useCompare();
  const a = byId[id];
  usePageTitle(a ? a.n : "API not found");
  if (!a) return (<div className="panel"><h2>API not found</h2><p className="note">This API is not in the list.</p><Link className="btn pri" to="/apis">Browse APIs</Link></div>);
  const pr = PRICE[a.p];
  const on = cmp.has(a.id);
  const rel = similar(apis, a);
  const report = CONTACT_EMAIL ? "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent("Problem with " + a.n + " on API Container") : "";
  return (
    <section>
      <div className="crumbs"><Link to="/apis">All APIs</Link> / <Link to={"/category/" + a.c}>{catName(a.c)}</Link></div>
      {a.dead ? <div className="panel note">Our checks could not reach this API’s website recently. It may have moved or shut down.</div> : null}
      <div className="dgrid">
        <div className="stack">
          <div className="panel detail-hero" style={{ position: "relative" }}>
            <HeartButton api={a} />
            <div className="eyebrow">{catName(a.c)}</div>
            <h1 className="detail-title"><ApiLogo api={a} size={52} className="detail-logo" />{a.n}</h1>
            <div className="badges">
              <span className={"b " + pr[1]}>{pr[0]}</span>
              <span className={"b " + (a.k ? "mid" : "free")}>{a.k ? "Key needed" : "No key"}</span>
              {a.cc ? <span className="b paid">Card needed</span> : null}
              {a.h ? <span className="b mid">Hosts other models</span> : null}
              {a.up != null ? <span className={"b " + (a.up >= 95 ? "free" : "paid")}>{a.up}% up{a.lat ? ", " + a.lat + " ms" : ""}</span> : null}
            </div>
            <p style={{ margin: "14px 0" }}>{a.d}</p>
            <div className="lim">{a.f}</div>
            {a.fm !== undefined ? <div style={{ marginTop: 12 }}><ModelRows api={a} /></div> : null}
            {a.u ? <p className="note">From the public-apis list. Not yet verified here, so check the official site before you rely on it.</p> : null}
            <div className="acts" style={{ marginTop: 16 }}>
              <a className="btn pri" href={a.g} target="_blank" rel="noopener noreferrer">{a.p === "paid" ? "View pricing" : a.u ? "Visit site" : "Get API"}</a>
              <a className="btn sec" href={a.o || a.g} target="_blank" rel="noopener noreferrer">Docs</a>
              <button className="btn sec" onClick={() => cmp.toggle(a.id)} disabled={!on && cmp.full}>{on ? "Remove from compare" : "Add to compare"}</button>
            </div>
          </div>
          {a.ep ? <TryPanel url={a.ep} /> : (
            <div className="panel"><h2 style={{ fontSize: 22 }}>Sample code and live test</h2><p className="note">These are available for APIs that have a test endpoint. Open the docs to see how this one works.</p></div>
          )}
        </div>
        <div className="stack">
          <div className="panel">
            <h2 style={{ fontSize: 22, marginBottom: 12 }}>Quick facts</h2>
            <dl className="facts">
              <dt>Pricing</dt><dd>{pr[0]}</dd>
              <dt>Key</dt><dd>{a.k ? "Needed" : "Not needed"}</dd>
              <dt>Credit card</dt><dd>{a.cc ? "Needed" : "Not needed"}</dd>
              <dt>Browser calls</dt><dd>{a.br ? "Allowed (CORS)" : a.br === 0 ? "Not allowed, call from a server" : "Not checked"}</dd>
              <dt>Verified</dt><dd>{a.u ? "Not yet" : "Hand-checked"}</dd>
            </dl>
            {report ? <p style={{ margin: "14px 0 0" }}><a href={report}>Report a problem with this entry</a></p> : null}
          </div>
          <IntelligenceBox api={a} />
          <div className="panel">
            <h2 style={{ fontSize: 22, marginBottom: 8 }}>Speed and uptime</h2>
            {DATA_URL ? (
              <Suspense fallback={<p className="note">Loading...</p>}><LatencyChart id={a.id} /></Suspense>
            ) : (
              <p className="note">Live graphs appear here once the benchmark job is running and the site is connected to its results (see docs/OPS.md).</p>
            )}
          </div>
        </div>
      </div>
      {rel.length ? (
        <div className="section">
          <div className="shead"><h2>Similar APIs</h2><Link to={"/category/" + a.c}>See all in {catName(a.c)}</Link></div>
          <div className="grid compact">{rel.map((x) => <ApiCard key={x.id} api={x} />)}</div>
        </div>
      ) : null}
    </section>
  );
}
