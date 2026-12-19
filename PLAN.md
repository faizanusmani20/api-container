# API Container: Project Plan (v3)

**One line:** A free website where students browse every kind of API (AI, weather, movies, finance and more), see which are free or paid, compare them, test them, and go straight to the official site to get their key.

**Constraints:** solo developer, zero budget, hosted on Vercel, React planned. Not selling any API: awareness only, no affiliate links.

**Decisions:** (1) The site shows no prices or price charts, only whether an API is free, a free tier, a trial or paid. Prices change too often to keep correct. (2) For paid and free AI APIs alike, the site shows model **intelligence** from public benchmark data. Source: Epoch AI (CC BY 4.0, credit shown). The Artificial Analysis free API was not used because its free tier is for internal use and does not allow redistribution on a public site.

**Status (December 2026):** this folder is the one project. The React app now has every feature of the prototype plus a details page with graphs, a finder, saved APIs and an About page. Next: run the benchmark jobs for real, connect live data, verify the top APIs by hand, then split the data per category.

---

## 1. What is built so far

### React app (current, `src/`)
- [x] Home: hero with search, "What are you building?" picker with quick picks, category tiles, "Free AI APIs to start with", "No key needed, start in a minute", link to the finder
- [x] Browse (`/apis`, `/category/:slug`): 12 category tiles with SVG icons, pricing chips, filters (no key, no card, hosts other models, works in browser), sort, "Show more"; filters live in the URL so views can be shared
- [x] 2,617 APIs: 93 hand-checked, about 2,500 seeded from public-apis (labelled "not yet verified"); hand-checked always first
- [x] AI APIs show which models are **free** and which are **paid**; third-party hosts (SambaNova, SandBase, OpenRouter, Cerebras and others) are tagged
- [x] API details (`/api/:id`): quick facts, free and paid models, sample code (curl, JavaScript, Python), live "Run request" test, speed and uptime graph, similar APIs, optional "Report a problem" link
- [x] Compare up to 3 (`/compare?ids=`) with a real shareable URL
- [x] Saved APIs (`/saved`) kept in the browser, heart button, count in the menu
- [x] Finder (`/finder`): three questions, best matches with the reasons shown
- [x] About page: sources, method, disclaimer
- [x] Intelligence (`/intelligence`): ranking of AI models by the Epoch Capabilities Index or by Epoch-run benchmarks, search, "only models I can use free", and which APIs offer each model family (free or paid); a "Model intelligence" box on AI API pages; a "Smartest model family" row in compare; Epoch AI credited on the page, About and footer
- [x] Live data hook: when `VITE_DATA_URL` is set, cards and compare show measured uptime and speed, graphs appear, and dead APIs are hidden
- [x] Light and dark theme, keyboard-friendly controls, page titles, scroll to top

### Operations (free, GitHub Actions; see `docs/OPS.md`)
- [x] `benchmark.mjs endpoints`: speed and uptime every 30 minutes for APIs with a test endpoint
- [x] `benchmark.mjs ai`: time to first token, total time and tokens per second every 3 hours for AI providers you add free keys for
- [x] `check-links.mjs`: weekly check of every Get API and docs link; hides an API after 3 failed checks in a row
- [x] Results go to a separate `data` branch so Vercel does not redeploy on every run
- [x] `fetch-intelligence.mjs`: weekly download of Epoch AI's benchmark data into `intelligence.json` (keeps only Epoch's own index and benchmarks)
- [x] `fetch-intelligence.mjs` fixed against the real Epoch zip (uses `benchmark_metadata.csv` for file/name/score-column mapping, cross-platform unzip) and run locally on 17 Dec 2026: 400 models, 272 ECI rows, 1,266 rows across 5 benchmarks; `data/intelligence.json` is bundled with the site
- [ ] **Not run for real yet:** the three benchmark/link workflows were written and tested locally but need your first manual run on GitHub

### Checked how
Build passes; every route renders on the server; clicks were simulated in a fake browser (compare tray and 3-item limit, compare page, save and count, saved page, finder, Try it, code tabs); live-data mode was simulated with sample files (badge, chart stats, hidden dead API, warning on its page). Not yet checked in a real browser on a phone.

---

## 2. Architecture

```
GitHub Actions (free, scheduled)
   benchmark / ai-benchmark / link-check
        |  writes
        v
GitHub branch "data":  summary.json, link-status.json, results/*.json
        |  read by the browser
        v
Website on Vercel  (API list in apis.json + live numbers from the data branch)
```

