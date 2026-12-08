// Placeholder visual: lâmina SVG. Gira conforme a var CSS --p (0..1) definida no ancestral.
// `spin`: gira continuamente (cw/ccw) com faíscas no ponto de corte. Respeita prefers-reduced-motion (globals.css).
export default function BladePlaceholder({ label = "Pré-visualização", spin }: { label?: string; spin?: "cw" | "ccw" }) {
  return (
    <div role="img" aria-label="Ilustração de lâmina industrial" className="absolute inset-0 grid place-items-center overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,#2a2e35_0%,#0a0b0d_65%)]" />
      {spin && <div className="blade-glow absolute inset-0" />}
      <div className="relative grid w-[min(70%,520px)] place-items-center">
      <svg viewBox="-100 -100 200 200" className={`w-full ${spin ? (spin === "cw" ? "blade-spin" : "blade-spin-rev") : ""}`}
        style={spin ? undefined : { transform: "rotate(calc(var(--p, 0) * 300deg))", transition: "transform .1s linear" }}>
        <defs>
          <linearGradient id="st" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9eef5" /><stop offset=".45" stopColor="#6b7480" /><stop offset=".6" stopColor="#c9d1db" /><stop offset="1" stopColor="#2a2e35" />
          </linearGradient>
        </defs>
        <circle r="92" fill="url(#st)" />
        {Array.from({ length: 36 }).map((_, i) => (
          <path key={i} d="M-4 -92 L0 -99 L4 -92Z" fill="#e9eef5" transform={`rotate(${i * 10})`} />
        ))}
        <circle r="92" fill="none" stroke="#ff6a1a" strokeWidth=".8" strokeDasharray="14 540" style={{ filter: "drop-shadow(0 0 3px #ff6a1a)" }} />
        <circle r="60" fill="#14161a" /><circle r="52" fill="none" stroke="#2a2e35" strokeWidth="1" />
        <circle r="16" fill="url(#st)" /><circle r="6" fill="#0a0b0d" />
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-36" r="3.5" fill="#0a0b0d" transform={`rotate(${a})`} />)}
      </svg>
      {spin && (
        <svg viewBox="-100 -100 200 200" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx="94" cy="0" r={i % 2 ? 1.4 : 2} fill="#ff6a1a" className="blade-spark"
              style={{ animationDelay: `${i * 0.18}s`, ["--dy" as string]: `${(i - 2) * 9}px` }} />
          ))}
        </svg>
      )}
      </div>
      <span className="absolute bottom-3 right-4 text-xs uppercase tracking-widest text-mist">{label}</span>
    </div>
  );
}
