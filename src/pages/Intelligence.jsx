import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useIntelligence } from "../lib/intelligence.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useReveal } from "../hooks/useReveal.js";
import { gsap, ScrollTrigger, reducedMotion } from "../lib/motion.js";

const PAGE = 25;
const CHART_TOP = 12;
const IntelligenceChart = lazy(() => import("../components/IntelligenceChart.jsx"));

const Names = ({ list, label }) => (list.length ? (
  <div className="meta">{label}: {list.slice(0, 4).map((a, i) => (<span key={a.id}>{i ? ", " : ""}<Link to={"/api/" + a.id}>{a.n}</Link></span>))}{list.length > 4 ? " +" + (list.length - 4) + " more" : ""}</div>
) : null);

export default function Intelligence() {
  usePageTitle("AI model intelligence");
  const { data, models, ready, freeOn, paidOn } = useIntelligence();
  const [metric, setMetric] = useState("eci");
  const [q, setQ] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const val = (m) => (metric === "eci" ? m.eci : (m.benchmarks || {})[metric]);
  const list = useMemo(() => models
    .filter((m) => val(m) != null && (!q || m.name.toLowerCase().includes(q.toLowerCase())) && (!freeOnly || freeOn(m).length))
    .sort((a, b) => val(b) - val(a)), [models, metric, q, freeOnly]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = list.slice(0, limit);
  const chartItems = list.slice(0, CHART_TOP).map((m) => ({ name: m.name, org: m.org, score: val(m) }));
  const metrics = [["eci", "Epoch Capabilities Index"], ...(data.benchmarkNames || []).map((n) => [n, n])];
  const panelRef = useRef(null);
  const headRef = useReveal({ y: 16 });
  const controlsRef = useReveal({ y: 14 });
  const chartRef = useReveal({ y: 20 });
  const prevLimit = useRef(limit);

  // Stagger the ranking rows in whenever the metric, filters or page size change.
  useEffect(() => {
    if (!ready || !panelRef.current) return;
    const root = panelRef.current;
    if (reducedMotion()) return;
    const rows = Array.from(root.querySelectorAll(".irow"));
    const fresh = limit > prevLimit.current && rows.length > prevLimit.current ? rows.slice(prevLimit.current) : rows;
    prevLimit.current = limit;
    if (!fresh.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(fresh, { y: 18, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: fresh[0], start: "top 96%", once: true },
      });
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ready, metric, q, freeOnly, limit]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section>
      <div className="pagehead" ref={headRef}>
        <div className="eyebrow"><span className="dot" />Epoch AI · CC BY 4.0</div>
        <h1>How smart are the <em>AI models?</em></h1>
        <p>Rankings from Epoch AI’s public benchmark data. Scores measure specific skills, so the top model is not always the best for your project. We show Epoch’s own index and the benchmarks Epoch runs itself.</p>
      </div>
      {!ready ? (
        <div className="panel">
          <h2 style={{ fontSize: 22 }}>No intelligence data loaded yet</h2>
          <p className="note">The weekly “Update model intelligence data” job downloads the data from Epoch AI. Run it once from the Actions tab, set <code>VITE_DATA_URL</code>, and this page fills in. See docs/OPS.md.</p>
          {data.error ? <p className="note">Last run said: {data.error}</p> : null}
        </div>
      ) : (
        <>
          <div className="row controls" ref={controlsRef}>
            <label>Measure{" "}
              <select value={metric} onChange={(e) => { setMetric(e.target.value); setLimit(PAGE); }}>
                {metrics.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </label>
            <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Search a model" aria-label="Search a model" className="isearch" />
            <label><input type="checkbox" checked={freeOnly} onChange={(e) => { setFreeOnly(e.target.checked); setLimit(PAGE); }} /> Only models I can use free</label>
          </div>
          <div className="count" aria-live="polite">{list.length} models. Data from Epoch AI, updated {data.updated}.</div>

          {chartItems.length > 1 ? (
            <div className="panel chart-panel" ref={chartRef}>
              <div className="shead">
                <h2>{metric === "eci" ? "Capability curve" : metric}</h2>
                <span className="meta">Top {chartItems.length} models · higher is better</span>
              </div>
              <Suspense fallback={<p className="note">Loading chart...</p>}>
                <IntelligenceChart items={chartItems} metric={metric} />
              </Suspense>
            </div>
          ) : null}

          <div className="panel rank-panel" ref={panelRef}>
            {shown.length ? shown.map((m, i) => (
              <div className="irow" key={m.name}>
                <div className="irank">{i + 1}</div>
                <div className="imain">
                  <div><b>{m.name}</b> <span className="meta">{m.org}</span></div>
                  <Names list={freeOn(m)} label="Free on" />
                  <Names list={paidOn(m)} label="Also on" />
                </div>
                <div className="iscore">{val(m)}{metric === "eci" ? "" : "%"}</div>
              </div>
            )) : <p className="note">No models match.</p>}
          </div>
          {list.length > shown.length ? <div className="more"><button className="btn sec" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, list.length - shown.length)} more</button></div> : null}
          <p className="note">Cost check: the “Only models I can use free” toggle matches model families, so check each provider’s free model list before you build.</p>
          <p className="note">“Free on” and “Also on” match by model family (for example Llama or DeepSeek), not by exact version. Check each provider’s model list before you build. Source: <a href="https://epoch.ai/benchmarks" target="_blank" rel="noopener noreferrer">Epoch AI, Capabilities &amp; benchmarking</a>.</p>
        </>
      )}
    </section>
  );
}