| Need | Free choice |
|---|---|
| Frontend now | One HTML file |
| Frontend later | React + Vite, React Router |
| Charts | Recharts |
| Search | Fuse.js (client side) |
| Hosting | Vercel Hobby (`vercel.json` skips the `data` branch) |
| Scheduled jobs | GitHub Actions |
| Data storage (start) | JSON files |
| Data storage (later) | Supabase free tier, for reviews and submissions |

Secrets (AI keys) live only in GitHub Secrets. Never in the website code.

---

## 3. Data Model (fields used today)

| Field | Meaning |
|---|---|
| `n`, `c`, `d` | name, category slug, short description |
| `p` | pricing type: `free`, `freemium`, `trial`, `paid`, `open` |
| `k`, `cc` | key needed (0/1), credit card needed (0/1) |
| `f` | free-plan note in plain words |
| `g`, `o` | Get API link, docs link |
| `m`, `h` | model families, and whether it hosts other companies' models |
| `fm`, `pm` | free models and paid models (AI APIs) |
| `ep` | test endpoint for sample code and the live test |
| `u` | 1 = seeded from public-apis, not yet verified |
| `br` | 1 = allows calls from a browser (CORS) |
| `up`, `lat`, `dead` | filled at runtime from the benchmark and link-check results |

Planned additions: `lastVerified` (date), `commercialUseFree`, `paidFrom` (starting price), `sub` (subcategory).

---

## 4. Data Quality Policy (the most important part)

1. **Hand-checked first.** Hand-checked entries always sort above seeded ones.
2. **Verify before promoting.** To move an entry from "not yet verified" to hand-checked, confirm: the Get API link works, the pricing type, the free limit, whether a card is needed, and whether the free plan allows commercial use. Then remove `u:1` and set `lastVerified`.
3. **Automatic cleanup.** The weekly link check hides dead APIs. Review the dead list monthly.
4. **Honest labels.** Free limits and model lists change fast. Keep notes general, link the pricing page, and show the "last checked" date.
5. **Priority order for verifying:** AI first (fastest changing, most wanted), then categories with few verified entries (news, weather, movies), then the rest by popularity.
6. **Fairness.** Same card layout for free and paid. No affiliate links. Publish the method on the About page and say that measurements come from GitHub's servers on free tiers.

---

## 5. Roadmap

| Phase | What | Status |
|---|---|---|
| 0 | Plan, prototype, categories, directory, filters | Done |
| 1 | Compare, details, sample code, saved, share link | Done |
| 2 | Benchmark and link-check jobs | Written, **needs first real run** |
| 3 | Connect live data (`VITE_DATA_URL`) and check the graphs | Next |
| 4 | Verify the top 150 APIs by hand (AI first) | Next |
| 5 | Move to React | Done (all prototype features moved) |
| 6 | Graphs on details pages | Done (shows once live data is connected) |
| 7 | "Which API for my task?" finder | Done |
| 8 | Report a broken link (done, needs contact email), submit an API, reviews (needs Supabase) | Partly done |
| 9 | "What changed" page: new, changed and removed free plans | Planned |
| 7b | Model intelligence page and data job (Epoch AI) | Built, **needs first real run** |
| 10 | Load data per category (smaller first page), SEO pages, public JSON API, alerts | Planned |

**Launch when phases 3 and 4 are done.** The site is already usable; launch with a smaller verified set rather than waiting for everything.

---

## 6. React Migration Plan

**Data first.** Move the data out of the page into JSON: `apis.json`, `categories.json`, `ai-providers.json`. Load per category so the first page stays fast (the single file is about 370 KB today).

**Routes**

| Route | Page |
|---|---|
| `/` | Hero, picker, category tiles |
| `/category/:slug` | One category with filters |
| `/apis` | Everything with filters |
| `/api/:id` | Details, sample code, live test, graphs |
| `/compare?ids=a,b,c` | Compare (real URL instead of the `#compare=` link) |
| `/finder` | Task-based finder |
| `/saved` | Saved APIs |
| `/about` | Method, sources, disclaimer |

**Component map (from the prototype)**

| Prototype | React component |
|---|---|
| `card()` | `ApiCard` |
| filter row | `FilterBar` |
| `tile()` | `CategoryTile` |
| `renderPick()` | `QuickPicks` |
| `compare()` | `CompareModal` or page |
| `detail()` and `tryIt()` | `ApiDetail`, `CodeTabs`, `TryIt` |
| `S` state object | `useState` plus URL query params |
| `FAV` | `useFavorites` hook with localStorage |
| `loadLive()` | `useLiveData` hook |

