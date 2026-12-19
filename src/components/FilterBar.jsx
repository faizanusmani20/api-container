import { PRICE } from "../lib/data.js";

export default function FilterBar({ f, set, reset }) {
  const chips = [["all", "All pricing"], ...Object.entries(PRICE).map(([k, v]) => [k, v[0]])];
  const active = [];
  if (f.q) active.push(["q", "Search: “" + f.q + "”", () => set({ q: "" })]);
  if (f.price !== "all") active.push(["price", PRICE[f.price][0], () => set({ price: "all" })]);
  if (f.nokey) active.push(["nokey", "No key needed", () => set({ nokey: false })]);
  if (f.nocard) active.push(["nocard", "No credit card", () => set({ nocard: false })]);
  if (f.host) active.push(["host", "Hosts other models", () => set({ host: false })]);
  if (f.br) active.push(["br", "Works in browser", () => set({ br: false })]);
  if (f.sort !== "free") active.push(["sort", "Sort: " + (f.sort === "name" ? "Name" : "No key first"), () => set({ sort: "free" })]);
  return (
    <div className="bar">
      <div className="row bar-top">
        <div className="fsearchwrap">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input
            type="search"
            className="fsearch"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search APIs by name or task…"
            aria-label="Search APIs"
          />
        </div>
        <div className="fprice" role="group" aria-label="Pricing">
          {chips.map(([k, label]) => (
            <button key={k} className="chip" aria-pressed={f.price === k} onClick={() => set({ price: k })}>{label}</button>
          ))}
        </div>
      </div>
      <div className="row">
        <label><input type="checkbox" checked={f.nokey} onChange={(e) => set({ nokey: e.target.checked })} /> No key needed</label>
        <label><input type="checkbox" checked={f.nocard} onChange={(e) => set({ nocard: e.target.checked })} /> No credit card</label>
        <label><input type="checkbox" checked={f.host} onChange={(e) => set({ host: e.target.checked })} /> Hosts other companies’ models</label>
        <label><input type="checkbox" checked={f.br} onChange={(e) => set({ br: e.target.checked })} /> Works in the browser (CORS)</label>
        <span className="spacer" />
        <label>Sort{" "}
          <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
            <option value="free">Free first</option>
            <option value="name">Name</option>
            <option value="nokey">No key first</option>
          </select>
        </label>
        <button className="btn sec" onClick={reset}>Reset filters</button>
      </div>
      {active.length ? (
        <div className="row activefilters" aria-label="Active filters">
          <span className="aflabel">Active</span>
          {active.map(([k, label, fn]) => (
            <button key={k} type="button" className="fchip" onClick={fn} aria-label={"Remove filter: " + label}>
              {label}<span aria-hidden="true">×</span>
            </button>
          ))}
          {active.length > 1 ? <button type="button" className="linkbtn" onClick={reset}>Clear all</button> : null}
        </div>
      ) : null}
    </div>
  );
}
