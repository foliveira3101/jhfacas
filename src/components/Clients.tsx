// Somente logos reais, fornecidos pela empresa. Coloque os arquivos em /public/clientes e liste aqui.
const clients: { name: string; logo: string }[] = [
  // { name: "Cliente X", logo: "/clientes/cliente-x.svg" },
];
const certifications: string[] = [/* ex.: "ISO 9001" */];

export default function Clients() {
  if (!clients.length && !certifications.length) return null;
  return (
    <section aria-labelledby="cl-t" className="mx-auto max-w-7xl px-6 py-24">
      <h2 id="cl-t" className="text-4xl md:text-6xl">Quem confia</h2>
      <ul className="mt-10 grid grid-cols-2 items-center gap-8 md:grid-cols-4">
        {clients.map((c) => <li key={c.name}><img src={c.logo} alt={c.name} loading="lazy" className="mx-auto max-h-14 opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" /></li>)}
      </ul>
      {!!certifications.length && <ul className="mt-10 flex flex-wrap gap-3">{certifications.map((c) => <li key={c} className="border border-steel px-4 py-2 text-sm uppercase tracking-widest">{c}</li>)}</ul>}
    </section>
  );
}