Keep the visual design and the data field names, so the move is mostly copying logic into components. Replace the icon paths with Lucide icons if you prefer.

---

## 7. Folder Structure (target repo)

```
api-container/
  .github/workflows/    benchmark.yml, ai-benchmark.yml, link-check.yml
  scripts/              extract-data.mjs, benchmark.mjs, check-links.mjs
  data/                 apis.json, categories.json, ai-providers.json   (single source of data)
  src/
    components/         ApiCard, CategoryTiles, FilterBar, QuickPicks, ModelRows, Icon
    pages/              Home, Browse
    hooks/              useFilters (filters stored in the URL)
    lib/                data.js, filter.js, icons.js, tasks.json
    styles.css          design from the prototype
  legacy/               api-container.html (original prototype, reference only)
  docs/OPS.md           setup guide for the benchmark jobs
  vercel.json           SPA rewrite + skip the data branch
  PLAN.md               this file
```

Branch `data` (separate): `summary.json`, `link-status.json`, `results/*.json`.

---

## 8. Risks and Fixes

| Risk | Fix |
|---|---|
| Free plans and model lists change | `lastVerified`, general wording, link to pricing, monthly review |
| Seeded entries are dead or wrong | "Not yet verified" label, weekly link check, verify the popular ones first |
| Provider rate limits | Low check frequency, one request per check, 429 not counted as downtime |
| Scheduled jobs pause on quiet repos | Re-enable in the Actions tab; make small commits now and then |
| Results look unfair | Publish the method, say "free tier, measured from GitHub servers" |
| Page too heavy | Split data into JSON in React, load by category |
| Looks like promoting paid APIs | No affiliate links, same layout for free and paid, "we don't sell APIs" note |
| Keys leak | GitHub Secrets only, never in logs or website code |
| Intelligence data format changes or is misread | Job fails loudly with the column names; the page shows an empty state instead of wrong numbers; only Epoch's own index and benchmarks are kept |
| Model-to-provider matching is by family, not version | Say so on the page; link each provider's own model list |
| Terms of service | Write your own descriptions, link to official pages, never resell |

---

## 9. Launch and Growth (zero budget)

- Share in college groups (WhatsApp, Telegram), Reddit (r/learnprogramming, r/webdev), dev.to and LinkedIn.
- Post things like "Free AI APIs for student projects, measured" using your own numbers.
- Add the live link to your resume with a screenshot of the compare page and the graphs.

---

## 10. Next Steps (this week)

1. Create the GitHub repo, add the `api-container-ops` files, create the `data` branch (README step 2).
2. Run the three workflows once by hand and confirm results appear on the `data` branch.
3. Set `DATA_URL` in the page, deploy to Vercel, and check the badges and compare table show real numbers.
4. Add your free AI keys and fill in the model names in `ai-providers.json`.
5. Start verifying the top AI APIs by hand and remove their "not yet verified" flag.

---

## 11. Open Questions

- Which categories matter most for your first launch audience?
- Reviews and login: needed at launch, or after?
- Which AI providers do you already have free keys for?
- Do you want an email or Telegram alert when a popular free API changes or goes down?

---

## 12. Progress Log

