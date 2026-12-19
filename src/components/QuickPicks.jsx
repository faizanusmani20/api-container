import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { TASKS, PRICE, catName } from "../lib/data.js";
import { topPicks } from "../lib/filter.js";
import { useApis } from "../lib/live.jsx";
import { gsap, reducedMotion } from "../lib/motion.js";
import ApiLogo from "./ApiLogo.jsx";

export default function QuickPicks({ task }) {
  const { apis, counts } = useApis();
  const t = TASKS.find((x) => x.cat === task) || TASKS[0];
  const top = topPicks(apis, t.cat);
  const ref = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reducedMotion() || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".pk", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: "power2.out", clearProps: "transform,opacity" });
      gsap.fromTo("h2", { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "transform,opacity" });
    }, ref);
    return () => ctx.revert();
  }, [task]);

  return (
    <aside className="picks" aria-live="polite" ref={ref}>
      <div className="picks-kicker"><span className="dot" />Top picks</div>
      <h2>{t.label}</h2>
      <div className="psub">Free and easy to start first</div>
      {top.map((a) => {
        const pr = PRICE[a.p];
        return (
          <div className="pk" key={a.id}>
            <ApiLogo api={a} size={34} className="pk-logo" />
            <div className="pi">
              <b><Link to={"/api/" + a.id}>{a.n}</Link></b>
              <div className="badges">
                <span className={"b " + pr[1]}>{pr[0]}</span>
                <span className={"b " + (a.k ? "mid" : "free")}>{a.k ? "Key needed" : "No key"}</span>
              </div>
            </div>
            <a className="btn pri" href={a.g} target="_blank" rel="noopener noreferrer">{a.p === "paid" ? "View pricing" : a.u ? "Visit site" : "Get API"}</a>
          </div>
        );
      })}
      <Link className="btn sec" to={"/category/" + t.cat}>See all {counts[t.cat] || 0} {catName(t.cat)} APIs</Link>
    </aside>
  );
}
