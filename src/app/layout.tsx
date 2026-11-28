import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const siteDomain = process.env.domain || "egosalegal.com";

export const viewport: Viewport = {
  themeColor: "#080E1A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(`https://${siteDomain}`),
  title: {
    default: "Egosa Legal PLLC | Business & Personal Law",
    template: "%s | Egosa Legal PLLC",
  },
  description:
    "Business & Personal Counsel With Clarity. Practical, strategic legal counsel in San Antonio, Texas for companies, entrepreneurs, real estate investors, and families.",
  keywords: [
    "Egosa Legal PLLC",
    "San Antonio business lawyer",
    "Texas LLC formation attorney",
    "commercial contracts lawyer",
    "asset protection Texas",
    "estate planning wills trusts San Antonio",
    "probate attorney Texas",
    "real estate lawyer San Antonio",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `https://${siteDomain}`,
    siteName: "Egosa Legal PLLC",
    title: "Egosa Legal PLLC | Business & Personal Law",
    description:
      "Practical, strategic business, real estate, estate planning, and civil counsel in San Antonio, Texas.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Egosa Legal PLLC | Business & Personal Law",
    description:
      "Business & Personal Counsel With Clarity — San Antonio, Texas.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${cormorant.variable}`}>
      <body className="antialiased min-h-screen flex flex-col bg-[#FAF8F5] text-[#0B1324]">
        {children}
      </body>
    </html>
  );
}
