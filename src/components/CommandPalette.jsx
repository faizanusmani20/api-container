import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CATS, PRICE, catName } from "../lib/data.js";
import { pickRow } from "../lib/filter.js";
import { useApis } from "../lib/live.jsx";
import { gsap, reducedMotion } from "../lib/motion.js";
import ApiLogo from "./ApiLogo.jsx";
import Icon from "./Icon.jsx";

const PAGES = [
  { id: "home", label: "Home", sub: "Overview and discovery", to: "/" },
  { id: "browse", label: "Browse all APIs", sub: "Full directory with filters", to: "/apis" },
  { id: "finder", label: "API finder", sub: "Answer three quick questions", to: "/finder" },
  { id: "intel", label: "Model intelligence", sub: "Epoch AI rankings and charts", to: "/intelligence" },
  { id: "compare", label: "Compare APIs", sub: "Side by side table", to: "/compare" },
  { id: "saved", label: "Saved APIs", sub: "Your local collection", to: "/saved" },
  { id: "about", label: "About", sub: "Method, sources and disclaimer", to: "/about" },
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function CommandPalette({ open, onClose }) {
  const nav = useNavigate();
  const { apis } = useApis();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const term = q.trim().toLowerCase();

  const groups = useMemo(() => {
    const out = [];
    const pageHits = PAGES.filter((p) => !term || p.label.toLowerCase().includes(term) || p.sub.toLowerCase().includes(term));
    if (pageHits.length) {
      out.push({
        title: term ? "Pages" : "Jump to",
        items: pageHits.map((p) => ({
          key: "page-" + p.id, kind: "page", label: p.label, sub: p.sub, to: p.to, icon: <Arrow />,
        })),
      });
    }
    const catHits = CATS.filter((c) => !term || c.name.toLowerCase().includes(term) || c.slug.includes(term));
    if (catHits.length) {
      out.push({
        title: "Categories",
        items: catHits.map((c) => ({
          key: "cat-" + c.slug, kind: "cat", label: c.name, sub: "Category", to: "/category/" + c.slug, icon: <Icon name={c.slug} />,
        })),
      });
    }
    let apiList;
    if (term) {
      apiList = apis
        .filter((a) => a.n.toLowerCase().includes(term) || (a.d && a.d.toLowerCase().includes(term)))
        .sort((a, b) => {
          const an = a.n.toLowerCase();
          const bn = b.n.toLowerCase();
          const ar = an.startsWith(term) ? 0 : an.includes(term) ? 1 : 2;
          const br = bn.startsWith(term) ? 0 : bn.includes(term) ? 1 : 2;
          if (ar !== br) return ar - br;
          return (a.u ? 1 : 0) - (b.u ? 1 : 0);
        })
        .slice(0, 9);
    } else {
      apiList = pickRow(apis, (a) => !a.u && !a.k && a.p !== "paid", 5);
    }
    if (apiList.length) {
      out.push({
        title: term ? "APIs" : "Hand-picked APIs",
        items: apiList.map((a) => ({
          key: "api-" + a.id,
          kind: "api",
          label: a.n,
          sub: `${catName(a.c)} · ${PRICE[a.p][0]}${a.k ? " · Key needed" : " · No key"}`,
          to: "/api/" + a.id,
          api: a,
          badge: PRICE[a.p],
        })),
      });
    }
    return out;
  }, [apis, term]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    setActive(0);
  }, [q, open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setQ("");
    setActive(0);
    const t = setTimeout(() => { if (inputRef.current) inputRef.current.focus(); }, 30);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      if (prev && typeof prev.focus === "function") { try { prev.focus(); } catch {} }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => (flat.length ? (a + 1) % flat.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => (flat.length ? (a - 1 + flat.length) % flat.length : 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = flat[active];
        if (item) {
          onClose();
          nav(item.to);
        } else if (q.trim()) {
          onClose();
          nav("/apis?q=" + encodeURIComponent(q.trim()));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, flat, active, q, nav, onClose]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector(".cmdk-item.active");
    if (el) el.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  useLayoutEffect(() => {
    if (!open || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".cmdk-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "power1.out" });
      gsap.fromTo(".cmdk", { opacity: 0, y: -16, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "power3.out" });
    });
    return () => ctx.revert();
  }, [open]);

  if (!open) return null;

  const go = (to) => {
    onClose();
    nav(to);
  };

  return (
    <div className="cmdk-layer" role="dialog" aria-modal="true" aria-label="Command menu">
      <div className="cmdk-backdrop" onClick={onClose} />
      <div className="cmdk">
        <div className="cmdk-top">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search APIs, categories, pages…"
            aria-label="Search APIs, categories and pages"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="button" className="cmdk-esc" onClick={onClose}>Esc</button>
        </div>
        <div className="cmdk-list" ref={listRef} role="listbox" aria-label="Results">
          {groups.length ? groups.map((g) => (
            <div className="cmdk-group" key={g.title}>
              <div className="cmdk-gtitle">{g.title}</div>
              {g.items.map((item) => {
                const idx = flat.indexOf(item);
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="option"
                    aria-selected={idx === active}
                    className={"cmdk-item" + (idx === active ? " active" : "")}
                    onMouseMove={() => { if (idx !== active) setActive(idx); }}
                    onClick={() => go(item.to)}
                  >
                    {item.kind === "api" ? (
                      <ApiLogo api={item.api} size={30} className="cmdk-logo" />
                    ) : (
                      <span className="ci">{item.icon}</span>
                    )}
                    <span className="cmain">
                      <b>{item.label}</b>
                      <span>{item.sub}</span>
                    </span>
                    <span className="cmeta">
                      {item.badge ? <span className={"b " + item.badge[1]}>{item.badge[0]}</span> : null}
                      <span className="enter">↵</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )) : (
            <div className="cmdk-empty">
              <p>No matches for “{q.trim()}”.</p>
              {q.trim() ? (
                <button type="button" className="btn sec" onClick={() => go("/apis?q=" + encodeURIComponent(q.trim()))}>
                  Search all APIs for “{q.trim()}”
                </button>
              ) : null}
            </div>
          )}
        </div>
        <div className="cmdk-foot">
          <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
          <span className="spacer" />
          <span className="cmdk-brand">API Container</span>
        </div>
      </div>
    </div>
  );
}
