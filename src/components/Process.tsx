"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ScrollFrames from "./ScrollFrames";
import { processSteps } from "@/lib/site";
import { useReducedMotion, type Progress } from "./hooks";

/** Seção "pinned": o scroll percorre as etapas; cada uma faz scrub do próprio vídeo. */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const n = processSteps.length;
  const progs = useMemo<Progress[]>(() => processSteps.map(() => ({ current: 0 })), []);
  const [idx, setIdx] = useState(0);
  const [local, setLocal] = useState(0);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: (s) => {
        const f = Math.min(0.9999, s.progress) * n, i = Math.floor(f);
        const W = 0.15, cl = (x: number) => Math.max(0, Math.min(1, x));
        progs.forEach((p, k) => {
          p.current = cl(f - k);
          const fadeIn = k === 0 ? 1 : cl((f - (k - W)) / (2 * W));
          const fadeOut = k === n - 1 ? 1 : 1 - cl((f - (k + 1 - W)) / (2 * W));
          const l = layers.current[k]; if (l) l.style.opacity = String(Math.min(fadeIn, fadeOut));
        });
        setIdx((o) => (o === i ? o : i)); setLocal(f - i);
      },
    });
    return () => st.kill();
  }, [n, progs, reduced]);

  if (reduced) {
    return (
      <section id="processo" aria-labelledby="proc-t" className="mx-auto max-w-5xl px-6 py-24">
        <h2 id="proc-t" className="text-5xl md:text-7xl">Do aço bruto à lâmina pronta</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-2">
          {processSteps.map((s, i) => <li key={s.scene} className="border-t border-steel pt-4"><span className="text-spark">0{i + 1}</span><h3 className="text-3xl">{s.title}</h3><p className="text-mist">{s.text}</p></li>)}
        </ol>
      </section>
    );
  }
  // legenda entra nos primeiros 20% e sai nos últimos 20% de cada etapa
  const cap = local < 0.2 ? local / 0.2 : local > 0.8 ? (1 - local) / 0.2 : 1;
  return (
    <section ref={root} id="processo" aria-labelledby="proc-t" className="relative" style={{ height: `${n * 170}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden brushed">
        {processSteps.map((s, i) => (
          <div key={s.scene} ref={(el) => { layers.current[i] = el; }} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }} aria-hidden={i !== idx}>
            <ScrollFrames sceneId={s.scene} progress={progs[i]} className="absolute inset-0" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/30 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 py-24 md:py-28">
          <div>
            <h2 id="proc-t" className="text-sm uppercase tracking-[.3em] text-spark">O processo</h2>
            <div className="mt-4 flex gap-2" aria-hidden="true">
              {processSteps.map((_, i) => <span key={i} className={`h-1 w-10 ${i <= idx ? "bg-spark" : "bg-steel"}`} />)}
            </div>
          </div>
          <div aria-live="polite" style={{ opacity: cap, transform: `translateY(${(1 - cap) * 20}px)` }}>
            <p className="font-display text-2xl text-spark">0{idx + 1} / 0{n}</p>
            <h3 className="text-[clamp(2.5rem,min(13vw,12vh),6rem)] leading-none">{processSteps[idx].title}</h3>
            <p className="mt-3 max-w-md text-base text-mist sm:text-lg">{processSteps[idx].text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}




