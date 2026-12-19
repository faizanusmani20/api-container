import { Link } from "react-router-dom";
import { CATS } from "../lib/data.js";
import { useApis } from "../lib/live.jsx";
import Icon from "./Icon.jsx";
import { useReveal } from "../hooks/useReveal.js";

const HUES = {
  all: 217, ai: 232, weather: 199, movies: 224, finance: 214, maps: 194, news: 236,
  education: 209, games: 240, devtools: 220, media: 204, health: 228, opendata: 197,
};

function Tile({ c, active, search }) {
  const ref = useReveal({ y: 16, duration: 0.45 });
  return (
    <Link ref={ref} to={c.to + search} className="tile" style={{ "--h": HUES[c.slug] || 217 }} aria-current={active === c.slug ? "page" : undefined}>
      <span className="ic"><Icon name={c.slug} /></span>
      <span className="tile-text"><b>{c.name}</b><small>{c.count} {c.count === 1 ? "API" : "APIs"}</small></span>
      <span className="tile-arrow" aria-hidden="true">↗</span>
    </Link>
  );
}

export default function CategoryTiles({ active = "all", search = "" }) {
  const { counts, stats } = useApis();
  const items = [{ slug: "all", name: "All APIs", hue: 230, count: stats.total, to: "/apis" }].concat(
    CATS.map((c) => ({ ...c, count: counts[c.slug] || 0, to: "/category/" + c.slug }))
  );
  return (
    <div className="cats" role="group" aria-label="Category">
      {items.map((c) => <Tile key={c.slug} c={c} active={active} search={search} />)}
    </div>
  );
}
