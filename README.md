# API Container

A free directory of APIs for students: browse by type, see what is free or paid, compare, and go to the official site to get a key.

**Read `PLAN.md` first.** It is the single source of truth (status, data rules, roadmap, React migration plan, progress log).

## Run it

```
npm install
npm run dev      # development at http://localhost:5173
npm run build    # production build in dist/
npm run preview:single   # one self-contained HTML file to open without a server
```

Deploy on Vercel: import the repo, framework preset Vite. `vercel.json` already handles page routes and skips the `data` branch.

## Where things are

- `data/` : all API data (edit `apis.json`, `categories.json` here)
- `src/` : the React app
- `scripts/` and `.github/workflows/` : free speed, uptime and dead-link checks (setup in `docs/OPS.md`)
- `legacy/api-container.html` : the original single-file prototype, with every feature, kept for reference while features move to React

## Settings

Copy `.env.example` to `.env` (or set the same names in Vercel): `VITE_DATA_URL` turns on live uptime, speed, graphs and dead-link hiding; `VITE_CONTACT_EMAIL` shows a "Report a problem" link.
