import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { reducedMotion } from "../lib/motion.js";

const shortName = (n) => (n.length > 16 ? n.slice(0, 15).trimEnd() + "…" : n);

// Upward area chart of model power (Epoch Capabilities Index or a benchmark score).
export default function IntelligenceChart({ items, metric = "eci", compact = false }) {
  const data = items.filter((d) => d.score != null).map((d) => ({ ...d, short: shortName(d.name) }));
  if (data.length < 2) return null;
  const label = metric === "eci" ? "Epoch Capabilities Index" : metric;
  const h = compact ? 180 : 310;
  const still = reducedMotion();
  return (
    <div className={"intel-chart" + (compact ? " compact" : "")} style={{ height: h }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 14, left: compact ? -18 : -6, bottom: compact ? 0 : 46 }}>
          <defs>
            <linearGradient id={"intelFill" + (compact ? "C" : "F")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--acc)" stopOpacity={0.5} />
              <stop offset="55%" stopColor="var(--acc2)" stopOpacity={0.16} />
              <stop offset="100%" stopColor="var(--acc2)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id={"intelStroke" + (compact ? "C" : "F")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--acc)" />
              <stop offset="100%" stopColor="var(--acc2)" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="short"
            tick={compact ? false : { fill: "var(--mute)", fontSize: 11 }}
            axisLine={compact ? false : { stroke: "var(--line)" }}
            tickLine={false}
            interval={0}
            angle={compact ? 0 : -30}
            textAnchor={compact ? "middle" : "end"}
            height={compact ? 4 : 54}
          />
          <YAxis
            tick={{ fill: "var(--mute)", fontSize: compact ? 10 : 11 }}
            axisLine={false}
            tickLine={false}
            width={compact ? 40 : 46}
            domain={["auto", "auto"]}
          />
          <Tooltip
            cursor={{ stroke: "var(--acc)", strokeDasharray: "4 4", strokeOpacity: 0.5 }}
            contentStyle={{ background: "var(--card-solid)", border: "1px solid var(--line2)", borderRadius: 12, color: "var(--ink)", boxShadow: "0 18px 40px -20px rgba(0,0,0,.7)" }}
            labelStyle={{ color: "var(--ink)", fontWeight: 600 }}
            itemStyle={{ color: "var(--acc)" }}
            formatter={(v) => [v + (metric === "eci" ? "" : "%"), label]}
            labelFormatter={(_, payload) => {
              const p = payload && payload[0] && payload[0].payload;
              return p ? p.name + (p.org ? " · " + p.org : "") : "";
            }}
          />
          <Area
            type="monotone"
            dataKey="score"
            name={label}
            stroke={"url(#intelStroke" + (compact ? "C" : "F") + ")"}
            strokeWidth={compact ? 2 : 2.6}
            fill={"url(#intelFill" + (compact ? "C" : "F") + ")"}
            dot={compact ? false : { r: 3, fill: "var(--acc)", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "var(--acc)", stroke: "var(--card-solid)", strokeWidth: 2 }}
            isAnimationActive={!still}
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
