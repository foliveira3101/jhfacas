"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ScrollFrames from "./ScrollFrames";
import ScrollVideo from "./ScrollVideo";
import { useScene } from "./ManifestContext";
import { useReducedMotion, type Progress } from "./hooks";

export default function Hero() {
  const wrap = useRef<HTMLElement>(null);
  const progress = useRef<Progress>({ current: 0 });
  const scene = useScene("hero_blade");
  const reduced = useReducedMotion();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({ trigger: wrap.current, start: "top top", end: "bottom bottom", onUpdate: (s) => (progress.current.current = s.progress) });
    return () => st.kill();
  }, []);
  return (
    <section ref={wrap} aria-labelledby="hero-t" className={reduced ? "relative h-[100svh]" : "relative h-[320vh]"}>
      <div className="sticky top-0 h-[100svh] overflow-hidden brushed">
        {scene?.frames
          ? <ScrollFrames sceneId="hero_blade" progress={progress.current} className="absolute inset-0" alt="Faca serrilhada industrial girando" />
          : <ScrollVideo sceneId="hero_blade" progress={progress.current} preload="auto" className="absolute inset-0" alt="Faca serrilhada industrial girando" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/60" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-12 pt-24 sm:pb-16 md:pb-24">
          <p className="mb-3 text-xs uppercase tracking-[.2em] sm:text-sm sm:tracking-[.3em] text-spark">Facas e lâminas industriais</p>
          <h1 id="hero-t" className="max-w-4xl text-[clamp(2.75rem,min(13vw,12vh),8rem)] leading-[.9]">Precisão que corta fundo.</h1>
          <p className="mt-4 max-w-xl text-base text-mist sm:mt-6 sm:text-lg [@media(max-height:480px)]:hidden">Fabricação, afiação e recuperação sob medida para a sua linha de produção.</p>
          <div className="mt-5 sm:mt-8"><Link href="/#orcamento" className="btn btn-primary">Solicite um orçamento</Link></div>
        </div>
      </div>
    </section>
  );
}



