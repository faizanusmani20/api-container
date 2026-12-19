import { createContext, useCallback, useContext, useMemo, useState } from "react";

const KEY = "apic-saved";
const Ctx = createContext(null);
const read = () => {
  try { return new Set(JSON.parse(window.localStorage.getItem(KEY) || "[]")); } catch { return new Set(); }
};

// Saved APIs are kept in this browser only. Fails quietly if storage is blocked.
export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => (typeof window === "undefined" ? new Set() : read()));
  const toggle = useCallback((id) => {
    setIds((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      try { window.localStorage.setItem(KEY, JSON.stringify([...n])); } catch {}
      return n;
    });
  }, []);
  const clear = useCallback(() => {
    setIds(new Set());
    try { window.localStorage.setItem(KEY, "[]"); } catch {}
  }, []);
  const value = useMemo(() => ({ ids, toggle, clear, has: (id) => ids.has(id) }), [ids, toggle, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useFavorites = () => useContext(Ctx);
