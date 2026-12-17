import { useFavorites } from "../lib/favorites.jsx";

export default function HeartButton({ api }) {
  const { has, toggle } = useFavorites();
  const on = has(api.id);
  return (
    <button className="fav" aria-pressed={on} aria-label={(on ? "Remove from saved: " : "Save ") + api.n} onClick={() => toggle(api.id)}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20.5s-8-4.9-8-10.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 5.7-8 10.6-8 10.6z" />
      </svg>
    </button>
  );
}
