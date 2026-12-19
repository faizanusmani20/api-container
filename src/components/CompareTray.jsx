import { useNavigate } from "react-router-dom";
import { useCompare } from "../lib/compare.jsx";
import { useApis } from "../lib/live.jsx";
import ApiLogo from "./ApiLogo.jsx";

export default function CompareTray() {
  const { ids, clear, toggle } = useCompare();
  const { byId } = useApis();
  const nav = useNavigate();
  if (!ids.length) return null;
  return (
    <div className="tray on" role="region" aria-label="Compare tray">
      <div className="in">
        <b className="tray-count">{ids.length} selected</b>
        <div className="tray-chips">
          {ids.map((i) => {
            const a = byId[i];
            if (!a) return null;
            return (
              <span className="tray-chip" key={i}>
                <ApiLogo api={a} size={20} />
                <span>{a.n}</span>
                <button type="button" aria-label={"Remove " + a.n + " from compare"} onClick={() => toggle(i)}>×</button>
              </span>
            );
          })}
        </div>
        <span className="spacer" />
        <button className="btn sec" onClick={clear}>Clear</button>
        <button className="btn pri" disabled={ids.length < 2} onClick={() => nav("/compare?ids=" + ids.join(","))}>
          {ids.length < 2 ? "Pick 1 more to compare" : "Compare"}
        </button>
      </div>
    </div>
  );
}
