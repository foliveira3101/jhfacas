import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/products";
import { site } from "@/lib/site";
import BladePlaceholder from "@/components/BladePlaceholder";
import SceneMedia from "@/components/SceneMedia";

export function generateStaticParams() { return products.map((p) => ({ slug: p.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = products.find((x) => x.slug === params.slug);
  return p ? { title: p.name, description: p.short, alternates: { canonical: `/produtos/${p.slug}` } } : {};
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const p = products.find((x) => x.slug === params.slug);
  if (!p) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.short, brand: { "@type": "Brand", name: site.name } };
  return (
    <article className="mx-auto max-w-6xl px-6 pt-36 pb-24 grid md:grid-cols-2 gap-12 items-center">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div>
        <Link href="/#produtos" className="text-mist hover:text-spark">← Todos os produtos</Link>
        <h1 className="mt-6 text-5xl sm:text-6xl md:text-7xl">{p.name}</h1>
        <p className="mt-4 text-xl text-mist">{p.short}</p>
        <ul className="mt-8 space-y-3">{p.details.map((d) => <li key={d} className="border-l-2 border-spark pl-4">{d}</li>)}</ul>
        <Link href="/#orcamento" className="btn btn-primary mt-10">Solicite um orçamento</Link>
      </div>
      <div className="aspect-square brushed border border-steel relative overflow-hidden">
        <SceneMedia sceneId={p.scene} mode="loop" fallback={<BladePlaceholder />} />
      </div>
    </article>
  );
}

