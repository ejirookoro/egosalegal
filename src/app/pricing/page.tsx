"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import BookingModal from "@/components/BookingModal";
import {
  DOCUMENT_ADDONS,
  FIRM_FEE_SCHEDULE_CATEGORIES,
  SELF_SERVE_DOCUMENTS,
  SELF_SERVE_MEMBERSHIP,
} from "@/lib/pricing-data";

export default function PricingPage() {
  const [activeMode, setActiveMode] = useState<"all" | "self-serve" | "attorney">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingMatter, setBookingMatter] = useState<string | null>(null);

  const filteredSelfServe = useMemo(() => {
    if (!searchQuery.trim()) return SELF_SERVE_DOCUMENTS;
    const q = searchQuery.toLowerCase();
    return SELF_SERVE_DOCUMENTS.filter((d) =>
      `${d.name} ${d.category} ${d.description}`.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return FIRM_FEE_SCHEDULE_CATEGORIES;
    const q = searchQuery.toLowerCase();
    return FIRM_FEE_SCHEDULE_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter((item) =>
        `${item.service} ${item.subArea} ${item.notes} ${cat.title}`
          .toLowerCase()
          .includes(q)
      ),
    })).filter((cat) => cat.items.length > 0);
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
                Transparent Fee Schedule
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/documents"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider px-4 py-2.5 transition"
            >
              <FileText className="w-3.5 h-3.5" />
              Self-Serve Documents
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
              San Antonio &amp; Texas Legal Fee Schedule
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.06]">
              Predictable Flat Fees &amp; Self-Serve Legal Documents
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              From instant self-serve Texas legal forms ($49–$299) to comprehensive attorney-drafted corporate, real estate, estate planning, probate, and outside general counsel engagements—every fee is transparent upfront.
            </p>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
            <div className="inline-flex flex-wrap rounded-full bg-white/10 p-1 border border-white/15">
              {(
                [
                  { id: "all", label: "Complete Schedule" },
                  { id: "self-serve", label: "Self-Serve Instant Docs" },
                  { id: "attorney", label: "Attorney-Led Practice Services" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMode(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    activeMode === tab.id
                      ? "bg-[#D4AF63] text-[#080E1A]"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any service, deed, trust, LLC, or contract..."
                className="w-full rounded-full bg-[#0F1829] border border-white/20 pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:border-[#D4AF63] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        {/* SECTION 1: SELF-SERVE DOCUMENT PORTAL */}
        {(activeMode === "all" || activeMode === "self-serve") && (
          <section className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#9A7632] mb-2">
                  <Sparkles className="w-4 h-4" />
                  Instant Automated Generation
                </span>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1324]">
                  Self-Serve Legal Document Creation
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
                  Delivered immediately as editable Word (.doc) and print-ready (.pdf) files. Add optional Attorney Review (+$195), or credit 100% of your fee toward full firm representation within 14 days.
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
                    <span className="text-[11px] text-slate-500">
                      Full Firm Draft: ${doc.attorneyDraftPrice.toLocaleString()}
                    </span>
                    <Link
                      href={`/documents?service=${doc.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#080E1A] hover:text-[#9A7632]"
                    >
                      Create Now
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Self-Serve Add-Ons & Business Pass Banner */}
            <div className="rounded-3xl bg-[#080E1A] text-white p-7 sm:p-9 border border-[#D4AF63]/35 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF63]">
                  Unlimited Business &amp; Contract Pass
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
                      {a.name}:{" "}
                      <strong className="text-white">
                        {a.pricingType === "percent"
                          ? `+${Math.round(a.amount * 100)}%`
                          : `+$${a.amount}`}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 flex lg:justify-end">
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
        )}

        {/* SECTION 2: FULL LAW-FIRM FLAT-FEE & RETAINER SCHEDULE */}
        {(activeMode === "all" || activeMode === "attorney") && (
          <section className="space-y-12">
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-3xl bg-white border border-stone-200/90 overflow-hidden shadow-2xs"
              >
                <div className="bg-[#080E1A] text-white px-6 sm:px-8 py-6 border-b border-[#D4AF63]/25">
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-white">
                    {cat.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-stone-100 text-[11px] font-bold uppercase tracking-wider text-slate-600 border-b border-stone-200">
                        <th className="py-3.5 px-6">Practice Area</th>
                        <th className="py-3.5 px-6">Service &amp; Scope</th>
                        <th className="py-3.5 px-6">Deliverable &amp; Turnaround</th>
                        <th className="py-3.5 px-6 text-right">Firm Fee</th>
                        <th className="py-3.5 px-6 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/80 text-sm">
                      {cat.items.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-[#FAF8F5]/80 transition"
                        >
                          <td className="py-4 px-6 align-top whitespace-nowrap">
                            <span className="text-xs font-bold text-[#9A7632] block">
                              {item.subArea}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {item.billingBasis}
                            </span>
                          </td>
                          <td className="py-4 px-6 align-top max-w-md">
                            <p className="font-bold text-[#0B1324]">
                              {item.service}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                              {item.notes}
                            </p>
                          </td>
                          <td className="py-4 px-6 align-top text-xs text-slate-600">
                            <p className="font-semibold text-slate-800">
                              {item.deliverable}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              {item.turnaroundOrScope}
                            </p>
                          </td>
                          <td className="py-4 px-6 align-top text-right whitespace-nowrap">
                            <span className="text-base font-bold text-[#0B1324]">
                              {item.priceDisplay}
                            </span>
                          </td>
                          <td className="py-4 px-6 align-top text-right whitespace-nowrap">
                            <div className="inline-flex flex-col items-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setBookingMatter(item.service)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] text-[11px] font-bold px-3.5 py-1.5 transition cursor-pointer"
                              >
                                <Calendar className="w-3 h-3" />
                                Engage Firm
                              </button>
                              {item.selfServeId && (
                                <Link
                                  href={`/documents?service=${item.selfServeId}`}
                                  className="text-[11px] font-semibold text-[#9A7632] hover:underline"
                                >
                                  Or Self-Serve →
                                </Link>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Fee Transparency & Statutory Pass-Through Guardrails */}
        <section className="rounded-2xl bg-white border border-stone-200 p-6 sm:p-8 text-xs text-slate-600 space-y-2 leading-relaxed">
          <p className="font-bold text-[#0B1324] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#9A7632]" />
            Fee Transparency, Statutory Filing Costs &amp; Engagement Policy
          </p>
          <p>
            All flat fees cover the specified drafting, review, or advisory scope. Government filing fees (such as the $300 Texas Secretary of State Certificate of Formation fee, county clerk real property recording fees, probate court filing fees, and USPTO trademark class fees) are separate statutory pass-through charges. Extended counterparty negotiations or contested litigation outside flat-fee scope bill at $300–$350/hr only after client authorization. Formal attorney representation begins upon conflict-of-interest clearance and a signed written engagement agreement with Egosa Legal PLLC (Principal Office: San Antonio, Texas • contact@egosalegal.com).
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#060A12] text-slate-400 border-t border-white/10 py-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} Egosa Legal PLLC • San Antonio, Texas •{" "}
            <a href="mailto:contact@egosalegal.com" className="text-[#D4AF63] underline">
              contact@egosalegal.com
            </a>
          </p>
          <div className="flex items-center gap-5">
            <Link href="/documents" className="hover:text-white">
              Self-Serve Documents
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

      <BookingModal
        isOpen={Boolean(bookingMatter)}
        onClose={() => setBookingMatter(null)}
        prefilledIntake={
          bookingMatter
            ? {
                matterType: bookingMatter,
                summary: `Interested in flat-fee / retainer service: ${bookingMatter}`,
              }
            : undefined
        }
      />
    </div>
  );
}
