import { createContext, useContext, useEffect, useMemo, useState } from "react";
import bundled from "../../data/intelligence.json";
import { DATA_URL } from "./config.js";
import { useApis } from "./live.jsx";

// Model families we can match between benchmark rows and the models an API offers.
// Order matters: "gpt-oss" must come before "gpt".
const FAMILIES = ["deepseek", "llama", "qwen", "gemma", "gemini", "gpt-oss", "mistral", "claude", "glm", "kimi", "grok", "gpt"];
const clean = (s) => (s || "").toLowerCase();
export const familyOf = (name) => FAMILIES.find((f) => clean(name).includes(f));
const has = (text, f) => (f === "gpt" ? clean(text).replace(/gpt-oss/g, "").includes("gpt") : clean(text).includes(f));

// Families a provider offers at all, and the ones it offers for free.
export const providerFamilies = (a) => FAMILIES.filter((f) => has((a.m || "") + " " + (a.fm || "") + " " + (a.pm || ""), f));
export const freeFamilies = (a) => (a.fm && !/^no /i.test(a.fm) ? FAMILIES.filter((f) => has(a.fm, f)) : []);

const Ctx = createContext(null);

export function IntelligenceProvider({ children }) {
  const { apis } = useApis();
  const [data, setData] = useState(bundled);
  useEffect(() => {
    if (!DATA_URL) return;
    let off = false;
    fetch(DATA_URL + "/intelligence.json").then((r) => (r.ok ? r.json() : null)).then((d) => { if (!off && d && d.models) setData(d); }).catch(() => {});
    return () => { off = true; };
  }, []);

  const value = useMemo(() => {
    const ai = apis.filter((a) => a.c === "ai");
    const models = data.models || [];
    const providersFor = (m, free) => {
      const f = familyOf(m.name);
      return f ? ai.filter((a) => (free ? freeFamilies(a) : providerFamilies(a)).includes(f)) : [];
    };
    const matched = (a, n = 5) => {
      const fams = providerFamilies(a);
      return models.filter((m) => m.eci != null && fams.includes(familyOf(m.name))).sort((x, y) => y.eci - x.eci).slice(0, n);
    };
    return {
      data, models, ready: models.length > 0,
      freeOn: (m) => providersFor(m, true),
      paidOn: (m) => providersFor(m, false).filter((a) => !freeFamilies(a).includes(familyOf(m.name))),
      matched,
      best: (a) => matched(a, 1)[0] || null,
    };
  }, [data, apis]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useIntelligence = () => useContext(Ctx);
