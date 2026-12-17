import { createContext, useContext, useMemo, useState } from "react";

export const MAX_COMPARE = 3;
const Ctx = createContext(null);

export function CompareProvider({ children }) {
  const [ids, setIds] = useState([]);
  const value = useMemo(() => ({
    ids,
    has: (id) => ids.includes(id),
    full: ids.length >= MAX_COMPARE,
    toggle: (id) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_COMPARE ? p : [...p, id])),
    clear: () => setIds([]),
  }), [ids]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCompare = () => useContext(Ctx);
