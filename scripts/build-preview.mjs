// Builds one self-contained HTML file you can open without a server (uses hash routes).
// Usage: node scripts/build-preview.mjs [output-path]
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

execSync("npx vite build --outDir dist-preview", { stdio: "inherit", env: { ...process.env, VITE_HASH_ROUTER: "1" } });
let html = fs.readFileSync("dist-preview/index.html", "utf8");
const dir = "dist-preview";
let js = "";
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_, src) => { js = fs.readFileSync(path.join(dir, src), "utf8"); return ""; });
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, href) => `<style>${fs.readFileSync(path.join(dir, href), "utf8")}</style>`);
html = html.replace("</body>", () => `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>\n</body>`);
const out = process.argv[2] || "api-container-preview.html";
fs.writeFileSync(out, html);
console.log("Wrote", out, Math.round(html.length / 1024) + " KB");
