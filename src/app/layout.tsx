import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Egosa Legal PLLC | Business & Personal Law",
  description:
    "Business & Personal Counsel With Clarity. Practical, strategic legal counsel in San Antonio, Texas for companies, entrepreneurs, investors, and families.",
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
