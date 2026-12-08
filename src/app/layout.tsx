import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { loadManifest } from "@/lib/manifest";
import { ManifestProvider } from "@/components/ManifestContext";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" });
const sans = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, url: site.url, siteName: site.name, locale: "pt_BR", type: "website" },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { themeColor: "#0a0b0d" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const manifest = await loadManifest();
  const org = {
    "@context": "https://schema.org", "@type": ["Organization", "LocalBusiness"],
    name: site.name, url: site.url, telephone: site.phone, email: site.email,
    address: { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city, addressRegion: site.address.state, postalCode: site.address.zip, addressCountry: "BR" },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  };
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a href="#conteudo" className="skip">Pular para o conteúdo</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
        <ManifestProvider manifest={manifest}>
          <SmoothScroll />
          <Header />
          <main id="conteudo">{children}</main>
          <Footer />
          <WhatsAppButton />
        </ManifestProvider>
      </body>
    </html>
  );
}
