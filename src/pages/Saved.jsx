import { Link } from "react-router-dom";
import { useApis } from "../lib/live.jsx";
import { useFavorites } from "../lib/favorites.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import ApiCard from "../components/ApiCard.jsx";

export default function Saved() {
  usePageTitle("Saved APIs");
  const { byId } = useApis();
  const { ids, clear } = useFavorites();
  const list = [...ids].map((i) => byId[i]).filter(Boolean);
  return (
    <section>
      <div className="pagehead compact row-head">
        <div>
          <div className="eyebrow"><span className="dot" />Your collection</div>
          <h1>Saved APIs{list.length ? <span className="head-count">{list.length}</span> : null}</h1>
          <p>Kept in this browser only. Press the heart on any API to add it here.</p>
        </div>
        {list.length ? <button type="button" className="btn sec" onClick={clear}>Clear all saved</button> : null}
      </div>
      {list.length ? (<div className="grid compact">{list.map((a) => <ApiCard key={a.id} api={a} />)}</div>) : (
        <div className="empty"><span className="empty-ic" aria-hidden="true">♡</span><b>Nothing saved yet.</b><br />Press the heart on any API to keep it here. Saved APIs stay in this browser only.<br /><br /><Link className="btn pri" to="/apis">Browse APIs</Link></div>
      )}
    </section>
  );
}
