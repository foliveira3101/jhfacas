"use client";
import { useRef } from "react";
import { useScene } from "./ManifestContext";
import { useIsMobile, useReducedMotion } from "./hooks";

/** Loop curto (cards de produto, segmentos). `hover`: toca só no hover/foco; `loop`: sempre. */
export default function SceneMedia({ sceneId, mode = "hover", fallback }: {
  sceneId: string; mode?: "hover" | "loop"; fallback: React.ReactNode;
}) {
  const scene = useScene(sceneId);
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const v = useRef<HTMLVideoElement>(null);
  const src = (mobile && scene?.mobile) || scene?.video;
  if (!scene || (!src && !scene.poster)) return <>{fallback}</>;
  const play = () => { if (!reduced) v.current?.play().catch(() => {}); };
  const stop = () => { if (mode === "hover") v.current?.pause(); };
  return (
    <div className="absolute inset-0" onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}>
      {scene.poster && <img src={scene.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
      {src && !reduced && (
        <video ref={v} muted loop playsInline preload="none" aria-hidden="true" autoPlay={mode === "loop"} className="absolute inset-0 h-full w-full object-cover">
          {src.webm && <source src={src.webm} type="video/webm" />}
          {src.mp4 && <source src={src.mp4} type="video/mp4" />}
        </video>
      )}
    </div>
  );
}
