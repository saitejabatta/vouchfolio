import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque, Spline_Sans_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import "./site.css";
import { SITE_URL, personJsonLd } from "@/lib/seo";
import { ServiceWorkerRegister } from "@/components/system/ServiceWorkerRegister";
import { PostHogProvider } from "@/components/system/PostHogProvider";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], axes: ["wdth", "opsz"], display: "swap" });
const sans = Atkinson_Hyperlegible({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const mono = Spline_Sans_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

const TITLE = "Vouchfolio: Sai Teja Batta, Machine Learning Engineer";
const DESCRIPTION = "A machine learning portfolio where every claim comes with a source. Ask about Sai Teja Batta's work and check the evidence.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · Vouchfolio" },
  description: DESCRIPTION,
  applicationName: "Vouchfolio",
  authors: [{ name: "Sai Teja Batta" }],
  creator: "Sai Teja Batta",
  keywords: ["Machine Learning Engineer", "RAG", "LLM", "MLOps", "Seattle", "Portfolio", "Sai Teja Batta"],
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Vouchfolio", statusBarStyle: "default" },
  openGraph: { type: "website", url: SITE_URL, title: TITLE, description: DESCRIPTION, siteName: "Vouchfolio" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = { themeColor: "#e9eeea", colorScheme: "light", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(await personJsonLd()).replace(/</g, "\\u003c") }} />
        <ServiceWorkerRegister />
        <PostHogProvider />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
