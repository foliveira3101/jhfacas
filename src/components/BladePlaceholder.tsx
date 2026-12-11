// Placeholder visual: faca serrilhada SVG. Inclina conforme a var CSS --p (0..1) definida no ancestral.
// `spin`: balança continuamente (cw/ccw) com faíscas no ponto de corte. Respeita prefers-reduced-motion (globals.css).
export default function BladePlaceholder({ label = "Pré-visualização", spin }: { label?: string; spin?: "cw" | "ccw" }) {
  return (
    <div role="img" aria-label="Ilustração de faca serrilhada industrial" className="absolute inset-0 grid place-items-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,#2a2e35_0%,#0a0b0d_65%)]" />
      {spin && <div className="blade-glow absolute inset-0" />}
      <div className="relative grid w-[min(70%,520px)] place-items-center">
      <svg viewBox="-100 -60 200 120" className={`w-full ${spin ? (spin === "cw" ? "blade-sway" : "blade-sway-rev") : ""}`}
        style={spin ? undefined : { transform: "rotate(calc(-18deg + var(--p, 0) * 36deg))", transition: "transform .1s linear" }}>
        <defs>
          <linearGradient id="st" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9eef5" /><stop offset=".45" stopColor="#6b7480" /><stop offset=".6" stopColor="#c9d1db" /><stop offset="1" stopColor="#2a2e35" />
          </linearGradient>
          <linearGradient id="tooth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#aeb7c2" /><stop offset="1" stopColor="#f4f7fb" />
          </linearGradient>
        </defs>
        {/* faca serrilhada: placa de fixação com furos + fileira de dentes (referência: faca de corte de fita) */}
        <rect x="-92" y="-22" width="184" height="26" rx="1.5" fill="url(#st)" />
        <rect x="-92" y="2" width="184" height="2" fill="#14161a" opacity=".55" />
        {[-70, 0, 70].map((x) => <circle key={x} cx={x} cy="-9" r="4" fill="#0a0b0d" stroke="#2a2e35" strokeWidth="1" />)}
        {Array.from({ length: 46 }).map((_, i) => (
          <path key={i} d={`M${-92 + i * 4} 4 L${-90 + i * 4} 26 L${-88 + i * 4} 4Z`} fill="url(#tooth)" />
        ))}
        <path d="M-92 4 H92" stroke="#ff6a1a" strokeWidth=".8" strokeDasharray="14 540" style={{ filter: "drop-shadow(0 0 3px #ff6a1a)" }} className="blade-edge" />
      </svg>
      {spin && (
        <svg viewBox="-100 -60 200 120" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={-40 + i * 20} cy="28" r={i % 2 ? 1.4 : 2} fill="#ff6a1a" className="blade-spark"
              style={{ animationDelay: `${i * 0.18}s`, ["--dy" as string]: `${(i - 2) * 9}px` }} />
          ))}
        </svg>
      )}
      </div>
      <span className="absolute bottom-3 right-4 text-xs uppercase tracking-widest text-mist">{label}</span>
    </div>
  );
}
