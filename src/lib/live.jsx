import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BASE_APIS, CATS } from "./data.js";
import { DATA_URL } from "./config.js";

const Ctx = createContext(null);
const get = (f) => fetch(DATA_URL + "/" + f).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

// Merges live benchmark numbers and dead-link flags into the API list, and exposes counts and stats.
export function LiveProvider({ children }) {
  const [live, setLive] = useState({ sum: {}, links: {}, ready: false });
  useEffect(() => {
    if (!DATA_URL) return;
    let off = false;
    Promise.all([get("summary.json"), get("link-status.json")]).then(([s, l]) => {
      if (!off) setLive({ sum: s.byName || {}, links: l.byName || {}, ready: true });
    });
    return () => { off = true; };
  }, []);

  const value = useMemo(() => {
    const all = BASE_APIS.map((a) => {
      const s = live.sum[a.n], l = live.links[a.n];
      if (!s && !l) return a;
      return { ...a, ...(s && s.uptime != null ? { up: s.uptime, lat: s.medianMs } : {}), ...(l && l.dead ? { dead: 1 } : {}) };
    });
    const apis = all.filter((a) => !a.dead);
    const counts = {};
    apis.forEach((a) => { counts[a.c] = (counts[a.c] || 0) + 1; });
    const byId = Object.fromEntries(all.map((a) => [a.id, a]));
    const stats = {
      total: apis.length,
      free: apis.filter((a) => a.p === "free" || a.p === "open").length,
      noKey: apis.filter((a) => !a.k).length,
      categories: CATS.length,
    };
    return { all, apis, counts, byId, stats, hasLive: live.ready };
  }, [live]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useApis = () => useContext(Ctx);
