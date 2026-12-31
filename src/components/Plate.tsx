/** Original abstract artwork for each project. Schematic, not a screenshot. */
export default function Plate({ slug, light = false }: { slug: string; light?: boolean }) {
  const r = (n: number) => Array.from({ length: n }, (_, i) => i);
  const f = (n: number) => n.toFixed(2);
  const lime = "var(--a)", ivory = "var(--a)", sage = "var(--b)";
  const art: Record<string, React.ReactNode> = {
    "esg-automation": (
      <g>
        {[132, 100, 68].map((radius, k) => <circle key={radius} cx="300" cy="150" r={radius} fill="none" stroke={sage} opacity={0.35 + k * 0.15} strokeDasharray="3 7" className="flow-line" />)}
        {r(18).map((i) => { const radius = [132, 100, 68][i % 3], a = i * 1.047 + (i % 3) * 0.5, x = f(300 + Math.cos(a) * radius), y = f(150 + Math.sin(a) * radius); return <g key={i}><path d={`M300 150L${x} ${y}`} stroke={sage} opacity=".25" /><circle cx={x} cy={y} r={i % 4 ? 5 : 9} fill={i % 4 ? ivory : lime} className="pulse" style={{ animationDelay: `${i * -0.23}s` }} /></g>; })}
        <circle cx="300" cy="150" r="28" fill={lime} />
      </g>
    ),
    "fake-review-detection": (
      <g>
        {r(96).map((i) => { const odd = (i * 37) % 11 === 0; return <rect key={i} x={70 + (i % 16) * 29} y={62 + Math.floor(i / 16) * 31} width="20" height={odd ? 20 : 5} fill={odd ? lime : sage} opacity={odd ? 1 : 0.55} className={odd ? "pulse" : "scan"} style={{ animationDelay: `${(i % 16) * 0.14}s` }} />; })}
      </g>
    ),
    udyamai: (
      <g>
        {r(5).map((i) => <path key={i} d={`M70 ${60 + i * 45} C250 ${60 + i * 45} 270 150 420 150`} fill="none" stroke={sage} strokeWidth="2" className="flow-line" />)}
        {r(5).map((i) => <circle key={i} cx="70" cy={60 + i * 45} r="8" fill={ivory} />)}
        <circle cx="440" cy="150" r="48" fill="none" stroke={ivory} /><circle cx="440" cy="150" r="22" fill={lime} className="pulse" />
        <path d="M488 150H550" stroke={lime} strokeWidth="2" className="flow-line" />
      </g>
    ),
    "predictive-maintenance": (
      <g fill="none">
        {r(3).map((k) => <path key={k} stroke={k === 1 ? lime : sage} strokeWidth="1.5" className="signal" d={"M40 " + (90 + k * 60) + r(53).map((i) => ` L${40 + i * 10} ${f(90 + k * 60 + Math.sin(i * 0.9 + k) * 9 + (k === 1 && i > 34 && i < 43 ? Math.sin(i * 2.3) * 34 : 0))}`).join("")} />)}
        <circle cx="425" cy="150" r="52" stroke={ivory} className="ping" />
      </g>
    ),
    "labour-force-analysis": (
      <g>
        {r(22).map((i) => { const h = f(20 + 175 * Math.exp(-((i - 7) ** 2) / 30) + (i === 19 ? 30 : 0)); return <rect key={i} x={60 + i * 22} y={f(245 - Number(h))} width="16" height={h} fill={i === 19 ? lime : sage} className="grow" style={{ animationDelay: `${i * 0.09}s` }} />; })}
        <path d="M45 245H555" stroke={ivory} />
      </g>
    ),
  };
  return (
    <div className={`art ${light ? "light" : ""}`}>
      <svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet" className="plate block h-full w-full" aria-hidden>{art[slug]}</svg>
    </div>
  );
}