### Done
- Removed AI-template look (17 Dec 2026): deleted background orbs/grid/noise layers, scrolling ticker marquee, scroll progress bar, pulsing eyebrow dot, animated gradient headline text, gradient card borders and cursor-following card spotlight, 3D card tilt, gradient section bars/footer line, and "Surprise me" link; cards and buttons now use clean solid surfaces, solid blue primary buttons, and simple hover states. Hero/section copy tightened.
- Modern light theme polish (17 Dec 2026): airy blue/indigo/sky gradient canvas, soft visible blue orbs, dotted grid backdrop, crisp white surfaces with layered soft shadows, white pill chips/buttons, modern blue→indigo gradient primary buttons, hover lift with blue-tinted shadows, and refreshed favicon gradient.
- Professional cobalt theme (17 Dec 2026): replaced the teal/green palette with a corporate cobalt-blue + slate palette. Light default is a clean cool-gray/white canvas with royal-blue accents and subtle blue orbs (much lower opacity, no neon glow); dark mode is a deep navy/slate. Buttons, chips, cards, tiles, badges, stats, rank markers, chart, header/footer and favicon all use the single blue family; amber kept only for paid badges. Glass/blur/glow effects toned down for a more professional look.
- Theme switched to light-first (17 Dec 2026): default is now the airy mint-white theme with brighter orbs/grid and soft shadows; dark mode kept behind the header toggle (new `theme-v2` storage key so the old saved dark preference doesn't stick).
- Unified theme (17 Dec 2026): replaced the multi-colour rainbow palette with one cohesive emerald/teal theme across background orbs, gradients, buttons, chips, stats, cards, category tiles, rank badges and favicon; per-category hue colours removed so every card/tile uses the same accent family (amber kept only for paid/warning badges).
- Colour + motion pass (17 Dec 2026): richer cyan→blue→violet→magenta→rose gradient palette, fourth amber orb, animated gradient headlines, coloured stat tiles with accent bars, gradient section bars, colourful ticker marquee under the hero (GSAP infinite loop), page-transition fade/slide on route change (GSAP), 3D hover tilt/lift on API cards via GSAP `quickTo` driven by React pointer events, chart/CTA/footer gradient accents. Added zero-dependency Node server `server.mjs` (`npm start` after build, SPA fallback, PORT env).
- Site favicon: `public/favicon.svg`, a cyan→indigo→violet rounded square with the white code-brackets/slash mark matching the header logo; linked in `index.html` as icon and apple-touch-icon.
- Official API logos (Google favicon service by the provider's own domain, with a curated domain map for Gemini/OpenAI/OpenRouter/Groq/etc. and letter fallback) on cards, quick picks, detail pages and compare. Replaced horizontal intelligence bars with an upward gradient area chart (Recharts, lazy-loaded) on the Intelligence page and AI API detail pages.
- Glass + neon tech pass (17 Dec 2026): cyan/violet/pink palette, noise + animated orb/grid backdrop, glass panels with top highlights, redesigned API cards as endpoint panels (category icon pill in category hue, GET/LINK endpoint strip, hover cursor spotlight, gradient border, hand-checked status), vertical glyph category tiles with hover arrows, bento stat tiles. Logged in PLAN.md.
- Full UI/UX redesign (17 Dec 2026): dark-first theme with light toggle (saved in localStorage), ambient gradient orbs + grid backdrop, floating glass header with logo mark and pill nav, scroll progress bar, gradient headline accents, glassmorphic panels/cards/filters, pill badges, floating compare tray, redesigned detail/Intelligence/Compare/Finder/About/Saved pages and a multi-column footer. New JetBrains Mono accent type.
- Motion and discovery (GSAP + ScrollTrigger): hero entrance and count-up stats, scroll-reveal cards/tiles/sections, animated Intelligence ranking bars and QuickPicks task switch, instant hero search suggestions, "Surprise me" random hand-checked API, and a "Hidden gems" section for no-key/no-card APIs. All animation respects `prefers-reduced-motion`.
- Migration steps 1 to 6: Vite + React + React Router; data in `data/apis.json` and `data/categories.json` (shared by the site and the benchmark scripts); design and icons from the prototype.
- Pages: Home, Browse, API details, Compare, Saved, Finder, About. State lives in small context providers (`lib/live.jsx`, `lib/favorites.jsx`, `lib/compare.jsx`) and in the URL (`hooks/useFilters.js`).
- Live data: `lib/live.jsx` reads `summary.json` and `link-status.json` from the data branch; `components/LatencyChart.jsx` (lazy loaded, Recharts) reads `results/<id>.json`.
- `scripts/build-preview.mjs` makes one self-contained HTML file with hash routes (`npm run preview:single`) so the site can be opened without a server.
- `legacy/api-container.html` is kept only for reference.

### To do next (in order)
0. ~~Run the "Update model intelligence data" workflow and fix column names~~ Done locally on 17 Dec 2026. Re-run the workflow once after pushing to GitHub so the `data` branch gets `intelligence.json`.
1. Create the GitHub repo and the `data` branch, run the three workflows once, set `VITE_DATA_URL` in Vercel, check badges and graphs show real numbers.
2. Add your free AI keys and fill in the model names in `data/ai-providers.json`.
3. Verify the top AI APIs by hand (section 4), then the thinnest categories (news, weather, movies).
4. Split the data per category so the first page loads less (bundle is about 1 MB, 300 KB compressed, mostly data).
5. Add a "What changed" page and a way to submit an API (needs a small free database such as Supabase).

### Known limits
- `scripts/extract-data.mjs` reads the legacy page and only matters if you edit data inside the prototype. In the React project, edit `data/apis.json` directly.
- Saved APIs and compare choices are per browser and not synced.
- Seeded entries are unverified, and some may be dead until the weekly link check hides them.
