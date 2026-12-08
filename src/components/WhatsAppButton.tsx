import { waLink } from "@/lib/site";
export default function WhatsAppButton() {
  return (
    <a href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="Falar pelo WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-ink shadow-lg shadow-black/50 hover:scale-105 transition-transform">
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 2a8 8 0 1 1-4.2 14.800l-.4-.2-2.500.700.700-2.400-.3-.4A8 8 0 0 1 12 4Z"/></svg>
    </a>
  );
}
