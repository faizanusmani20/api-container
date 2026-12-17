import { useSearchParams } from "react-router-dom";

// Filters live in the URL, so every filtered view can be shared or bookmarked.
export function useFilters() {
  const [sp, setSp] = useSearchParams();
  const f = {
    q: sp.get("q") || "",
    price: sp.get("price") || "all",
    nokey: sp.get("nokey") === "1",
    nocard: sp.get("nocard") === "1",
    host: sp.get("host") === "1",
    br: sp.get("br") === "1",
    sort: sp.get("sort") || "free",
  };
  const set = (patch) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) {
      if (v === false || v === "" || v === "all" || (k === "sort" && v === "free")) n.delete(k);
      else n.set(k, v === true ? "1" : v);
    }
    setSp(n, { replace: true });
  };
  return [f, set, () => setSp({}, { replace: true })];
}
