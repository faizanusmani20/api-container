import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TASKS, catName } from "../lib/data.js";
import { filterApis, pickRow } from "../lib/filter.js";
import { useApis } from "../lib/live.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useReveal } from "../hooks/useReveal.js";
import { gsap, reducedMotion } from "../lib/motion.js";
import QuickPicks from "../components/QuickPicks.jsx";
import CategoryTiles from "../components/CategoryTiles.jsx";
import ApiCard from "../components/ApiCard.jsx";

function Section({ title, linkTo, linkText, children }) {
  const ref = useReveal({ y: 18 });
  return (
    <section className="section" ref={ref}>
      <div className="shead"><h2>{title}</h2><Link to={linkTo}>{linkText}</Link></div>
      {children}
    </section>
  );
}

export default function Home() {
  usePageTitle("");
  const { apis, stats } = useApis();
  const [task, setTask] = useState("weather");
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const nav = useNavigate();
  const heroRef = useRef(null);
  const picksRef = useRef(null);
  const inputRef = useRef(null);
  const go = (e) => { e.preventDefault(); nav("/apis" + (q.trim() ? "?q=" + encodeURIComponent(q.trim()) : "")); };
  const freeAI = useMemo(() => pickRow(apis, (a) => a.c === "ai" && a.p !== "paid" && !a.u, 6), [apis]);
  const noKey = useMemo(() => pickRow(apis, (a) => !a.k && !a.u && a.p !== "paid", 6), [apis]);
  const gems = useMemo(() => pickRow(apis, (a) => !a.u && !a.k && !a.cc && a.p !== "paid" && a.c !== "ai", 6), [apis]);
  const nums = [[stats.total, "APIs listed"], [stats.free, "fully free"], [stats.noKey, "need no key"], [stats.categories, "categories"]];
  const statIcons = [
    <><rect key="a" x="3" y="3" width="7" height="7" rx="1.8" /><rect key="b" x="14" y="3" width="7" height="7" rx="1.8" /><rect key="c" x="3" y="14" width="7" height="7" rx="1.8" /><rect key="d" x="14" y="14" width="7" height="7" rx="1.8" /></>,
    <><path key="a" d="M12 3l2.6 5.6L20.5 9l-4.3 4.1L17.4 19 12 15.9 6.6 19l1.2-5.9L3.5 9l5.9-.4z" /></>,
    <><circle key="a" cx="8" cy="15" r="4" /><path key="b" d="M11 12l8-8M16 7l3 3M14 9l2 2" /></>,
    <><path key="a" d="M12 3l9 5-9 5-9-5 9-5z" /><path key="b" d="M3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  ];
  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return [];
    return filterApis(apis, "all", { q, price: "all", nokey: false, nocard: false, host: false, br: false, sort: "free" }).slice(0, 6);
  }, [apis, q]);

  // Hero entrance: staggered copy, panel, and count-up stats.
  useLayoutEffect(() => {
    if (reducedMotion() || !heroRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero]", { y: 26, opacity: 0, duration: 0.7, stagger: 0.08 })
        .from(picksRef.current, { y: 36, opacity: 0, scale: 0.97, duration: 0.8 }, 0.18)
        .from(".picks .pk", { x: 16, opacity: 0, duration: 0.45, stagger: 0.07 }, 0.45);
      gsap.utils.toArray("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count) || 0;
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target, duration: 1.2, delay: 0.35, ease: "power2.out", snap: { v: 1 },
          onUpdate: () => { el.textContent = obj.v.toLocaleString(); },
        });
      });
      const st = { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: 0.6 };
      gsap.to(".hero-copy", { y: -34, ease: "none", scrollTrigger: { ...st } });
      gsap.to(".hero .picks", { y: -58, ease: "none", scrollTrigger: { ...st } });
    }, heroRef);
    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Cycle example searches in the hero placeholder.
  useEffect(() => {
    const input = inputRef.current;
    if (!input || reducedMotion()) return;
    const fallback = "Search by name or task, like weather or chatbot";
    const phrases = ["weather…", "a chatbot…", "stock prices…", "maps…", "free AI models…", "a movie database…"];
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, delay: 1, defaults: { ease: "none" } });
      phrases.forEach((p) => {
        const full = "Try “" + p + "”";
        const obj = { n: 0 };
        tl.to(obj, {
          n: full.length, duration: full.length * 0.04,
          onUpdate: () => { if (!input.value) input.placeholder = full.slice(0, Math.round(obj.n)); },
        })
          .to({}, { duration: 1.7 })
          .to(obj, {
            n: 0, duration: full.length * 0.022,
            onUpdate: () => { if (!input.value) input.placeholder = obj.n > 0 ? full.slice(0, Math.round(obj.n)) : fallback; },
          })
          .to({}, { duration: 0.35 });
      });
    }, inputRef);
    return () => {
      ctx.revert();
      if (inputRef.current) inputRef.current.placeholder = fallback;
    };
  }, []);

  return (
    <>
      <section className="hero" ref={heroRef}>
        <div className="hero-copy">
          <div className="eyebrow" data-hero><span className="dot" />Free API directory for builders</div>
          <h1 data-hero>Pick the <span className="grad">right API</span> for your project</h1>
          <div className="sub" data-hero>Browse free and paid APIs by what they do, check the limits, compare them side by side, then get your key from the official site.</div>
          <form className="search" role="search" onSubmit={go} data-hero>
            <div className="searchbox">
              <span className="sicon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg></span>
              <input
                ref={inputRef}
                type="search" value={q} onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
                placeholder="Search by name or task, like weather or chatbot" aria-label="Search APIs"
                autoComplete="off" aria-expanded={focus && suggestions.length > 0}
              />
              <button type="button" className="skbd" onClick={() => window.dispatchEvent(new Event("open-cmdk"))} aria-label="Open quick search" title="Quick search (Ctrl/⌘ K)">⌘K</button>
              {focus && suggestions.length > 0 ? (
                <div className="suggest" role="listbox" aria-label="API suggestions">
                  {suggestions.map((a) => (
                    <Link key={a.id} to={"/api/" + a.id} className="srow" role="option" aria-selected="false">
                      <b>{a.n}</b><span>{catName(a.c)}</span>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
            <button className="btn pri" type="submit">Search</button>
          </form>
          <div className="trust" data-hero>Official links only. No affiliate links, no signup on our site.</div>
          <div className="ask" data-hero>What are you building?</div>
          <div className="chips" data-hero>
            {TASKS.map((t) => (<button key={t.cat} className="chip" aria-pressed={task === t.cat} onClick={() => setTask(t.cat)}>{t.label}</button>))}
          </div>
          <div className="stats" data-hero>
            {nums.map(([n, l], i) => (
              <div key={l}>
                <span className="sic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{statIcons[i]}</svg></span>
                <b data-count={n}>{typeof n === "number" ? n.toLocaleString() : n}</b>
                <span className="slab">{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div ref={picksRef}><QuickPicks task={task} /></div>
      </section>

      <section className="catwrap"><h2>Browse by type</h2><CategoryTiles /></section>

      <Section title="No key or card needed" linkTo="/apis?nokey=1&nocard=1" linkText="See all no-key APIs">
        <p className="note" style={{ margin: "-6px 0 12px" }}>Hand-checked APIs that work without a signup or credit card.</p>
        <div className="grid compact">{gems.map((a) => <ApiCard key={a.id} api={a} />)}</div>
      </Section>

      <Section title="Free AI APIs to start with" linkTo="/category/ai" linkText="See all AI APIs">
        <div className="grid compact">{freeAI.map((a) => <ApiCard key={a.id} api={a} />)}</div>
      </Section>

      <Section title="Start without an API key" linkTo="/apis?nokey=1" linkText="See all no-key APIs">
        <div className="grid compact">{noKey.map((a) => <ApiCard key={a.id} api={a} />)}</div>
      </Section>

      <section className="panel cta">
        <div><h2>Not sure which one to pick?</h2><p className="note" style={{ margin: "6px 0 0" }}>Answer three quick questions and get a short list.</p></div>
        <div className="cta-actions">
          <Link className="btn sec" to="/intelligence">See smartest models</Link>
          <Link className="btn pri" to="/finder">Open the API finder</Link>
        </div>
      </section>
    </>
  );
}
