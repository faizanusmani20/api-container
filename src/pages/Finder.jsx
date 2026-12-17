import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TASKS, PRICE, catName } from "../lib/data.js";
import { filterApis } from "../lib/filter.js";
import { useApis } from "../lib/live.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import ApiCard from "../components/ApiCard.jsx";

const Q = ({ title, children }) => (<div className="panel"><h2 style={{ fontSize: 22, marginBottom: 10 }}>{title}</h2><div className="chips">{children}</div></div>);

export default function Finder() {
  usePageTitle("API finder");
  const { apis } = useApis();
  const [cat, setCat] = useState("ai");
  const [budget, setBudget] = useState("free");
  const [key, setKey] = useState("any");
  const [browser, setBrowser] = useState(false);
  const f = { q: "", price: "all", nokey: key === "none", nocard: budget === "free", host: false, br: browser, sort: "free" };
  const list = useMemo(() => filterApis(apis, cat, f).filter((a) => budget !== "free" || a.p !== "paid"), [apis, cat, budget, key, browser]); // eslint-disable-line react-hooks/exhaustive-deps
  const top = list.slice(0, 6);
  const why = (a) => [!a.u && "hand-checked", PRICE[a.p][0].toLowerCase(), !a.k && "no key", a.br && "works in the browser", a.ep && "live demo"].filter(Boolean);
  const chip = (on, label, fn) => (<button key={label} className="chip" aria-pressed={on} onClick={fn}>{label}</button>);
  return (
    <section>
      <div className="pagehead compact">
        <div className="eyebrow"><span className="dot" />Finder</div>
        <h1>Which API should I use?</h1>
        <p>Three quick questions, then a short list with the reasons shown.</p>
      </div>
      <div className="stack finder-stack">
        <Q title="1. What are you building?">{TASKS.map((t) => chip(cat === t.cat, t.label, () => setCat(t.cat)))}</Q>
        <Q title="2. What is your budget?">
          {chip(budget === "free", "Free only, no card", () => setBudget("free"))}
          {chip(budget === "any", "Free or paid is fine", () => setBudget("any"))}
        </Q>
        <Q title="3. Anything else?">
          {chip(key === "none", "No signup or key", () => setKey(key === "none" ? "any" : "none"))}
          {chip(browser, "Must work in the browser", () => setBrowser(!browser))}
        </Q>
      </div>
      <div className="count" aria-live="polite">{list.length} matches in {catName(cat)}{list.length > top.length ? ", showing the best " + top.length : ""}</div>
      <div className="grid compact">
        {top.length ? top.map((a) => <ApiCard key={a.id} api={a} why={why(a)} />) : (<div className="empty"><b>No APIs match all of these.</b><br />Try relaxing one of the choices above.</div>)}
      </div>
      {list.length > top.length ? <p><Link to={"/category/" + cat + (key === "none" ? "?nokey=1" : "")}>See all {list.length} in {catName(cat)}</Link></p> : null}
    </section>
  );
}
