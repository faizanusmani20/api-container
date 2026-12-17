import { Link } from "react-router-dom";
import { PRICE, CATS, catName } from "../lib/data.js";
import { useCompare } from "../lib/compare.jsx";
import ModelRows from "./ModelRows.jsx";
import HeartButton from "./HeartButton.jsx";
import ApiLogo from "./ApiLogo.jsx";
import { useReveal } from "../hooks/useReveal.js";

const hostOf = (a) => {
  if (a.ep) return a.ep.replace(/^https?:\/\//, "");
  if (!a.g) return "";
  try { return new URL(a.g).hostname.replace(/^www\./, ""); } catch { return ""; }
};

export default function ApiCard({ api: a, why }) {
  const pr = PRICE[a.p];
  const cmp = useCompare();
  const on = cmp.has(a.id);
  const ref = useReveal({ y: 26 });
  const cat = CATS.find((c) => c.slug === a.c) || { hue: 230, name: catName(a.c) };
  const endpoint = hostOf(a);
  const onMove = (e) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
  };

  return (
    <article ref={ref} onMouseMove={onMove} className={"card" + (on ? " sel" : "")} style={{ "--h": cat.hue }}>
      <div className="card-top">
        <span className="cat-pill"><ApiLogo api={a} size={18} />{catName(a.c)}</span>
        <HeartButton api={a} />
      </div>
      <h3 className="card-title"><ApiLogo api={a} size={34} className="title-logo" /><Link to={"/api/" + a.id}>{a.n}</Link></h3>
      <p>{a.d}</p>
      {endpoint ? (
        <div className="endpoint" title={a.ep || a.g}>
          <span className={"method" + (a.ep ? " live" : "")}>{a.ep ? "GET" : "LINK"}</span>
          <code>{endpoint}</code>
        </div>
      ) : null}
      <div className="badges">
        <span className={"b " + pr[1]}>{pr[0]}</span>
        <span className={"b " + (a.k ? "mid" : "free")}>{a.k ? "Key needed" : "No key"}</span>
        {a.cc ? <span className="b paid">Card needed</span> : null}
        {a.h ? <span className="b mid">Hosts other models</span> : null}
        {a.ep ? <span className="b free">Live demo</span> : null}
        {a.up != null ? <span className={"b " + (a.up >= 95 ? "free" : "paid")}>{a.up}% up{a.lat ? ", " + a.lat + " ms" : ""}</span> : null}
      </div>
      {a.fm !== undefined ? <ModelRows api={a} /> : null}
      <div className="lim">{a.f}</div>
      {why && why.length ? <div className="meta">Why: {why.join(", ")}</div> : null}
      {a.u ? <div className="meta card-note">From the public-apis list. Not yet verified here.</div> : <div className="meta card-note checked"><span className="dot" />Hand-checked</div>}
      <label className="cmp">
        <input type="checkbox" checked={on} disabled={!on && cmp.full} onChange={() => cmp.toggle(a.id)} />
        {!on && cmp.full ? "Compare list is full (3)" : "Add to compare"}
      </label>
      <div className="acts">
        <a className="btn pri" href={a.g} target="_blank" rel="noopener noreferrer">{a.p === "paid" ? "View pricing" : a.u ? "Visit site" : "Get API"}</a>
        <Link className="btn sec" to={"/api/" + a.id}>Details</Link>
      </div>
    </article>
  );
}
