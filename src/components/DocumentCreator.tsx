"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  FileCheck2,
  FileText,
  Printer,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  calculateDocumentOrderPricing,
  DOCUMENT_ADDONS,
  SELF_SERVE_DOCUMENTS,
  SELF_SERVE_MEMBERSHIP,
  SelfServeCategory,
  SelfServeDocumentItem,
} from "@/lib/pricing-data";

const CATEGORIES: ("All" | SelfServeCategory)[] = [
  "All",
  "Commercial Contracts",
  "Business & Entity",
  "Real Estate & Property",
  "Estate Planning & Personal",
  "Notices & Pre-Litigation",
];

interface GeneratedOrderResult {
  order: {
    id: string;
    createdAt: string;
    serviceId: string;
    serviceName: string;
    category: string;
    clientName: string;
    clientEmail: string;
    basePrice: number;
    totalPrice: number;
    addOnsBreakdown: { id: string; name: string; price: number }[];
    membershipFee: number;
    membershipPlan: "none" | "monthly" | "annual";
    status: string;
    documentTitle: string;
    documentBody: string;
  };
  wordDownloadUrl: string;
  printPdfUrl: string;
}

interface DocumentCreatorProps {
  initialServiceId?: string;
}

export default function DocumentCreator({ initialServiceId }: DocumentCreatorProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | SelfServeCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId && SELF_SERVE_DOCUMENTS.some((d) => d.id === initialServiceId)
      ? initialServiceId
      : SELF_SERVE_DOCUMENTS[0].id
  );

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [membershipPlan, setMembershipPlan] = useState<"none" | "monthly" | "annual">("none");
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<GeneratedOrderResult | null>(null);

  useEffect(() => {
    if (initialServiceId && SELF_SERVE_DOCUMENTS.some((d) => d.id === initialServiceId)) {
      setSelectedServiceId(initialServiceId);
    }
  }, [initialServiceId]);

  const activeDoc: SelfServeDocumentItem = useMemo(
    () =>
      SELF_SERVE_DOCUMENTS.find((d) => d.id === selectedServiceId) ||
      SELF_SERVE_DOCUMENTS[0],
    [selectedServiceId]
  );

  // Initialize default select options whenever activeDoc changes
  useEffect(() => {
    setInputs((prev) => {
      const next = { ...prev };
      for (const f of activeDoc.fields) {
        if (f.type === "select" && f.options?.length && !next[f.key]) {
          next[f.key] = f.options[0];
        }
      }
      return next;
    });
    // Strip tx_sos_filing if switching to a non-entity document
    if (!activeDoc.supportsTxSosFiling) {
      setSelectedAddOns((prev) => prev.filter((id) => id !== "tx_sos_filing"));
    }
  }, [activeDoc]);

  const filteredDocs = useMemo(() => {
    return SELF_SERVE_DOCUMENTS.filter((doc) => {
      if (selectedCategory !== "All" && doc.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${doc.name} ${doc.category} ${doc.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  const pricing = useMemo(
    () =>
      calculateDocumentOrderPricing({
        serviceId: activeDoc.id,
        selectedAddOnIds: selectedAddOns,
        includeMembership: membershipPlan,
      }),
    [activeDoc.id, selectedAddOns, membershipPlan]
  );

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGenerateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!agreedTerms) {
      setErrorMsg(
        "Please acknowledge the self-serve document terms before completing your order."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: activeDoc.id,
          clientName,
          clientEmail,
          clientPhone,
          selectedAddOnIds: selectedAddOns,
          includeMembership: membershipPlan,
          inputs,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to complete document creation.");
        return;
      }

      setResult(data as GeneratedOrderResult);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("A network error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartAnother = () => {
    setResult(null);
    setErrorMsg("");
  };

  if (result) {
    return (
      <div className="space-y-8">
        {/* Confirmation & Receipt Banner */}
        <div className="rounded-3xl bg-[#080E1A] text-white p-7 sm:p-10 border border-[#D4AF63]/40 shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Order Completed • Ready for Download
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
                {result.order.documentTitle}
              </h2>
              <p className="text-sm text-slate-300">
                Order Reference: <span className="font-mono text-[#D4AF63]">{result.order.id}</span> • Prepared for{" "}
                <strong className="text-white">{result.order.clientName}</strong> ({result.order.clientEmail})
              </p>
              {result.order.status === "Attorney Review Requested" && (
                <p className="text-xs text-[#D4AF63] pt-1">
                  ✓ Queued with Egosa Legal PLLC counsel for Attorney Review &amp; Written Sign-Off Memo.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={result.wordDownloadUrl}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition shadow-lg"
              >
                <Download className="w-4 h-4" />
                Download Editable Word (.doc)
              </a>
              <a
                href={result.printPdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5 transition"
              >
                <Printer className="w-4 h-4 text-[#D4AF63]" />
                Open Print / Save PDF
              </a>
              <Link
                href={`/engage?track=attorney_review_upgrade&orderId=${encodeURIComponent(
                  result.order.id
                )}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#D4AF63]/50 hover:border-[#D4AF63] text-[#D4AF63] font-bold text-xs uppercase tracking-wider px-5 py-3.5 transition"
              >
                Add Attorney Review or Upgrade →
              </Link>
            </div>
          </div>

          {/* Itemized Automated Billing Receipt */}
          <div className="mt-6 pt-6 border-t border-white/15 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl bg-white/5 p-4 border border-white/10">
              <span className="text-slate-400 uppercase tracking-wider block mb-1">
                Base Document Charge
              </span>
              <span className="text-base font-bold text-white">
                ${result.order.basePrice.toFixed(2)}
              </span>
              {result.order.membershipPlan !== "none" && result.order.basePrice === 0 && (
                <span className="text-emerald-300 block mt-0.5">
                  Included in Business Document Pass
                </span>
              )}
            </div>
            <div className="rounded-xl bg-white/5 p-4 border border-white/10">
              <span className="text-slate-400 uppercase tracking-wider block mb-1">
                Selected Add-Ons &amp; Pass
              </span>
              <span className="text-sm font-semibold text-slate-200">
                {result.order.addOnsBreakdown.length === 0 && result.order.membershipFee === 0
                  ? "None selected"
                  : [
                      ...result.order.addOnsBreakdown.map(
                        (a) => `${a.name} ($${a.price})`
                      ),
                      ...(result.order.membershipFee > 0
                        ? [`Business Document Pass ($${result.order.membershipFee})`]
                        : []),
                    ].join(" • ")}
              </span>
            </div>
            <div className="rounded-xl bg-[#D4AF63]/15 p-4 border border-[#D4AF63]/35">
              <span className="text-[#D4AF63] uppercase tracking-wider font-bold block mb-1">
                Total Automated Charge
              </span>
              <span className="text-xl font-bold text-white">
                ${result.order.totalPrice.toFixed(2)} USD
              </span>
              <span className="text-[11px] text-slate-300 block mt-0.5">
                100% eligible for 14-day upgrade credit toward full counsel
              </span>
            </div>
          </div>
        </div>

        {/* Live Document Folio Preview */}
        <div className="rounded-3xl bg-white border border-stone-200 shadow-sm overflow-hidden">
          <div className="bg-stone-100 border-b border-stone-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#9A7632]" />
              Generated Texas Legal Instrument Preview
            </span>
            <button
              type="button"
              onClick={handleStartAnother}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1324] hover:text-[#9A7632] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Create Another Legal Document
            </button>
          </div>
          <div className="p-6 sm:p-10 max-h-[620px] overflow-y-auto bg-[#FAF8F5]/50">
            <div className="max-w-3xl mx-auto bg-white border border-stone-200 rounded-xl p-8 sm:p-12 shadow-2xs font-serif text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {result.order.documentBody}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Category Pills + Search Filter */}
      <div className="rounded-2xl bg-white border border-stone-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#080E1A] text-[#D4AF63]"
                      : "bg-[#FAF8F5] text-slate-700 border border-stone-200 hover:border-[#C29B53]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search NDAs, LLCs, leases, wills..."
              className="w-full rounded-full bg-[#FAF8F5] border border-stone-200 pl-9 pr-4 py-2 text-xs text-slate-800 focus:border-[#080E1A] focus:outline-none"
            />
          </div>
        </div>

        {/* Document Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1 chat-scroll">
          {filteredDocs.map((doc) => {
            const selected = doc.id === activeDoc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedServiceId(doc.id)}
                className={`text-left rounded-2xl p-4 border transition cursor-pointer flex flex-col justify-between gap-2 ${
                  selected
                    ? "bg-[#080E1A] text-white border-[#080E1A] shadow-md"
                    : "bg-[#FAF8F5]/70 hover:bg-white text-[#0B1324] border-stone-200 hover:border-[#C29B53]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        selected ? "text-[#D4AF63]" : "text-[#9A7632]"
                      }`}
                    >
                      {doc.category}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        selected ? "text-[#D4AF63]" : "text-[#0B1324]"
                      }`}
                    >
                      ${doc.price}
                    </span>
                  </div>
                  <p className="text-sm font-bold leading-snug">{doc.name}</p>
                </div>
                <p
                  className={`text-[11px] line-clamp-2 ${
                    selected ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {doc.deliverables}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Guided Builder + Automated Billing Checkout */}
      <form
        onSubmit={handleGenerateOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Column: Selected Document Details + Tailored Questionnaire */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white border border-stone-200/90 p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="border-b border-stone-100 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E6] border border-[#D4AF63]/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9A7632]">
                  <FileText className="w-3.5 h-3.5" />
                  {activeDoc.category}
                </span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                  {activeDoc.turnaround} • {activeDoc.deliverables}
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324]">
                {activeDoc.name}
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {activeDoc.description}
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activeDoc.includedHighlights.map((hl) => (
                  <div
                    key={hl}
                    className="rounded-xl bg-[#FAF8F5] border border-stone-200/80 px-3 py-2 text-xs text-slate-700 flex items-start gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5 text-[#9A7632] shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 1: Document Specifics */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A7632]">
                Step 1 • Enter Your Document Specifics
              </h3>
              {activeDoc.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    {field.label} {field.required ? "*" : ""}
                  </label>
                  {field.type === "select" && field.options ? (
                    <select
                      value={inputs[field.key] || field.options[0]}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#080E1A] focus:outline-none"
                    >
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      rows={3}
                      required={field.required}
                      value={inputs[field.key] || ""}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#080E1A] focus:outline-none"
                    />
                  ) : (
                    <input
                      type={field.type || "text"}
                      required={field.required}
                      value={inputs[field.key] || ""}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#080E1A] focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Step 2: Ordering Client Contact Info */}
            <div className="pt-4 border-t border-stone-100 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A7632]">
                Step 2 • Your Delivery &amp; Receipt Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Jordan Reyes"
                    className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Email for Receipt &amp; Copy *
                  </label>
                  <input
                    required
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="jordan@company.com"
                    className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="(210) 555-0199"
                    className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Optional Legal Add-Ons + Automated Billing & Checkout */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-3xl bg-white border border-stone-200/90 p-6 shadow-2xs space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9A7632]">
                Step 3 • Optional Protection &amp; Filing Add-Ons
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Customize attorney oversight, expedited turnaround, or statutory state filing.
              </p>
            </div>

            <div className="space-y-2.5">
              {DOCUMENT_ADDONS.filter(
                (addon) => addon.id !== "tx_sos_filing" || activeDoc.supportsTxSosFiling
              ).map((addon) => {
                const checked = selectedAddOns.includes(addon.id);
                const computedPrice =
                  addon.pricingType === "percent"
                    ? Math.round(activeDoc.price * addon.amount)
                    : addon.amount;

                return (
                  <label
                    key={addon.id}
                    className={`block rounded-2xl border p-3.5 cursor-pointer transition ${
                      checked
                        ? "bg-[#FAF3E6]/70 border-[#C29B53] ring-1 ring-[#C29B53]/30"
                        : "bg-[#FAF8F5] border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddOn(addon.id)}
                        className="mt-1 h-4 w-4 accent-[#080E1A]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0B1324]">
                            {addon.name}
                          </span>
                          <span className="text-xs font-bold text-[#9A7632] shrink-0">
                            +${computedPrice}
                          </span>
                        </div>
                        {addon.badge && (
                          <span className="inline-block mt-0.5 rounded bg-[#080E1A] text-[#D4AF63] text-[10px] font-bold px-2 py-0.5">
                            {addon.badge}
                          </span>
                        )}
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {addon.description}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Optional Self-Serve Unlimited Business Pass */}
            <div className="pt-3 border-t border-stone-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#0B1324] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#9A7632]" />
                  {SELF_SERVE_MEMBERSHIP.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mb-2.5 leading-relaxed">
                {SELF_SERVE_MEMBERSHIP.description}
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(
                  [
                    { key: "none", label: "Single Doc" },
                    {
                      key: "monthly",
                      label: `$${SELF_SERVE_MEMBERSHIP.monthlyPrice}/mo Pass`,
                    },
                    {
                      key: "annual",
                      label: `$${SELF_SERVE_MEMBERSHIP.annualPrice}/yr Pass`,
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setMembershipPlan(opt.key)}
                    className={`rounded-xl py-2 px-2 font-bold border text-[11px] transition cursor-pointer ${
                      membershipPlan === opt.key
                        ? "bg-[#080E1A] text-[#D4AF63] border-[#080E1A]"
                        : "bg-white text-slate-700 border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Itemized Checkout & Order Summary Card */}
          <div className="rounded-3xl bg-[#080E1A] text-white p-6 sm:p-7 border border-[#D4AF63]/35 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF63] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4" />
                Automated Order Summary
              </span>
              <Scale className="w-4 h-4 text-[#D4AF63]" />
            </div>

            <div className="space-y-2 text-xs border-y border-white/10 py-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-300">{activeDoc.name}</span>
                <span className="font-semibold text-white shrink-0">
                  {pricing.basePrice === 0 && pricing.membershipApplied ? (
                    <span className="text-emerald-300">$0 (Covered by Pass)</span>
                  ) : (
                    `$${pricing.basePrice.toFixed(2)}`
                  )}
                </span>
              </div>

              {pricing.addOnsBreakdown.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 text-slate-300"
                >
                  <span>+ {item.name}</span>
                  <span className="font-semibold text-white shrink-0">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
              ))}

              {pricing.membershipFee > 0 && (
                <div className="flex items-center justify-between gap-3 text-emerald-300">
                  <span>
                    + {SELF_SERVE_MEMBERSHIP.name} ({membershipPlan})
                  </span>
                  <span className="font-semibold shrink-0">
                    ${pricing.membershipFee.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-300">Total Due</span>
              <span className="text-3xl font-bold text-[#D4AF63]">
                ${pricing.total.toFixed(2)}{" "}
                <span className="text-xs font-normal text-slate-400">USD</span>
              </span>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-[11px] text-slate-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4AF63] shrink-0 mt-0.5" />
              <span>
                <strong>14-Day 100% Upgrade Credit:</strong> Need licensed attorney review or full custom firm drafting? 100% of your self-serve fee credits automatically if you commit to engage counsel within 14 days.
              </span>
            </div>

            <label className="flex items-start gap-2.5 text-[11px] text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#D4AF63]"
              />
              <span>
                I understand self-serve document generation provides automated Texas legal forms based on my inputs and does not create an attorney-client relationship unless Attorney Review or written firm representation is engaged.
              </span>
            </label>

            {errorMsg && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 disabled:opacity-50 text-[#080E1A] font-bold py-3.5 px-6 text-xs uppercase tracking-wider transition shadow-lg cursor-pointer"
            >
              {submitting ? (
                "Preparing Your Texas Legal Document..."
              ) : (
                <>
                  Complete Order &amp; Generate Document (${pricing.total.toFixed(2)})
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              Prefer attorney-led drafting or review from the start?{" "}
              <Link
                href={`/engage?track=${activeDoc.engageTrack}`}
                className="text-[#D4AF63] underline"
              >
                Start Tailored Firm Engagement →
              </Link>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
