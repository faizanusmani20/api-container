import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DATA_URL } from "../lib/config.js";

// Reads results/<id>.json from the data branch (written by the benchmark job) and draws the last 30 days.
export default function LatencyChart({ id }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let off = false;
    fetch(DATA_URL + "/results/" + id + ".json").then((r) => (r.ok ? r.json() : [])).catch(() => []).then((d) => { if (!off) setRows(d); });
    return () => { off = true; };
  }, [id]);

  if (rows === null) return <p className="note">Loading measurements...</p>;
  if (!rows.length) return <p className="note">No measurements yet for this API. It is not in the benchmark list, or the job has not run yet.</p>;

  const counted = rows.filter((r) => !r.limited), oks = counted.filter((r) => r.ok);
  const uptime = counted.length ? (100 * oks.length / counted.length).toFixed(1) : "n/a";
  const med = oks.length ? [...oks].sort((a, b) => a.ms - b.ms)[Math.floor(oks.length / 2)].ms : null;
  const data = rows.map((r) => ({ t: new Date(r.t).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }), ms: r.ok ? r.ms : null, ttft: r.ttft || null }));
  const hasTtft = data.some((d) => d.ttft);
  return (
    <>
      <div className="stats" style={{ marginTop: 0 }}>
        <div><b>{uptime}%</b>uptime, last 30 days</div>
        <div><b>{med ?? "n/a"}{med ? " ms" : ""}</b>median response</div>
        <div><b>{rows.length}</b>checks</div>
      </div>
      <div style={{ height: 260, marginTop: 14 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fill: "var(--mute)", fontSize: 12 }} minTickGap={40} />
            <YAxis tick={{ fill: "var(--mute)", fontSize: 12 }} unit=" ms" width={64} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10 }} />
            <Line type="monotone" dataKey="ms" name="Total time" stroke="var(--acc)" dot={false} strokeWidth={2} connectNulls />
            {hasTtft ? <Line type="monotone" dataKey="ttft" name="Time to first token" stroke="var(--free)" dot={false} strokeWidth={2} connectNulls /> : null}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="note">Measured from GitHub’s servers on free tiers, so your own speed will differ.</p>
    </>
  );
}
