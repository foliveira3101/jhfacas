import Link from "next/link";
import { site } from "@/lib/site";
export default function Header() {
  const nav = [["Processo", "/#processo"], ["Produtos", "/#produtos"], ["Segmentos", "/#segmentos"], ["Afiação", "/#afiacao"], ["Contato", "/#orcamento"]];
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-ink/90 to-transparent">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="font-display text-2xl uppercase sm:text-3xl tracking-tight text-white">
          {site.name.split(" ")[0]}<span className="text-spark"> {site.name.split(" ")[1]}</span>
        </Link>
        <nav aria-label="Principal" className="hidden gap-8 md:flex">
          {nav.map(([l, h]) => <Link key={h} href={h} className="text-sm uppercase tracking-widest hover:text-spark">{l}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/#orcamento" className="btn btn-primary !px-4 !py-2 !text-base sm:!px-7">Orçamento</Link>
          <details className="group relative md:hidden">
            <summary aria-label="Menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center border border-steel text-white [&::-webkit-details-marker]:hidden">
              <span className="block h-0.5 w-5 bg-current shadow-[0_6px_0_currentColor,0_-6px_0_currentColor]" />
            </summary>
            <nav aria-label="Menu mobile" className="absolute right-0 top-12 w-56 border border-steel bg-ink/95 p-2 backdrop-blur">
              {nav.map(([l, h]) => <Link key={h} href={h} className="block px-3 py-3 text-sm uppercase tracking-widest hover:text-spark">{l}</Link>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

