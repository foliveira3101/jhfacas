import { site } from "@/lib/site";
export default function Footer() {
  return (
    <footer className="border-t border-steel px-6 py-10 text-sm text-mist">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row">
        <p>© {new Date().getFullYear()} {site.name}. Todos os direitos reservados.</p>
        <p>{site.address.street}, {site.address.city} – {site.address.state} · {site.phone} · {site.email}</p>
      </div>
    </footer>
  );
}
