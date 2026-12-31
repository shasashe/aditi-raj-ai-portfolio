"use client";
import { useState } from "react";

const nodes = [
  { id: "q", x: 60, y: 160, label: "Question" },
  { id: "a", x: 230, y: 70, label: "Policy passage", hit: true },
  { id: "b", x: 230, y: 250, label: "Report passage", hit: true },
  { id: "c", x: 420, y: 70, label: "Past answer" },
  { id: "d", x: 420, y: 160, label: "Related document" },
  { id: "e", x: 420, y: 250, label: "Past answer" },
];

/** Illustrative comparison of similarity retrieval and graph-expanded retrieval. */
export function GraphDemo() {
  const [graph, setGraph] = useState(true);
  const links = [["q", "a"], ["q", "b"], ...(graph ? [["a", "c"], ["a", "d"], ["b", "d"], ["b", "e"]] : [])];
  const at = (id: string) => nodes.find((n) => n.id === id)!;
  return (
    <figure className="border border-ink/15 bg-offwhite p-5 sm:p-8">
      <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="meta">RAG and GraphRAG · illustrative example</span>
        <span className="flex gap-2">
          {[false, true].map((v) => (
            <button key={String(v)} onClick={() => setGraph(v)} aria-pressed={graph === v} className={`min-h-11 rounded-full border px-4 text-sm ${graph === v ? "border-midnight bg-berry text-white" : "border-ink/20"}`}>
              {v ? "With graph relations" : "Vector retrieval only"}
            </button>
          ))}
        </span>
      </figcaption>
      <svg viewBox="0 0 500 320" className="w-full" role="img" aria-label={graph ? "A question retrieves two similar passages, then follows relationships to past answers and a related document." : "A question retrieves two similar passages only."}>
        {links.map(([a, b]) => (
          <line key={a + b} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} stroke={a === "q" ? "#970747" : "#d9709c"} strokeWidth="1.5" className="flow-line" />
        ))}
        {nodes.map((n) => {
          const on = n.id === "q" || n.hit || graph;
          return (
            <g key={n.id} opacity={on ? 1 : 0.25} style={{ transition: "opacity .5s" }}>
              <circle cx={n.x} cy={n.y} r={n.id === "q" ? 20 : 13} fill={n.id === "q" ? "#4a0323" : n.hit ? "#970747" : "#d9709c"} />
              <text x={n.x} y={n.y + 38} textAnchor="middle" fontSize="14" fill="#2a0f1b">{n.label}</text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-sm text-soft">{graph ? "Relationships bring connected evidence into the context, including how related questions were answered before." : "Only passages that resemble the question are retrieved."} Node names are generic examples, not company data.</p>
    </figure>
  );
}

const inr = (n: number) => (n < 0 ? "−₹" : "₹") + Math.abs(Math.round(n)).toLocaleString("en-IN");

/** The deterministic arithmetic from the UdyamAI tailoring example, re-implemented for this page. */
export function Calculator() {
  const [v, setV] = useState({ orders: 10, price: 1200, tailor: 800, transport: 50, fixed: 500 });
  const revenue = v.orders * v.price;
  const variable = v.orders * (v.tailor + v.transport);
  const contribution = v.price - v.tailor - v.transport;
  const profit = revenue - variable - v.fixed;
  const fields: [keyof typeof v, string][] = [["orders", "Orders per month"], ["price", "Price per order (₹)"], ["tailor", "Tailor payment per order (₹)"], ["transport", "Transport per order (₹)"], ["fixed", "Fixed expenses per month (₹)"]];
  const out = [
    ["Revenue", inr(revenue)], ["Variable costs", inr(variable)], ["Operating profit", inr(profit)],
    ["Contribution per order", inr(contribution)],
    ["Contribution margin", v.price > 0 ? `${((contribution / v.price) * 100).toFixed(2)}%` : "—"],
    ["Break-even", contribution > 0 ? `${Math.ceil(v.fixed / contribution)} orders` : "Not reachable"],
  ];
  return (
    <figure className="border border-ink/15 bg-offwhite p-5 sm:p-8">
      <figcaption className="meta mb-5">Try the financial workflow · illustrative tailoring scenario</figcaption>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          {fields.map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-4 border-b border-ink/15 pb-2 text-sm">
              {label}
              <input type="number" min={0} inputMode="numeric" value={v[key]} onChange={(e) => setV({ ...v, [key]: Math.max(0, Number(e.target.value)) })} className="h-11 w-28 border border-ink/20 bg-paper px-3 text-right font-mono" />
            </label>
          ))}
        </div>
        <dl className="grid grid-cols-1 gap-px min-[420px]:grid-cols-2 self-start bg-ink/15" aria-live="polite">
          {out.map(([k, val]) => (
            <div key={k} className="bg-offwhite p-4"><dt className="meta">{k}</dt><dd className="display mt-2 text-2xl">{val}</dd></div>
          ))}
        </dl>
      </div>
      <p className="mt-5 text-sm text-soft">A browser re-implementation of the arithmetic for illustration, not the UdyamAI application. Code calculates; in the prototype design, the language model explains.</p>
    </figure>
  );
}
