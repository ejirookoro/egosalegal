"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DOCUMENT_ADDONS,
  PUBLIC_ENGAGEMENT_PRACTICE_TRACKS,
  SELF_SERVE_DOCUMENTS,
  SELF_SERVE_MEMBERSHIP,
} from "@/lib/pricing-data";

export default function PricingPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSelfServe = useMemo(() => {
    if (!searchQuery.trim()) return SELF_SERVE_DOCUMENTS;
    const q = searchQuery.toLowerCase();
    return SELF_SERVE_DOCUMENTS.filter((d) =>
      `${d.name} ${d.category} ${d.description}`.toLowerCase().includes(q)
    );
  }, [searchQuery]);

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
                Self-Serve Pricing &amp; Engagement
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/engage"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#D4AF63]/50 hover:border-[#D4AF63] text-[#D4AF63] font-bold text-xs uppercase tracking-wider px-4 py-2.5 transition"
            >
              Engage Firm Counsel
            </Link>
            <Link
              href="/documents"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider px-4 py-2.5 transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Document Studio
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-[#080E1A] text-white border-b border-white/10 py-14 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,175,99,0.16),transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF63]">
              Self-Serve Legal Document Studio
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.06]">
              Instant Self-Serve Document Pricing
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Generate Texas-tailored editable Word (.doc) and print-ready (.pdf) legal instruments immediately online. Need attorney review, custom drafting, entity formation, real estate, estate planning, probate, or ongoing counsel? Receive an automated scope and fee proposal tailored to your exact use case when committing to engage our firm.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search self-serve NDAs, LLCs, leases, wills, deeds..."
                className="w-full rounded-full bg-[#0F1829] border border-white/20 pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:border-[#D4AF63] focus:outline-none"
              />
            </div>

            <Link
              href="/engage"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-[#D4AF63]/40 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 transition"
            >
              Ready to Retain Counsel? Start Engagement Quote
              <ArrowRight className="w-4 h-4 text-[#D4AF63]" />
            </Link>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        {/* SECTION 1: PUBLIC SELF-SERVE DOCUMENT PRICING */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7632] mb-2">
                <Sparkles className="w-4 h-4" />
                Self-Serve Document Catalog
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1324]">
                Self-Serve Legal Documents
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
                Delivered immediately as editable Word (.doc) and print-ready (.pdf) files. 100% of any self-serve fee credits automatically if you upgrade to full firm representation within 14 days.
              </p>
            </div>
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-5 py-3 shrink-0 transition"
            >
              Open Document Studio
              <ArrowRight className="w-4 h-4 text-[#D4AF63]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSelfServe.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl bg-white border border-stone-200/90 p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7632]">
                      {doc.category}
                    </span>
                    <span className="text-xl font-bold text-[#0B1324]">
                      ${doc.price}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B1324] leading-snug">
                    {doc.name}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {doc.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/engage?track=${doc.engageTrack}`}
                    className="text-[11px] font-semibold text-slate-500 hover:text-[#9A7632]"
                  >
                    Need Attorney Counsel?
                  </Link>
                  <Link
                    href={`/documents?service=${doc.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#080E1A] hover:text-[#9A7632]"
                  >
                    Create Self-Serve
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Self-Serve Business Pass Banner */}
          <div className="rounded-3xl bg-[#080E1A] text-white p-7 sm:p-9 border border-[#D4AF63]/35 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF63]">
                Unlimited Self-Serve Business &amp; Contract Pass
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold">
                {SELF_SERVE_MEMBERSHIP.name} — ${SELF_SERVE_MEMBERSHIP.monthlyPrice}/mo or ${SELF_SERVE_MEMBERSHIP.annualPrice}/yr
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {SELF_SERVE_MEMBERSHIP.description}
              </p>
              <div className="pt-2 flex flex-wrap gap-3 text-xs text-slate-300">
                {DOCUMENT_ADDONS.map((a) => (
                  <span
                    key={a.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF63]" />
                    {a.name}: <strong className="text-white">+${a.amount}</strong>
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href="/documents"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition"
              >
                Start Self-Serve Order
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 2: GATED CUSTOM ATTORNEY ENGAGEMENT (NO PUBLIC RATES SHOWN) */}
        <section className="space-y-8 pt-4 border-t border-stone-200">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7632]">
              <ShieldCheck className="w-4 h-4" />
              Tailored Attorney Representation
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1324]">
              Retaining Egosa Legal PLLC for Attorney-Led Matters
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Because every business, property, estate, and dispute matter carries distinct legal scope, attorney representation fees are presented privately through our automated Engagement Scope Matcher once you select your specific use case and confirm your preliminary conflict-check details—so you can review and agree to exact flat-fee or retainer terms before proceeding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PUBLIC_ENGAGEMENT_PRACTICE_TRACKS.map((track) => (
              <div
                key={track.id}
                className="rounded-3xl bg-white border border-stone-200/90 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-2xs"
              >
                <div className="space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7632]">
                    {track.category}
                  </span>
                  <h3 className="font-editorial text-2xl font-semibold text-[#0B1324]">
                    {track.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {track.summary}
                  </p>
                  <ul className="space-y-1.5 pt-1">
                    {track.highlights.map((h) => (
                      <li
                        key={h}
                        className="text-xs text-slate-700 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#9A7632] shrink-0" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Tailored Automated Scope &amp; Fee Proposal
                  </span>
                  <Link
                    href={`/engage?track=${track.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] text-xs font-bold px-4 py-2 transition"
                  >
                    Configure &amp; View Quote
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#060A12] text-slate-400 border-t border-white/10 py-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} Egosa Legal PLLC • San Antonio, Texas •{" "}
            <a
              href="mailto:contact@egosalegal.com"
              className="text-[#D4AF63] underline"
            >
              contact@egosalegal.com
            </a>
          </p>
          <div className="flex items-center gap-5">
            <Link href="/documents" className="hover:text-white">
              Self-Serve Documents
            </Link>
            <Link href="/engage" className="hover:text-white">
              Engage Counsel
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
