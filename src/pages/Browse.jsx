import { useEffect, useMemo, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { CATS, catName } from "../lib/data.js";
import { filterApis } from "../lib/filter.js";
import { useApis } from "../lib/live.jsx";
import { useFilters } from "../hooks/useFilters.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import CategoryTiles from "../components/CategoryTiles.jsx";
import FilterBar from "../components/FilterBar.jsx";
import ApiCard from "../components/ApiCard.jsx";
import { useReveal } from "../hooks/useReveal.js";

const PAGE = 36;

export default function Browse() {
  const { slug } = useParams();
  const cat = slug || "all";
  const { apis } = useApis();
  const [f, set, reset] = useFilters();
  const { search } = useLocation();
  const countRef = useReveal({ y: 10, duration: 0.4 });
  const [limit, setLimit] = useState(PAGE);
  const key = cat + JSON.stringify(f);
  const list = useMemo(() => filterApis(apis, cat, f), [apis, key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setLimit(PAGE), [key]);
  usePageTitle(cat === "all" ? "All APIs" : catName(cat) + " APIs");
  const shown = list.slice(0, limit);

  if (cat !== "all" && !CATS.some((c) => c.slug === cat)) return <p className="count">That category does not exist.</p>;
  return (
    <section>
      <div className="pagehead compact">
        <div className="eyebrow"><span className="dot" />Directory</div>
        <h1>{cat === "all" ? "All APIs" : catName(cat) + " APIs"}</h1>
        <p>Filter by pricing, key and browser support. Hand-checked entries always come first.</p>
      </div>
      <div className="catwrap"><h2>Browse by type</h2><CategoryTiles active={cat} search={search} /></div>
      <FilterBar f={f} set={set} reset={reset} />
      <div className="count" aria-live="polite" ref={countRef}>{list.length} {list.length === 1 ? "API" : "APIs"} found{list.length > shown.length ? ", showing " + shown.length : ""}</div>
      <div className="grid">
        {shown.length ? shown.map((a) => <ApiCard key={a.id} api={a} />) : (
          <div className="empty"><b>No APIs match these filters.</b><br />Try a different word, or press Reset filters.</div>
        )}
        {list.length > shown.length ? (
          <div className="more"><button className="btn sec" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, list.length - shown.length)} more ({list.length - shown.length} left)</button></div>
        ) : null}
      </div>
    </section>
  );
}
