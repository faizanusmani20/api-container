// Reads the APIS list out of api-container.html and writes data/apis.json
// Only needed if you edit the data inside the old prototype. In the React project, edit data/apis.json directly.
// Usage: node scripts/extract-data.mjs [path/to/api-container.html]  (default: legacy/api-container.html)
// Warning: this overwrites data/apis.json.
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(process.argv[2] || "legacy/api-container.html", "utf8");
const js = html.match(/<script>([\s\S]*)<\/script>/)[1]
  .replace(/stats\(\);draw\(\);loadHash\(\);(loadLive\(\);)?/, "");

const P = () => new Proxy(function () {}, {
  get: (t, k) => (k === "querySelectorAll" ? () => [] : P()),
  set: () => true,
  apply: () => P(),
});
const ctx = {
  document: { getElementById: () => P(), createElement: () => P(), addEventListener() {}, activeElement: { tagName: "" } },
  location: { href: "", hash: "" },
  console, performance,
};
vm.createContext(ctx);
vm.runInContext(js + "\n;globalThis.__APIS = APIS;", ctx);

fs.mkdirSync("data", { recursive: true });
fs.writeFileSync("data/apis.json", JSON.stringify(ctx.__APIS));
console.log("Wrote data/apis.json with", ctx.__APIS.length, "APIs,", ctx.__APIS.filter(a => a.ep).length, "with a test endpoint");
