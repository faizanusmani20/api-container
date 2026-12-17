import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { LiveProvider } from "./lib/live.jsx";
import { FavoritesProvider, useFavorites } from "./lib/favorites.jsx";
import { CompareProvider } from "./lib/compare.jsx";
import { IntelligenceProvider } from "./lib/intelligence.jsx";
import { ScrollTrigger } from "./lib/motion.js";
import Intelligence from "./pages/Intelligence.jsx";
import CompareTray from "./components/CompareTray.jsx";
import Home from "./pages/Home.jsx";
import Browse from "./pages/Browse.jsx";
import Compare from "./pages/Compare.jsx";
import ApiDetail from "./pages/ApiDetail.jsx";
import Saved from "./pages/Saved.jsx";
import Finder from "./pages/Finder.jsx";
import About from "./pages/About.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); ScrollTrigger.refresh(); }, [pathname]);
  return null;
}

function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      start: 0, end: "max", scrub: 0.3,
      onUpdate: (self) => { el.style.transform = `scaleX(${self.progress})`; },
    });
    return () => st.kill();
  }, []);
  return <div className="progress" ref={ref} aria-hidden="true" />;
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try { return document.documentElement.dataset.theme || "dark"; } catch { return "dark"; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch {}
  }, [theme]);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button className="theme-toggle" type="button" aria-label={"Switch to " + next + " theme"} title={"Switch to " + next + " theme"} onClick={() => setTheme(next)}>
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8z" /></svg>
      )}
    </button>
  );
}

function Nav() {
  const { ids } = useFavorites();
  return (
    <nav aria-label="Main">
      <NavLink to="/apis">Browse</NavLink>
      <NavLink to="/finder">Finder</NavLink>
      <NavLink to="/intelligence">Intelligence</NavLink>
      <NavLink to="/saved">Saved{ids.size ? <span className="nbadge">{ids.size}</span> : null}</NavLink>
      <NavLink to="/about">About</NavLink>
      <ThemeToggle />
    </nav>
  );
}

export default function App() {
  return (
    <LiveProvider>
      <FavoritesProvider>
        <CompareProvider>
          <IntelligenceProvider>
            <ScrollProgress />
            <div className="bgfx" aria-hidden="true"><span className="orb orb1" /><span className="orb orb2" /><span className="orb orb3" /><span className="gridlines" /></div>
            <div className="wrap">
              <ScrollToTop />
              <header>
                <Link to="/" className="logo">
                  <span className="logomark" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6 3 12l5 6M16 6l5 6-5 6M13.5 4l-3 16" /></svg></span>
                  API<span>Container</span>
                </Link>
                <Nav />
              </header>
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/apis" element={<Browse />} />
                  <Route path="/category/:slug" element={<Browse />} />
                  <Route path="/api/:id" element={<ApiDetail />} />
                  <Route path="/compare" element={<Compare />} />
                  <Route path="/finder" element={<Finder />} />
                  <Route path="/intelligence" element={<Intelligence />} />
                  <Route path="/saved" element={<Saved />} />
                  <Route path="/about" element={<About />} />
                  <Route path="*" element={<p className="count">Page not found. <Link to="/">Go home</Link></p>} />
                </Routes>
              </main>
              <footer>
                <div className="footgrid">
                  <div className="footbrand">
                    <Link to="/" className="logo"><span className="logomark" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6 3 12l5 6M16 6l5 6-5 6M13.5 4l-3 16" /></svg></span>API<span>Container</span></Link>
                    <p>Free API directory for students. No signup, no affiliate links, just official links and honest labels.</p>
                  </div>
                  <div className="footcol">
                    <b>Explore</b>
                    <Link to="/apis">All APIs</Link>
                    <Link to="/intelligence">Model intelligence</Link>
                    <Link to="/finder">API finder</Link>
                    <Link to="/saved">Saved APIs</Link>
                  </div>
                  <div className="footcol">
                    <b>Sources</b>
                    <a href="https://epoch.ai/benchmarks" target="_blank" rel="noopener noreferrer">Epoch AI (CC BY 4.0)</a>
                    <a href="https://github.com/public-apis/public-apis" target="_blank" rel="noopener noreferrer">public-apis (MIT)</a>
                    <Link to="/about">Method &amp; disclaimer</Link>
                  </div>
                </div>
                <p className="footnote">We don’t sell APIs and we use no affiliate links. Every button goes to the official provider. Limits and prices change often, so always check the official pricing page. Hand-checked entries come first. Many more come from the open-source public-apis project (MIT licence) and are not verified yet. Model intelligence data: Epoch AI (CC BY 4.0).</p>
              </footer>
            </div>
            <CompareTray />
          </IntelligenceProvider>
        </CompareProvider>
      </FavoritesProvider>
    </LiveProvider>
  );
}
