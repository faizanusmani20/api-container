import { Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { useIntelligence, providerFamilies } from "../lib/intelligence.jsx";
import { useReveal } from "../hooks/useReveal.js";

const IntelligenceChart = lazy(() => import("./IntelligenceChart.jsx"));

// Shows how smart the model families offered by this API are, from Epoch AI's public data.
export default function IntelligenceBox({ api }) {
  const intel = useIntelligence();
  const panelRef = useReveal({ y: 20 });
  const list = api.c === "ai" && providerFamilies(api).length ? intel.matched(api, 5) : [];

  if (api.c !== "ai" || !providerFamilies(api).length) return null;
  const chartItems = list.map((m) => ({ name: m.name, org: m.org, score: m.eci }));
  return (
    <div className="panel" ref={panelRef}>
      <h2 style={{ fontSize: 22, marginBottom: 8 }}>Model intelligence</h2>
      {list.length ? (
        <>
          <Suspense fallback={<p className="note">Loading chart...</p>}>
            <IntelligenceChart items={chartItems} metric="eci" compact />
          </Suspense>
          <div className="mini-ranks">
            {list.map((m) => (
              <div className="irow simple" key={m.name}>
                <div className="imain">
                  <div><b>{m.name}</b> <span className="meta">{m.org}</span></div>
                </div>
                <div className="iscore">{m.eci}</div>
              </div>
            ))}
          </div>
          <p className="note">Epoch Capabilities Index for the model families this API offers. Which exact versions you get depends on the provider, so check its model list. <Link to="/intelligence">See the full ranking</Link></p>
        </>
      ) : (
        <p className="note">Intelligence scores for the models offered here appear once the intelligence data has been loaded. <Link to="/intelligence">How it works</Link></p>
      )}
    </div>
  );
}
