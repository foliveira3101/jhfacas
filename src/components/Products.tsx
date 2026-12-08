import Link from "next/link";
import { products } from "@/lib/products";
import SceneMedia from "./SceneMedia";
import BladePlaceholder from "./BladePlaceholder";

export default function Products() {
  return (
    <section id="produtos" aria-labelledby="prod-t" className="mx-auto max-w-7xl px-6 pb-16 pt-32">
      <h2 id="prod-t" className="text-5xl md:text-7xl">Produtos</h2>
      <p className="mt-3 max-w-lg text-mist">Cada lâmina, projetada para a sua máquina.</p>
      <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.slug}>
            <Link href={`/produtos/${p.slug}`} className="group block border border-steel brushed transition-colors hover:border-spark focus-visible:border-spark">
              <div className="relative aspect-square">
                <SceneMedia sceneId={p.scene} fallback={<BladePlaceholder label="" />} />
              </div>
              <div className="p-5">
                <h3 className="text-3xl">{p.name}</h3>
                <p className="mt-1 text-sm text-mist">{p.short}</p>
                <span className="mt-4 inline-block text-spark">Ver categoria →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
