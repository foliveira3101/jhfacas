"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScene } from "./ManifestContext";
import { useIsMobile, useReducedMotion, type Progress } from "./hooks";
import BladePlaceholder from "./BladePlaceholder";

type Props = {
  sceneId: string;
  /** Progresso externo (0..1). Se ausente, o componente cria o próprio ScrollTrigger. */
  progress?: Progress;
  preload?: "none" | "metadata" | "auto";
  className?: string;
  alt?: string;
};

/** Mapeia o progresso do scroll para video.currentTime, com interpolação via rAF. */
export default function ScrollVideo({ sceneId, progress, preload = "metadata", className = "", alt = "" }: Props) {
  const scene = useScene(sceneId);
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const own = useRef<Progress>({ current: 0 });
  const [fallbackLoop, setFallbackLoop] = useState(false);
  const src = (mobile && scene?.mobile) || scene?.video;
  const hasVideo = !!src && !reduced;

  useEffect(() => {
    const el = box.current; if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const p = progress ?? own.current;
    let st: ScrollTrigger | undefined;
    if (!progress) {
      st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: (s) => (own.current.current = s.progress) });
    }
    // placeholder / var CSS
    let raf = 0, smooth = 0, last = performance.now();
    const v = vid.current;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      smooth += (p.current - smooth) * (1 - Math.exp(-dt * 8));
      el.style.setProperty("--p", smooth.toFixed(4));
      if (v && v.duration && !fallbackLoop && !v.seeking && Math.abs(v.currentTime - smooth * v.duration) > 0.02) {
        v.currentTime = Math.min(v.duration - 0.01, smooth * v.duration);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // Se o scrub não ficar pronto, cai para autoplay em loop.
    const t = setTimeout(() => { if (v && v.readyState < 2) setFallbackLoop(true); }, 6000);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); st?.kill(); };
  }, [progress, fallbackLoop, src]);

  useEffect(() => { const v = vid.current; if (v && fallbackLoop) { v.loop = true; v.play().catch(() => {}); } }, [fallbackLoop]);

  return (
    <div ref={box} className={`overflow-hidden bg-ink ${className || "relative"}`}>
      {scene?.poster && <img src={scene.poster} alt={alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />}
      {hasVideo ? (
        <video ref={vid} muted playsInline preload={preload} aria-hidden="true" onError={() => setFallbackLoop(true)}
          className="absolute inset-0 h-full w-full object-cover">
          {src!.webm && <source src={src!.webm} type="video/webm" />}
          {src!.mp4 && <source src={src!.mp4} type="video/mp4" />}
        </video>
      ) : !scene?.poster ? <BladePlaceholder /> : null}
    </div>
  );
}

