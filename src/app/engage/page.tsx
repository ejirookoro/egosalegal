"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileCheck2,
  Printer,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import BookingModal from "@/components/BookingModal";

interface ScenarioItem {
  id: string;
  label: string;
  scopeHint: string;
}

interface UseCaseTrack {
  trackId: string;
  trackLabel: string;
  scenarios: ScenarioItem[];
}

interface ProposalPayload {
  quoteToken: string;
  scenarioId: string;
  trackId: string;
  serviceTitle: string;
  billingBasis: string;
  baseFee: number;
  rushRequested: boolean;
  rushSurcharge: number;
  selfServeCreditApplied: number;
  creditedOrderId?: string;
  finalAgreedFee: number;
  deliverables: string;
  turnaroundAndRevisions: string;
  statutoryPassThroughNote: string;
  scopeSummary: string;
}

interface AcceptedCommitment {
  id: string;
  createdAt: string;
  serviceTitle: string;
  billingBasis: string;
  agreedFee: number;
  clientName: string;
  clientEmail: string;
  status: string;
}

function EngageFlowContent() {
  const searchParams = useSearchParams();
  const initialTrack = searchParams.get("track") || "";
  const initialOrderId = searchParams.get("orderId") || "";

  const [tracks, setTracks] = useState<UseCaseTrack[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedTrackId, setSelectedTrackId] = useState<string>("");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("");
  const [rushRequested, setRushRequested] = useState(false);
  const [selfServeOrderId, setSelfServeOrderId] = useState(initialOrderId);

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [opposingParty, setOpposingParty] = useState("");
  const [stateVal, setStateVal] = useState("Texas");
  const [matterSummary, setMatterSummary] = useState("");

  const [proposal, setProposal] = useState<ProposalPayload | null>(null);
  const [agreedToScopeAndFee, setAgreedToScopeAndFee] = useState(false);
  const [electronicSignature, setElectronicSignature] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmed, setConfirmed] = useState<{
    commitment: AcceptedCommitment;
    summaryUrl: string;
  } | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    fetch("/api/engagement")
      .then((r) => r.json())
      .then((data) => {
        const list: UseCaseTrack[] = Array.isArray(data?.scenarios)
          ? data.scenarios
          : [];
        setTracks(list);
        if (list.length > 0) {
          const matchedTrack =
            list.find((t) => t.trackId === initialTrack) || list[0];
          setSelectedTrackId(matchedTrack.trackId);
          setSelectedScenarioId(matchedTrack.scenarios[0]?.id || "");
        }
      })
      .finally(() => setLoadingMeta(false));
  }, [initialTrack]);

  const activeTrack = useMemo(
    () => tracks.find((t) => t.trackId === selectedTrackId) || tracks[0],
    [tracks, selectedTrackId]
  );

  const handleSelectTrack = (tid: string) => {
    setSelectedTrackId(tid);
    const found = tracks.find((t) => t.trackId === tid);
    if (found && found.scenarios.length > 0) {
      setSelectedScenarioId(found.scenarios[0].id);
    }
  };

  const requestProposalQuote = async (overrideRush?: boolean) => {
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quote",
          scenarioId: selectedScenarioId,
          clientName,
          clientEmail,
          clientPhone,
          businessName,
          opposingParty,
          state: stateVal,
          matterSummary,
          rushRequested: overrideRush !== undefined ? overrideRush : rushRequested,
          selfServeOrderId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Unable to evaluate scope proposal.");
        return;
      }
      setProposal(data.proposal as ProposalPayload);
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("Connection error while generating your scope proposal.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal) return;
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          scenarioId: proposal.scenarioId,
          clientName,
          clientEmail,
          clientPhone,
          businessName,
          opposingParty,
          state: stateVal,
          matterSummary,
          rushRequested: proposal.rushRequested,
          selfServeOrderId,
          quoteToken: proposal.quoteToken,
          agreedToScopeAndFee,
          electronicSignature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.proposal) setProposal(data.proposal);
        setErrorMsg(data?.error || "Unable to record fee acceptance.");
        return;
      }

      setConfirmed({
        commitment: data.commitment,
        summaryUrl: data.summaryUrl,
      });
      setStep(4);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("Network error while confirming your engagement.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMeta) {
    return (
      <div className="py-20 text-center text-sm text-slate-500">
        Loading Engagement Scope Matcher...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Progress Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { n: 1, label: "1. Matter & Use Case" },
          { n: 2, label: "2. Conflict Check Info" },
          { n: 3, label: "3. Scope & Fee Review" },
          { n: 4, label: "4. Confirmed Onboarding" },
        ].map((item) => {
          const active = step === item.n;
          const done = step > item.n;
          return (
            <div
              key={item.n}
              className={`rounded-2xl px-4 py-3 text-xs font-bold border transition ${
                active
                  ? "bg-[#080E1A] text-[#D4AF63] border-[#080E1A] shadow-sm"
                  : done
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-white text-slate-400 border-stone-200"
              }`}
            >
              {item.label}
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-5 py-3.5 text-xs font-semibold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* STEP 1: MATTER TRACK & SPECIFIC USE CASE */}
      {step === 1 && activeTrack && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-3xl bg-white border border-stone-200 p-6 shadow-2xs space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A7632]">
              Select Practice Category
            </p>
            <div className="space-y-2">
              {tracks.map((t) => {
                const active = t.trackId === activeTrack.trackId;
                return (
                  <button
                    key={t.trackId}
                    type="button"
                    onClick={() => handleSelectTrack(t.trackId)}
                    className={`w-full text-left rounded-xl px-4 py-3 text-xs font-bold border transition cursor-pointer ${
                      active
                        ? "bg-[#080E1A] text-[#D4AF63] border-[#080E1A]"
                        : "bg-[#FAF8F5] text-slate-700 border-stone-200 hover:border-[#C29B53]"
                    }`}
                  >
                    {t.trackLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7632]">
                Step 1 • Match Your Specific Legal Use Case
              </span>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324] mt-1">
                {activeTrack.trackLabel}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Select the option that best fits your matter so our system can prepare your exact scope and fee proposal.
              </p>
            </div>

            <div className="space-y-3">
              {activeTrack.scenarios.map((sc) => {
                const checked = sc.id === selectedScenarioId;
                return (
                  <label
                    key={sc.id}
                    className={`block rounded-2xl border p-4 cursor-pointer transition ${
                      checked
                        ? "bg-[#FAF3E6]/70 border-[#C29B53] ring-1 ring-[#C29B53]/40"
                        : "bg-[#FAF8F5] border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="scenario"
                        checked={checked}
                        onChange={() => setSelectedScenarioId(sc.id)}
                        className="mt-1 h-4 w-4 accent-[#080E1A]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#0B1324]">
                          {sc.label}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {sc.scopeHint}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-stone-100">
              <label className="rounded-xl bg-[#FAF8F5] border border-stone-200 p-3.5 flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rushRequested}
                  onChange={(e) => setRushRequested(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#080E1A]"
                />
                <span className="text-xs text-slate-700">
                  <strong className="text-[#0B1324] block">
                    Need Expedited 24–48hr Turnaround?
                  </strong>
                  Prioritizes attorney review or drafting ahead of standard queue.
                </span>
              </label>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  14-Day Self-Serve Order ID (Optional Auto-Credit)
                </label>
                <input
                  value={selfServeOrderId}
                  onChange={(e) => setSelfServeOrderId(e.target.value)}
                  placeholder="e.g. doc_... (or matched by email)"
                  className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition cursor-pointer"
              >
                Continue to Conflict-Check Details
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: CLIENT & CONFLICT-CHECK GATE */}
      {step === 2 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void requestProposalQuote();
          }}
          className="max-w-3xl mx-auto rounded-3xl bg-white border border-stone-200 p-6 sm:p-10 shadow-2xs space-y-6"
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7632]">
                Step 2 • Prospective Client &amp; Conflict-Check Gate
              </span>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324] mt-1">
                Verify Your Engagement Details
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                We collect preliminary party information for ethical conflict-of-interest screening and automatically check your email for any eligible 14-day self-serve upgrade credits.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-bold text-[#9A7632] hover:underline shrink-0 cursor-pointer"
            >
              ← Change Use Case
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Your Full Legal Name *
              </label>
              <input
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Jordan Reyes"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="jordan@company.com"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Phone Number *
              </label>
              <input
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="(210) 555-0199"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                State / Jurisdiction *
              </label>
              <input
                required
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                placeholder="Texas"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Business / Entity Name (If Applicable)
              </label>
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Alamo Ridge Holdings LLC"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Counterparty / Opposing Party (Conflict Check)
              </label>
              <input
                value={opposingParty}
                onChange={(e) => setOpposingParty(e.target.value)}
                placeholder="Enter other party name, or N/A"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Brief Overview of Your Goals &amp; Timeline
            </label>
            <textarea
              rows={3}
              value={matterSummary}
              onChange={(e) => setMatterSummary(e.target.value)}
              placeholder="Share key transaction goals or target dates (do not include SSNs or privileged secrets prior to conflict clearance)..."
              className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-stone-300 px-5 py-3 text-xs font-bold text-slate-700 cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 disabled:opacity-50 text-[#080E1A] font-bold text-xs uppercase tracking-wider px-7 py-3.5 transition cursor-pointer"
            >
              {submitting
                ? "Calculating Tailored Scope & Fee..."
                : "Generate My Tailored Scope & Fee Proposal →"}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: TAILORED AUTOMATED FEE PROPOSAL & CLIENT AGREEMENT */}
      {step === 3 && proposal && (
        <form
          onSubmit={handleAcceptProposal}
          className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9A7632]">
                <Sparkles className="w-4 h-4" />
                Tailored Engagement Proposal
              </span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-bold text-slate-500 hover:text-[#0B1324] cursor-pointer"
              >
                Adjust Use Case
              </button>
            </div>

            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324]">
                {proposal.serviceTitle}
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {proposal.scopeSummary}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 space-y-3 text-xs">
              <div>
                <span className="font-bold text-[#0B1324] uppercase tracking-wider block">
                  Included Deliverables
                </span>
                <span className="text-slate-700">{proposal.deliverables}</span>
              </div>
              <div>
                <span className="font-bold text-[#0B1324] uppercase tracking-wider block">
                  Turnaround &amp; Revision Scope
                </span>
                <span className="text-slate-700">
                  {proposal.turnaroundAndRevisions}
                </span>
              </div>
              <div>
                <span className="font-bold text-[#0B1324] uppercase tracking-wider block">
                  Statutory Pass-Through &amp; Out-of-Scope Guardrail
                </span>
                <span className="text-slate-600">
                  {proposal.statutoryPassThroughNote}
                </span>
              </div>
            </div>

            {proposal.billingBasis !== "Monthly Retainer" && (
              <label className="rounded-2xl border border-stone-200 p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-[#C29B53]">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={proposal.rushRequested}
                    onChange={(e) => {
                      const nextRush = e.target.checked;
                      setRushRequested(nextRush);
                      void requestProposalQuote(nextRush);
                    }}
                    className="h-4 w-4 accent-[#080E1A]"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    Include Expedited 24–48 Business Hour Priority Turnaround
                  </span>
                </div>
                <span className="text-xs font-bold text-[#9A7632]">+30%</span>
              </label>
            )}
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#080E1A] text-white p-6 sm:p-7 border border-[#D4AF63]/40 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF63]">
                Scope &amp; Fee Acceptance
              </span>
              <Scale className="w-4 h-4 text-[#D4AF63]" />
            </div>

            <div className="space-y-2.5 text-xs border-y border-white/10 py-4">
              <div className="flex justify-between">
                <span className="text-slate-300">
                  Proposed {proposal.billingBasis}
                </span>
                <span className="font-semibold text-white">
                  ${proposal.baseFee.toLocaleString()}
                </span>
              </div>

              {proposal.rushRequested && proposal.rushSurcharge > 0 && (
                <div className="flex justify-between text-amber-300">
                  <span>+ Expedited 24–48hr Priority</span>
                  <span className="font-semibold">
                    +${proposal.rushSurcharge.toLocaleString()}
                  </span>
                </div>
              )}

              {proposal.selfServeCreditApplied > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>
                    − 14-Day Self-Serve Credit ({proposal.creditedOrderId})
                  </span>
                  <span className="font-semibold">
                    −${proposal.selfServeCreditApplied.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-300">
                Agreed Firm Fee
              </span>
              <span className="text-3xl font-bold text-[#D4AF63]">
                ${proposal.finalAgreedFee.toLocaleString()}{" "}
                <span className="text-xs font-normal text-slate-400">
                  {proposal.billingBasis === "Monthly Retainer" ? "/ mo" : "USD"}
                </span>
              </span>
            </div>

            <label className="flex items-start gap-2.5 text-[11px] text-slate-300 cursor-pointer leading-relaxed">
              <input
                type="checkbox"
                required
                checked={agreedToScopeAndFee}
                onChange={(e) => setAgreedToScopeAndFee(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#D4AF63]"
              />
              <span>
                I have reviewed and agree to the proposed scope and fee of{" "}
                <strong className="text-white">
                  ${proposal.finalAgreedFee.toLocaleString()}
                  {proposal.billingBasis === "Monthly Retainer" ? "/mo" : ""}
                </strong>{" "}
                for my matter, subject to conflict-of-interest clearance and execution of Egosa Legal PLLC&apos;s formal Engagement Agreement.
              </span>
            </label>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                Type Your Full Name to Acknowledge &amp; Agree *
              </label>
              <input
                required
                value={electronicSignature}
                onChange={(e) => setElectronicSignature(e.target.value)}
                placeholder={clientName || "Full Legal Name"}
                className="w-full rounded-xl bg-[#0F1829] border border-white/20 px-3.5 py-2.5 text-sm text-white font-serif italic focus:border-[#D4AF63] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 disabled:opacity-50 text-[#080E1A] font-bold py-3.5 px-6 text-xs uppercase tracking-wider transition shadow-lg cursor-pointer"
            >
              {submitting
                ? "Recording Fee Acceptance..."
                : "Agree to Fee & Proceed with Engagement →"}
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: CONFIRMED ENGAGEMENT COMMITMENT */}
      {step === 4 && confirmed && (
        <div className="max-w-3xl mx-auto rounded-3xl bg-[#080E1A] text-white p-8 sm:p-10 border border-[#D4AF63]/40 shadow-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <CheckCircle2 className="w-4 h-4" />
            Scope &amp; Fee Acceptance Recorded
          </div>

          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">
              Thank You, {confirmed.commitment.clientName}
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
              Your agreement to{" "}
              <strong className="text-white">
                {confirmed.commitment.serviceTitle}
              </strong>{" "}
              (
              <strong className="text-[#D4AF63]">
                ${confirmed.commitment.agreedFee.toLocaleString()}{" "}
                {confirmed.commitment.billingBasis === "Monthly Retainer"
                  ? "/ month"
                  : "USD"}
              </strong>
              ) has been logged for priority conflict clearance with Egosa Legal PLLC (Reference:{" "}
              <code className="text-[#D4AF63]">{confirmed.commitment.id}</code>).
            </p>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-xs text-slate-300 space-y-2">
            <p className="font-bold text-white flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4 text-[#D4AF63]" />
              Immediate Next Steps
            </p>
            <p>
              1. Our attorneys verify ethical conflict-of-interest clearance and dispatch your formal written Engagement Agreement &amp; secure payment link to{" "}
              <strong className="text-white">{confirmed.commitment.clientEmail}</strong>.
            </p>
            <p>
              2. You may optionally reserve your onboarding strategy call right now or download your signed Scope &amp; Fee Acceptance Summary below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider px-6 py-3.5 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              Schedule Onboarding Call
            </button>
            <a
              href={confirmed.summaryUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5"
            >
              <Printer className="w-4 h-4 text-[#D4AF63]" />
              Print / Save PDF Summary
            </a>
            <Link
              href="/portal?role=client"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF63] hover:underline px-3 py-2"
            >
              Open Client Portal →
            </Link>
          </div>

          <BookingModal
            isOpen={bookingOpen}
            onClose={() => setBookingOpen(false)}
            escalated={true}
            prefilledIntake={{
              clientName,
              email: clientEmail,
              phone: clientPhone,
              state: stateVal,
              opposingParty,
              matterType: confirmed.commitment.serviceTitle,
              summary: `Confirmed Engagement (${confirmed.commitment.id}) — ${matterSummary}`,
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function EngageFirmPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#0B1324]">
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
                Client Engagement &amp; Scope Matcher
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              href="/documents"
              className="text-slate-300 hover:text-[#D4AF63] transition"
            >
              Self-Serve Studio
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 hover:border-[#D4AF63] px-4 py-2 text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF63]" />
              Self-Serve Pricing
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-[#080E1A] text-white border-b border-white/10 py-12 sm:py-14 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,99,0.14),transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl space-y-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-[#D4AF63]/35 px-3.5 py-1 text-xs font-medium text-[#D4AF63]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Tailored Automated Proposal • 100% 14-Day Self-Serve Credit Eligible
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight">
              Engage Egosa Legal PLLC Counsel
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Select your specific legal use case and complete a brief preliminary conflict check to view and confirm your tailored scope and engagement fee before proceeding.
            </p>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Suspense
          fallback={
            <div className="py-16 text-center text-sm text-slate-500">
              Loading...
            </div>
          }
        >
          <EngageFlowContent />
        </Suspense>
      </main>
    </div>
  );
}
