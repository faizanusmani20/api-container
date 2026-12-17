import { useNavigate } from "react-router-dom";
import { useCompare } from "../lib/compare.jsx";
import { useApis } from "../lib/live.jsx";

export default function CompareTray() {
  const { ids, clear } = useCompare();
  const { byId } = useApis();
  const nav = useNavigate();
  if (!ids.length) return null;
  const names = ids.map((i) => byId[i] && byId[i].n).filter(Boolean);
  return (
    <div className="tray on" role="region" aria-label="Compare tray">
      <div className="in">
        <b>{ids.length} selected: {names.join(", ")}</b>
        <span className="spacer" />
        <button className="btn sec" onClick={clear}>Clear</button>
        <button className="btn pri" disabled={ids.length < 2} onClick={() => nav("/compare?ids=" + ids.join(","))}>
          {ids.length < 2 ? "Pick 1 more to compare" : "Compare"}
        </button>
      </div>
    </div>
  );
}
