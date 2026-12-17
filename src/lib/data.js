// Static data. Live numbers (uptime, speed, dead links) are merged in by lib/live.jsx.
import raw from "../../data/apis.json";
import categories from "../../data/categories.json";
import tasks from "./tasks.json";

export const CATS = categories;
export const TASKS = tasks;

// [label, badge colour class]
export const PRICE = {
  free: ["Free", "free"],
  freemium: ["Free tier + paid", "mid"],
  trial: ["Free trial", "mid"],
  paid: ["Paid", "paid"],
  open: ["Open source", "free"],
};
export const RANK = { free: 0, open: 0, freemium: 1, trial: 2, paid: 3 };

export const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const used = new Set();
export const BASE_APIS = raw.map((a, i) => {
  let id = slug(a.n) || "api-" + i;
  if (used.has(id)) id += "-" + i;
  used.add(id);
  return { ...a, id };
});

export const catName = (c) => (CATS.find((x) => x.slug === c) || { name: c }).name;
