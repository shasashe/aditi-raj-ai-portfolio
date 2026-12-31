"use client";
import { useState } from "react";

const pillars = [
  { key: "E", name: "Environmental", topic: "Environmental impact", text: "Questions about a company's effect on the natural world, answered from its own documents and earlier responses." },
  { key: "S", name: "Social", topic: "Social responsibility disclosures", text: "Questions about responsibility towards people, where wording has to stay consistent from one questionnaire to the next." },
  { key: "G", name: "Governance", topic: "Governance compliance", text: "Questions about policy and compliance, where an answer is only as good as the evidence behind it." },
];

/** The three ESG domains the internship system covered. */
export default function Pillars() {
  const [on, setOn] = useState(0);
  return (
    <ul className="pillars">
      {pillars.map((p, i) => (
        <li key={p.key} data-on={on === i}>
          <button onClick={() => setOn(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)} aria-pressed={on === i}>
            <span className="letter display" aria-hidden>{p.key}</span>
            <span className="block">
              <span className="display block text-2xl">{p.name}</span>
              <span className="mt-1 block font-mono text-[.7rem] uppercase tracking-widest">{p.topic}</span>
              <span className="detail">{p.text}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
