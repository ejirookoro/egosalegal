import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Scale, ShieldCheck } from "lucide-react";
import DocumentCreator from "@/components/DocumentCreator";

export const metadata = {
  title: "Self-Serve Legal Document Studio",
  description:
    "Create Texas-tailored business, contract, real estate, and estate planning legal documents online with transparent flat-fee pricing and optional attorney review.",
};

export default async function SelfServeDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const resolved = await searchParams;
  const initialServiceId =
    typeof resolved?.service === "string" ? resolved.service : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#0B1324]">
      {/* Header */}
      <header className="bg-[#080E1A] text-white border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#D4AF63]/20 to-[#C29B53]/5 border border-[#D4AF63]/45 text-[#D4AF63] flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-[0.1em] text-white block leading-none">
                EGOSA LEGAL <span className="text-[#D4AF63]">PLLC</span>
              </span>
              <span className="text-[10px] text-slate-400 tracking-[0.15em] uppercase mt-1 block">
                Self-Serve Document Studio
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href="/pricing"
              className="text-slate-300 hover:text-[#D4AF63] transition"
            >
              Full Fee Schedule
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 hover:border-[#D4AF63] px-4 py-2 text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF63]" />
              Main Website
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero Banner */}
      <section className="bg-[#080E1A] text-white border-b border-white/10 py-12 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,99,0.14),transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-[#D4AF63]/35 px-3.5 py-1 text-xs font-medium text-[#D4AF63]">
              <FileText className="w-3.5 h-3.5" />
              Instant Editable Word (.doc) + Print-Ready (.pdf) Delivery
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Self-Serve Texas Legal Document Creation
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Select a Texas-ready agreement, entity governance document, property lease, deed, estate instrument, or formal notice below. Customize your details in minutes, add optional licensed attorney sign-off if desired, and download immediately.
            </p>
            <div className="pt-2 flex flex-wrap gap-5 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF63]" />
                Tailored to Texas Statutes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF63]" />
                Optional Attorney Engagement &amp; Sign-Off Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF63]" />
                100% 14-Day Upgrade Credit Toward Full Representation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500">Loading Document Studio...</div>}>
          <DocumentCreator initialServiceId={initialServiceId} />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="bg-[#060A12] text-slate-400 border-t border-white/10 py-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} Egosa Legal PLLC • Principal Office: San Antonio, Texas •{" "}
            <a href="mailto:contact@egosalegal.com" className="text-[#D4AF63] underline">
              contact@egosalegal.com
            </a>
          </p>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-white">
              Pricing &amp; Fee Schedule
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-white">
              Legal Disclaimer
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
