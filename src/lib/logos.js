// Official brand domains for API logos. The logo image is fetched from the
// provider's own favicon (via Google's favicon service) and falls back to a
// letter badge if the image cannot load.
const KNOWN = {
  "google gemini": "gemini.google.com",
  "openai": "openai.com",
  "openrouter": "openrouter.ai",
  "groq": "groq.com",
  "nvidia nim": "nvidia.com",
  "mistral": "mistral.ai",
  "deepseek": "deepseek.com",
  "sambanova cloud": "sambanova.ai",
  "cerebras inference": "cerebras.ai",
  "hyperbolic": "hyperbolic.xyz",
  "hugging face inference providers": "huggingface.co",
  "cloudflare workers ai": "cloudflare.com",
  "siliconflow": "siliconflow.com",
  "ollama cloud": "ollama.com",
  "llm7.io": "llm7.io",
  "cohere": "cohere.com",
  "anthropic api": "anthropic.com",
  "perplexity api": "perplexity.ai",
  "sandbase": "sandbase.ai",
  "vercel ai gateway": "vercel.com",
  "together ai": "together.ai",
  "fireworks ai": "fireworks.ai",
  "replicate": "replicate.com",
  "stability ai": "stability.ai",
  "elevenlabs": "elevenlabs.io",
  "assemblyai": "assemblyai.com",
  "deepgram": "deepgram.com",
  "tavily": "tavily.com",
  "jina ai": "jina.ai",
  "voyage ai": "voyage.ai",
  "ocr.space": "ocr.space",
  "pinecone": "pinecone.io",
  "open-meteo": "open-meteo.com",
  "nominatim": "openstreetmap.org",
  "hacker news": "news.ycombinator.com",
  "tvmaze": "tvmaze.com",
  "jikan": "jikan.moe",
  "open food facts": "openfoodfacts.org",
  "github rest api": "github.com",
  "jsonplaceholder": "jsonplaceholder.typicode.com",
  "rest countries": "restcountries.com",
  "free dictionary": "dictionaryapi.dev",
  "open library": "openlibrary.org",
  "pokeapi": "pokeapi.co",
  "frankfurter": "frankfurter.app",
  "ipapi": "ipapi.co",
};

export function domainFor(api) {
  const key = (api.n || "").trim().toLowerCase();
  if (KNOWN[key]) return KNOWN[key];
  const link = api.g || api.o || api.ep || "";
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function logoUrl(api) {
  const domain = domainFor(api);
  return domain ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128` : "";
}
