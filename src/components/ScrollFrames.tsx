"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScene } from "./ManifestContext";
import { useReducedMotion, type Progress } from "./hooks";
import BladePlaceholder from "./BladePlaceholder";

const frameUrl = (pattern: string, i: number) => pattern.replace(/%0(\d)d/, (_, n) => String(i).padStart(+n, "0"));

/** Sequência de frames num <canvas>, controlada pelo scroll (fluido em Safari/iOS). */
export default function ScrollFrames({ sceneId, progress, className = "", alt = "" }: { sceneId: string; progress?: Progress; className?: string; alt?: string }) {
  const scene = useScene(sceneId);
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const own = useRef<Progress>({ current: 0 });
  const frames = scene?.frames;
  const active = !!frames && !reduced;

  useEffect(() => {
    const el = box.current, cv = canvas.current; if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const p = progress ?? own.current;
    let st: ScrollTrigger | undefined;
    if (!progress) st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom top", onUpdate: (s) => (own.current.current = s.progress) });
    let raf = 0, smooth = 0, dead = false, last = performance.now();
    const imgs: HTMLImageElement[] = [];
    const ctx = cv?.getContext("2d");
    if (active && frames && cv && ctx) {
      // carrega o 1º frame já; o restante em segundo plano (depois do LCP)
      const load = (i: number) => { const im = new Image(); im.decoding = "async"; im.src = frameUrl(frames.pattern, i + 1); imgs[i] = im; };
      load(0);
      const rest = () => { for (let i = 1; i < frames.count && !dead; i++) load(i); };
      "requestIdleCallback" in window ? (window as any).requestIdleCallback(rest) : setTimeout(rest, 800);
    }
    const ready = (i: number) => { const im = imgs[i]; return !!im && im.complete && im.naturalWidth > 0; };
    let shownKey = "";
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      smooth += (p.current - smooth) * (1 - Math.exp(-dt * 6));
      el.style.setProperty("--p", smooth.toFixed(4));
      if (active && frames && cv && ctx) {
        const pos = smooth * (frames.count - 1);
        let a = Math.floor(pos), t = pos - a;
        while (a > 0 && !ready(a)) { a--; t = 0; } // usa o frame carregado mais próximo
        const b = Math.min(frames.count - 1, a + 1);
        if (!ready(b)) t = 0;
        const key = a + ":" + t.toFixed(2);
        if (key !== shownKey && ready(a)) {
          const im = imgs[a];
          if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; }
          ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0);
          // mistura com o próximo frame para interpolar entre quadros
          if (t > 0.02) { ctx.globalAlpha = t; ctx.drawImage(imgs[b], 0, 0); ctx.globalAlpha = 1; }
          shownKey = key;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { dead = true; cancelAnimationFrame(raf); st?.kill(); };
  }, [progress, active, frames]);

  return (
    <div ref={box} className={`overflow-hidden bg-ink ${className || "relative"}`}>
      {scene?.poster && <img src={scene.poster} alt={alt} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />}
      {active ? <canvas ref={canvas} role="img" aria-label={alt} className="absolute inset-0 h-full w-full object-cover" /> : !scene?.poster ? <BladePlaceholder /> : null}
    </div>
  );
}


