"use client";
import { useState } from "react";

// Para usar fotos reais: coloque /public/afiacao/antes.jpg e depois.jpg e informe em `before`/`after`.
export default function BeforeAfter({ before, after }: { before?: string; after?: string }) {
  const [pos, setPos] = useState(50);
  return (
    <section id="afiacao" aria-labelledby="af-t" className="mx-auto max-w-6xl px-6 py-32">
      <h2 id="af-t" className="text-5xl md:text-7xl">Afiação e recuperação</h2>
      <p className="mt-3 max-w-xl text-mist">Arraste para comparar uma lâmina desgastada com a mesma peça recuperada.</p>
      <div className="relative mt-12 aspect-[16/9] overflow-hidden border border-steel select-none">
        <Layer src={after} tone="after" label="Depois" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Layer src={before} tone="before" label="Antes" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-spark" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full bg-spark text-ink" aria-hidden="true">↔</span>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)}
          aria-label="Comparar antes e depois da afiação" aria-valuetext={`${pos}% antes`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <ul className="mt-8 grid gap-4 text-mist sm:grid-cols-3">
        <li>Recuperação do fio original</li><li>Geometria e ângulo conferidos</li><li>Retorno rápido à produção</li>
      </ul>
    </section>
  );
}

function Layer({ src, tone, label }: { src?: string; tone: "before" | "after"; label: string }) {
  return (
    <div className="absolute inset-0">
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : (
        <div className={`h-full w-full ${tone === "before"
          ? "bg-[repeating-linear-gradient(110deg,#2b2622_0_6px,#3a322b_6px_9px,#1d1a17_9px_14px)]"
          : "bg-[linear-gradient(110deg,#2a2e35,#e9eef5_45%,#6b7480_55%,#1b1e23)]"}`} />)}
      <span className="absolute left-4 top-4 bg-ink/80 px-3 py-1 text-xs uppercase tracking-widest">{label}</span>
    </div>
  );
}
