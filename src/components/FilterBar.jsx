import { PRICE } from "../lib/data.js";

export default function FilterBar({ f, set, reset }) {
  const chips = [["all", "All pricing"], ...Object.entries(PRICE).map(([k, v]) => [k, v[0]])];
  return (
    <div className="bar">
      <div className="row" role="group" aria-label="Pricing">
        {chips.map(([k, label]) => (
          <button key={k} className="chip" aria-pressed={f.price === k} onClick={() => set({ price: k })}>{label}</button>
        ))}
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
    </div>
  );
}
