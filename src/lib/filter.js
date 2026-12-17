import { PRICE, RANK, catName } from "./data.js";

const handFirst = (a) => a.u || 0; // hand-checked entries come before seeded ones

export function filterApis(apis, cat, f) {
  const q = f.q.trim().toLowerCase();
  const r = apis.filter(
    (a) =>
      (cat === "all" || a.c === cat) &&
      (f.price === "all" || a.p === f.price) &&
      (!f.nokey || !a.k) &&
      (!f.nocard || !a.cc) &&
      (!f.host || a.h) &&
      (!f.br || a.br) &&
      (!q || (a.n + " " + a.d + " " + (a.m || "") + " " + (a.fm || "") + " " + (a.pm || "") + " " + catName(a.c) + " " + PRICE[a.p][0]).toLowerCase().includes(q))
  );
  if (f.sort === "name") r.sort((a, b) => handFirst(a) - handFirst(b) || a.n.localeCompare(b.n));
  else if (f.sort === "nokey") r.sort((a, b) => handFirst(a) - handFirst(b) || a.k - b.k || RANK[a.p] - RANK[b.p]);
  else r.sort((a, b) => handFirst(a) - handFirst(b) || RANK[a.p] - RANK[b.p] || a.k - b.k);
  return r;
}

const byEase = (a, b) => handFirst(a) - handFirst(b) || RANK[a.p] - RANK[b.p] || a.k - b.k;

export const topPicks = (apis, cat, n = 3) => apis.filter((a) => a.c === cat).sort(byEase).slice(0, n);
export const pickRow = (apis, pred, n = 6) => apis.filter(pred).sort(byEase).slice(0, n);

export function similar(apis, a, n = 4) {
  return apis
    .filter((x) => x.id !== a.id && x.c === a.c)
    .sort((x, y) => handFirst(x) - handFirst(y) || (x.p === a.p ? 0 : 1) - (y.p === a.p ? 0 : 1) || RANK[x.p] - RANK[y.p])
    .slice(0, n);
}
