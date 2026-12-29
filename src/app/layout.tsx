import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ADSENSE_CLIENT, SITE_LANG, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { ADSENSE_ERROR_PROTECTION_JS, ADSENSE_FC_SIGNAL_JS, ADSENSE_FC_SRC } from "@/lib/adsense-fc";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import AmazonClickTracker from "./AmazonClickTracker";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Terrarios, UVB, Clima y Cuidados Técnicos para Reptiles`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Terrarios, Equipamiento y Hábitats para Reptiles`,
    description: SITE_TAGLINE,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Terrarios, Equipamiento y Hábitats para Reptiles`,
    description: SITE_TAGLINE,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "es",
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: { "@id": `${SITE_URL}/#author` },
        email: "info@charlielingan.com",
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#author`,
        name: "Carlos Eden Lingan Borja",
        alternateName: "Charlie Lingan",
        email: "info@charlielingan.com",
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        sameAs: ["https://charlielingan.com"],
      },
    ],
  };

  return (
    <html lang={SITE_LANG} className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <script async src={ADSENSE_FC_SRC} />
        <script dangerouslySetInnerHTML={{ __html: ADSENSE_FC_SIGNAL_JS }} />
        <script dangerouslySetInnerHTML={{ __html: ADSENSE_ERROR_PROTECTION_JS }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body className="antialiased">
        {children}
        <ChatWidgetLoader />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
