"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { segments } from "@/lib/site";
import SceneMedia from "./SceneMedia";
import BladePlaceholder from "./BladePlaceholder";

/** Scroll lateral (desktop, com animação). Em mobile/reduced-motion vira carrossel nativo. */
export default function Segments() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth + 96;
      gsap.to(t, { x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: root.current, start: "center center", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section ref={root} id="segmentos" aria-labelledby="seg-t" className="overflow-hidden py-16">
      <h2 id="seg-t" className="px-6 text-5xl md:px-12 md:text-7xl">Segmentos atendidos</h2>
      <ul ref={track} className="mt-12 flex gap-6 overflow-x-auto px-6 pb-4 md:w-max md:overflow-visible md:px-12">
        {segments.map((s, i) => (
          <li key={s.id} className="relative aspect-[3/4] w-[78vw] shrink-0 overflow-hidden border border-steel brushed md:w-[28vw]">
            <SceneMedia sceneId={s.scene} mode="loop" fallback={s.image ? (
              <div className="absolute inset-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt={s.label} loading="lazy" decoding="async" className="photo-pan absolute inset-0 h-full w-full object-cover" />
                <div className="photo-sweep absolute inset-0" aria-hidden="true" />
              </div>
            ) : <BladePlaceholder label="" spin={i % 2 ? "ccw" : "cw"} />} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent p-6">
              <span className="text-spark">0{i + 1}</span>
              <h3 className="text-4xl">{s.label}</h3>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
