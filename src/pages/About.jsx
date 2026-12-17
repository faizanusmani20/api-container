import { usePageTitle } from "../hooks/usePageTitle.js";

export default function About() {
  usePageTitle("About");
  return (
    <section className="prose">
      <div className="pagehead">
        <div className="eyebrow"><span className="dot" />Method, sources, disclaimer</div>
        <h1>About API <em>Container</em></h1>
      </div>
      <p>API Container helps students find the right API for a project. We list free and paid APIs, show what each one costs, and send you to the official site to get your key. We do not sell APIs, and we use no affiliate links.</p>
      <h2>Where the data comes from</h2>
      <p>A small set of entries is checked by hand against the official pricing and docs pages. These come first and carry no warning. Many more come from the open-source public-apis project (MIT licence) and are marked “not yet verified”. Descriptions are written in our own words.</p>
      <h2>How we measure speed and uptime</h2>
      <p>A scheduled job sends one small request to APIs that have a test endpoint, and to AI providers using free keys. It records whether the call worked and how long it took, and keeps 30 days. Measurements come from GitHub’s servers on free tiers, from one location, so treat them as a guide. Rate-limited answers are not counted as downtime.</p>
      <h2>Model intelligence</h2>
      <p>The intelligence rankings use public benchmark data from Epoch AI (Capabilities &amp; benchmarking), shared under the Creative Commons Attribution 4.0 licence. We keep only Epoch’s own measurements: the Epoch Capabilities Index and the benchmarks Epoch runs itself. Benchmarks test specific skills, so use them as a guide, not a guarantee. We match models to providers by model family, so check the provider’s own model list for exact versions.</p>
      <h2>Dead links</h2>
      <p>Every week we check each API’s website. After three failed checks in a row, the API is hidden until it comes back.</p>
      <h2>Prices change</h2>
      <p>Free plans and model lists change often, especially for AI. Always check the official pricing page before you build on an API.</p>
    </section>
  );
}
