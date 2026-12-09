import type { Metadata } from "next";
import { Geist, Onest, Roboto_Serif } from "next/font/google";
import localFont from "next/font/local";

import { Footer } from "@/components/blocks/footer";
import { SITE_URL } from "@/lib/blog/shared";
import { Preloader } from "@/components/preloader";
import { SiteChrome } from "@/components/site-chrome";
import { StyleGlideProvider } from "@/components/styleglide-provider";
import { RouteThemeProvider } from "@/components/theme-provider";
import "@/styles/globals.css";

const medeoMono = localFont({
  src: "../../fonts/MedeoMonoVariable.woff2",
  weight: "100 900",
  variable: "--font-medeo",
  display: "swap",
});

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  weight: "variable",
  variable: "--font-onest",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin", "cyrillic"],
  weight: "variable",
  variable: "--font-geist",
  display: "swap",
});

const robotoSerif = Roboto_Serif({
  subsets: ["latin", "cyrillic"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-roboto-serif",
  display: "swap",
});

const SITE_TITLE = "Central ADV — Programmatic-реклама и AdTech-решения";
const SITE_DESCRIPTION =
  "Central ADV — агентство programmatic-рекламы и AdTech-решений: собственная DSP, автоматизированная закупка трафика, таргетинг, медиапланирование и сквозная аналитика кампаний.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Central ADV",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Central ADV",
  keywords: [
    "programmatic реклама",
    "программатик",
    "DSP",
    "AdTech",
    "закупка рекламы",
    "медиапланирование",
    "таргетированная реклама",
    "digital-маркетинг",
    "Central ADV",
  ],
  authors: [{ name: "Central ADV", url: SITE_URL }],
  creator: "Central ADV",
  publisher: "Central ADV",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon/favicon.ico", sizes: "48x48" },
    ],
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: [{ url: "/favicon/favicon.ico" }],
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Central ADV",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Central ADV — Programmatic-реклама и AdTech-решения",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.jpg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Central ADV",
      url: SITE_URL,
      logo: `${SITE_URL}/favicon/web-app-manifest-512x512.png`,
      description: SITE_DESCRIPTION,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Central ADV",
      inLanguage: "ru-RU",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${onest.variable} ${robotoSerif.variable} ${medeoMono.variable} ${geist.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <RouteThemeProvider>
          <Preloader />
          <StyleGlideProvider />
          <SiteChrome footer={<Footer />}>{children}</SiteChrome>
        </RouteThemeProvider>
      </body>
    </html>
  );
}
