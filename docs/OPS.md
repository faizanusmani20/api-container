# API Container: benchmark and link-check setup

> **Note for the React version:** in this project edit `data/apis.json` directly (skip the extract step). To connect the site, set the environment variable `VITE_DATA_URL` to `https://raw.githubusercontent.com/YOUR_USER/YOUR_REPO/data` (Vercel > Project Settings > Environment Variables, then redeploy). Optionally set `VITE_CONTACT_EMAIL` for the "Report a problem" link. Setup step 7 below refers to the old prototype, use this instead.

This adds real speed, uptime and dead-link checking to your site, using only free tools.

```
GitHub Actions (free, scheduled)
   runs scripts  ->  writes results to a branch called "data"
                              |
Your site on Vercel  <--  reads summary.json and link-status.json from that branch
```

Results live on a separate `data` branch so the frequent updates never trigger new Vercel deployments.

## What is in this folder

| File | Purpose |
|---|---|
| `api-container.html` | The website (now reads live data when `DATA_URL` is set) |
| `scripts/extract-data.mjs` | Copies the API list from the website into `data/apis.json` |
| `scripts/benchmark.mjs` | `endpoints` mode tests APIs that need no key. `ai` mode tests AI providers with your free keys |
| `scripts/check-links.mjs` | Checks every Get API and Docs link, and marks an API dead after 3 failed weekly checks |
| `data/apis.json` | Generated API list (already created for you) |
| `data/ai-providers.json` | AI providers to test: base URL, model name and the secret name |
| `.github/workflows/*.yml` | The three scheduled jobs |
| `vercel.json` | Stops Vercel from deploying the `data` branch |

## Setup (about 20 minutes)

1. **Create a GitHub repo** and upload everything in this folder (keep the `.github` folder).
2. **Create the `data` branch** once. In a terminal inside the repo:
   ```
   git checkout --orphan data
   git rm -rf .
   git commit --allow-empty -m "start data branch"
   git push origin data
   git checkout main
   ```
3. **Allow the jobs to write:** on GitHub open Settings > Actions > General > Workflow permissions and choose "Read and write permissions".
4. **Add your free AI keys** as secrets (Settings > Secrets and variables > Actions). Names used: `GROQ_API_KEY`, `CEREBRAS_API_KEY`, `SAMBANOVA_API_KEY`, `OPENROUTER_API_KEY`, `MISTRAL_API_KEY`, `NVIDIA_API_KEY`, `GEMINI_API_KEY`, `SANDBASE_API_KEY`, `DEEPSEEK_API_KEY`. Add only the ones you have.
5. **Fill in the model names** in `data/ai-providers.json` (every `FILL_IN...` value). Copy a current model name from each provider's docs; pick a free one where the provider has free models. Providers with no key or no model are skipped.
6. **Run the jobs once by hand:** Actions tab > pick each workflow > Run workflow.
7. **Connect the website:** open `api-container.html`, find `const DATA_URL=""` and set it to
   `https://raw.githubusercontent.com/YOUR_USER/YOUR_REPO/data` then deploy to Vercel.
   Cards then show "99% up, 140 ms" badges, the compare table shows measured values, and dead APIs are hidden.

## How it behaves

- **Endpoints job:** every 30 minutes, one request per API that has a test endpoint (22 to start). A 429 "too many requests" answer is recorded as rate-limited and does not count against uptime.
- **AI job:** every 3 hours, one tiny request per provider (max 20 tokens), so free limits are barely touched. It records time to first token, total time and a rough tokens-per-second figure.
- **Link job:** every Monday, checks about 2,600 APIs. Links that answer 401, 403 or 429 count as alive, because those mean the site exists but restricts bots.
- Results keep a rolling 30 days. Keys are read from secrets and are never printed.
- Numbers are measured from GitHub's servers on free tiers, so say that on your About page.

## Adding more test endpoints

1. In `api-container.html`, add the API to the `EP` list (name must match exactly).
2. Run `node scripts/extract-data.mjs` and commit `data/apis.json`.
The benchmark picks it up on its next run.

## Good to know

- GitHub may pause scheduled jobs in repos with no recent activity. If the graphs stop updating, open the Actions tab and re-enable them.
- GitHub's scheduled runs can start a few minutes late.
- Be gentle with strict providers: the endpoint list skips APIs that need a private key you have not set up.
- Raw GitHub files are cached for a few minutes, so new results can take a short while to appear on the site.

## Model intelligence job (added later)

`.github/workflows/intelligence.yml` runs every Monday and downloads Epoch AI's public benchmark data (https://epoch.ai/data/benchmark_data.zip, CC BY 4.0), then writes `intelligence.json` to the `data` branch. The site's Intelligence page, the "Model intelligence" box on AI API pages and the compare row read it through `VITE_DATA_URL`.

- Run it once by hand: Actions tab > "Update model intelligence data" > Run workflow.
- It keeps only Epoch's own measurements (the Epoch Capabilities Index and benchmarks Epoch runs itself). Data Epoch collected from other projects keeps its own licence, so it is left out.
- If the job fails with "Could not recognise the CSV columns", open the job log, copy the lines that start with `file:` and add the column names to `scripts/fetch-intelligence.mjs`. You can test locally with `EPOCH_ZIP=/path/benchmark_data.zip node scripts/fetch-intelligence.mjs`.
- Keep the credit to Epoch AI visible (it is on the page, the About page and the footer).
