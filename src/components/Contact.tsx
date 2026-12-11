"use client";
import { useState } from "react";
import { site, segments, waLink } from "@/lib/site";

const fieldCls = "w-full border border-steel bg-graphite px-4 py-3 text-white placeholder:text-mist focus:border-spark";

export default function Contact() {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("sending");
    try {
      const r = await fetch("/api/quote", { method: "POST", body: new FormData(e.currentTarget) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Falha no envio.");
      setState("ok"); (e.target as HTMLFormElement).reset();
    } catch (err) { setMsg((err as Error).message); setState("err"); }
  }
  return (
    <section id="orcamento" aria-labelledby="ct-t" className="mx-auto grid max-w-7xl gap-16 px-6 py-32 lg:grid-cols-2">
      <div>
        <h2 id="ct-t" className="text-5xl md:text-7xl">Solicite um orçamento</h2>
        <p className="mt-4 max-w-md text-mist">Envie as medidas ou o desenho técnico. Respondemos rápido.</p>
        <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8">Chamar no WhatsApp</a>
        <address className="mt-8 not-italic text-mist">{site.address.street}, {site.address.city} – {site.address.state}<br />{site.phone} · {site.email}</address>
        {site.mapEmbed
          ? <iframe title="Mapa da JH Facas" src={site.mapEmbed} loading="lazy" className="mt-8 h-64 w-full border border-steel grayscale" />
          : <div className="mt-8 grid h-64 place-items-center border border-dashed border-steel text-mist">Mapa — configure site.mapEmbed</div>}
      </div>
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" aria-describedby="status">
        <Field label="Nome" name="nome" required autoComplete="name" />
        <Field label="Empresa" name="empresa" required autoComplete="organization" />
        <Field label="E-mail" name="email" type="email" required autoComplete="email" />
        <Field label="Telefone / WhatsApp" name="telefone" type="tel" required autoComplete="tel" />
        <label className="block"><span className="mb-1 block text-sm">Segmento</span>
          <select name="segmento" className={fieldCls} defaultValue=""><option value="" disabled>Selecione</option>{segments.map((s) => <option key={s.id}>{s.label}</option>)}<option>Outro</option></select></label>
        <Field label="Tipo de faca" name="tipo" placeholder="Serrilhada para fita, com furos, sob medida…" />
        <Field label="Medidas (mm)" name="medidas" placeholder="Ø, espessura, comprimento" />
        <Field label="Quantidade" name="quantidade" type="number" min={1} />
        <label className="block sm:col-span-2"><span className="mb-1 block text-sm">Detalhes</span><textarea name="mensagem" rows={4} className={fieldCls} /></label>
        <label className="block sm:col-span-2"><span className="mb-1 block text-sm">Desenho técnico (PDF, DWG, DXF, imagem — até 4 MB)</span>
          <input name="desenho" type="file" accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg" className={fieldCls} /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" /> {/* honeypot */}
        <button className="btn btn-primary sm:col-span-2" disabled={state === "sending"}>{state === "sending" ? "Enviando…" : "Enviar pedido"}</button>
        <p id="status" role="status" className="sm:col-span-2">
          {state === "ok" && <span className="text-green-400">Pedido enviado! Entraremos em contato em breve.</span>}
          {state === "err" && <span className="text-red-400">{msg} Tente novamente ou use o WhatsApp.</span>}
        </p>
      </form>
    </section>
  );
}

function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="block"><span className="mb-1 block text-sm">{label}{rest.required && <span aria-hidden="true" className="text-spark"> *</span>}</span><input name={name} className={fieldCls} {...rest} /></label>;
}
