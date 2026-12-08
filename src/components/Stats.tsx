"use client";
import { useEffect, useRef, useState } from "react";
import { stats } from "@/lib/site";
import { useReducedMotion } from "./hooks";

function Counter({ value, decimals = 0, run }: { value: number; decimals?: number; run: boolean }) {
  const reduced = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (reduced) { setV(value); return; }
    const t0 = performance.now(); let raf = 0;
    const f = (t: number) => { const k = Math.min(1, (t - t0) / 1800); setV(value * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [run, value, reduced]);
  return <>{v.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>;
}

export default function Stats() {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRun(true), io.disconnect()), { threshold: 0.3 });
    ref.current && io.observe(ref.current); return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} aria-label="Números e diferenciais" className="border-y border-steel brushed py-24">
      <dl className="mx-auto grid max-w-7xl gap-12 px-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <dd className="order-1 font-display text-6xl text-white sm:text-7xl md:text-8xl"><Counter value={s.value} decimals={s.decimals} run={run} /><span className="text-spark">{s.suffix}</span></dd>
            <dt className="mt-2 uppercase tracking-widest text-mist">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

