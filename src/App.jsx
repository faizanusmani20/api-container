import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { LiveProvider } from "./lib/live.jsx";
import { FavoritesProvider, useFavorites } from "./lib/favorites.jsx";
import { CompareProvider } from "./lib/compare.jsx";
import { IntelligenceProvider } from "./lib/intelligence.jsx";
import { ScrollTrigger, gsap, reducedMotion } from "./lib/motion.js";
import Intelligence from "./pages/Intelligence.jsx";
import CompareTray from "./components/CompareTray.jsx";
import Home from "./pages/Home.jsx";
import Browse from "./pages/Browse.jsx";
import Compare from "./pages/Compare.jsx";
import ApiDetail from "./pages/ApiDetail.jsx";
import Saved from "./pages/Saved.jsx";
import Finder from "./pages/Finder.jsx";
import About from "./pages/About.jsx";
import CommandPalette from "./components/CommandPalette.jsx";

const Scene3D = lazy(() => import("./components/Scene3D.jsx"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); ScrollTrigger.refresh(); }, [pathname]);
  return null;
}

function PageTransition({ children }) {
  const { pathname } = useLocation();
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion() || !ref.current) return;
    const tw = gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", clearProps: "opacity,transform" });
    return () => tw.kill();
  }, [pathname]);
  return <div ref={ref} className="page">{children}</div>;
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try { return document.documentElement.dataset.theme || "light"; } catch { return "light"; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme-v2", theme); } catch {}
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

function Header({ onSearch }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => el.classList.toggle("scrolled", window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    let tw;
    if (!reducedMotion()) {
      tw = gsap.from(el, { y: -18, opacity: 0, duration: 0.6, ease: "power3.out", clearProps: "opacity,transform" });
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (tw) tw.kill();
    };
  }, []);
  return (
    <header ref={ref}>
      <Link to="/" className="logo">
        <span className="logomark" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6 3 12l5 6M16 6l5 6-5 6M13.5 4l-3 16" /></svg></span>
        API<span>Container</span>
      </Link>
      <button className="hsearch" type="button" onClick={onSearch} aria-label="Search APIs and pages (Command K)" title="Search (Ctrl/⌘ K)">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <span>Search</span>
        <kbd>⌘K</kbd>
      </button>
      <Nav />
    </header>
  );
}

export default function App() {
  const [cmdk, setCmdk] = useState(false);
  const closeCmdk = useCallback(() => setCmdk(false), []);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmdk((v) => !v);
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const t = e.target;
        const tag = t && t.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && !(t && t.isContentEditable)) {
          e.preventDefault();
          setCmdk(true);
        }
      }
    };
    const onOpen = () => setCmdk(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-cmdk", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-cmdk", onOpen);
    };
  }, []);
  return (
    <LiveProvider>
      <FavoritesProvider>
        <CompareProvider>
          <IntelligenceProvider>
            <div className="bg-grid" aria-hidden="true" />
            <div className="bg-glow" aria-hidden="true" />
            <Suspense fallback={null}><Scene3D /></Suspense>
            <div className="wrap">
              <ScrollToTop />
              <Header onSearch={() => setCmdk(true)} />
              <main>
                <PageTransition>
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
                </PageTransition>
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
            <CommandPalette open={cmdk} onClose={closeCmdk} />
          </IntelligenceProvider>
        </CompareProvider>
      </FavoritesProvider>
    </LiveProvider>
  );
}
