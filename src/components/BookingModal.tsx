"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Clock, ExternalLink, ShieldAlert, X } from "lucide-react";
import { IntakeData } from "@/lib/types";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingUrl: string;
  leadId?: string | null;
  sessionId?: string;
  prefilledIntake?: IntakeData;
  escalated?: boolean;
}

export default function BookingModal({
  isOpen,
  onClose,
  bookingUrl,
  leadId,
  sessionId,
  prefilledIntake,
  escalated,
}: BookingModalProps) {
  const [name, setName] = useState(prefilledIntake?.clientName || "");
  const [email, setEmail] = useState(prefilledIntake?.email || "");
  const [phone, setPhone] = useState(prefilledIntake?.phone || "");
  const [stateVal, setStateVal] = useState(prefilledIntake?.state || "");
  const [matterType, setMatterType] = useState(
    prefilledIntake?.matterType || "Business & LLC Formation"
  );
  const [slot, setSlot] = useState(
    prefilledIntake?.preferredConsultationTime || "Next Available Morning (9:00 AM – 12:00 PM)"
  );
  const [summary, setSummary] = useState(prefilledIntake?.summary || "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  React.useEffect(() => {
    if (prefilledIntake) {
      if (prefilledIntake.clientName) setName(prefilledIntake.clientName);
      if (prefilledIntake.email) setEmail(prefilledIntake.email);
      if (prefilledIntake.phone) setPhone(prefilledIntake.phone);
      if (prefilledIntake.state) setStateVal(prefilledIntake.state);
      if (prefilledIntake.matterType) setMatterType(prefilledIntake.matterType);
      if (prefilledIntake.preferredConsultationTime)
        setSlot(prefilledIntake.preferredConsultationTime);
      if (prefilledIntake.summary) setSummary(prefilledIntake.summary);
    }
  }, [prefilledIntake]);

  if (!isOpen) return null;

  const handleOpenExternalCalendar = async () => {
    if (leadId) {
      await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultationClicked: true,
          status: "Consultation Scheduled",
        }),
      }).catch(() => {});
    }
    window.open(bookingUrl, "_blank", "noopener,noreferrer");
  };

  const handleQuickRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (leadId) {
        await fetch(`/api/leads/${leadId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            forwarded: true,
            consultationClicked: true,
            status: "Consultation Scheduled",
            intake: {
              clientName: name,
              email,
              phone,
              state: stateVal,
              matterType,
              preferredConsultationTime: slot,
              summary,
            },
          }),
        });
      } else {
        await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            forwarded: true,
            consultationClicked: true,
            intake: {
              clientName: name,
              email,
              phone,
              state: stateVal,
              matterType,
              preferredConsultationTime: slot,
              urgency: escalated ? "Urgent — Escalated Consultation" : "Consultation Requested",
              preferredContactMethod: phone ? "Phone / Email" : "Email",
              summary: summary || "Direct consultation booking request via website.",
            },
          }),
        });
      }
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-[#080E1A] px-6 py-5 text-white flex items-start justify-between border-b border-[#D4AF63]/30">
          <div>
            <div className="flex items-center gap-2 text-[#D4AF63] text-xs font-semibold uppercase tracking-[0.16em] mb-1">
              <Calendar className="w-4 h-4" />
              Egosa Legal PLLC • By Appointment
            </div>
            <h3 className="font-editorial text-2xl font-semibold">
              Schedule Your Legal Consultation
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          {escalated && (
            <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 flex items-start gap-3 text-sm text-amber-950">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Priority Attorney Review Flagged</p>
                <p className="text-xs text-amber-800 mt-0.5">
                  Your matter has been marked high priority so an attorney at Egosa Legal PLLC can review time-sensitive details promptly.
                </p>
              </div>
            </div>
          )}

          {/* Live Calendar Link Banner */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Book Instantly on Our Live Calendar
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Pick an exact date &amp; time slot directly via our online scheduling calendar.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenExternalCalendar}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm px-4 py-2.5 transition shrink-0 cursor-pointer"
            >
              Open Calendar
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          <div className="relative flex items-center py-1 mb-5">
            <div className="grow border-t border-slate-200" />
            <span className="shrink mx-3 text-xs uppercase tracking-wider text-slate-400 font-medium">
              Or Request a Consultation Callback
            </span>
            <div className="grow border-t border-slate-200" />
          </div>

          {submitted ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-semibold text-slate-900">
                Consultation Request Received
              </h4>
              <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                Thank you, {name || "valued visitor"}. Your intake details have been logged for Egosa Legal PLLC. A member of our firm will reach out to confirm your consultation.
              </p>
              <p className="text-[11px] text-slate-400 mt-4">
                Submitting an intake or consultation request does not create an attorney-client relationship until a formal engagement agreement is signed.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="mt-5 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 transition cursor-pointer"
              >
                Return to Website
              </button>
            </div>
          ) : (
            <form onSubmit={handleQuickRequest} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@company.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    State *
                  </label>
                  <input
                    required
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    placeholder="e.g., Texas"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Practice Area
                  </label>
                  <select
                    value={matterType}
                    onChange={(e) => setMatterType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-slate-900 focus:outline-none"
                  >
                    <option>Business &amp; LLC Formation</option>
                    <option>Contracts &amp; Agreements</option>
                    <option>Commercial Transactions</option>
                    <option>Asset Protection</option>
                    <option>Real Estate Matters</option>
                    <option>Estate Planning</option>
                    <option>Probate</option>
                    <option>Business / Civil Dispute</option>
                    <option>Personal Legal Matters</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Preferred Consultation Window
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      value={slot}
                      onChange={(e) => setSlot(e.target.value)}
                      placeholder="e.g., Weekday mornings"
                      className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Brief Overview of Your Legal Matter
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="How can Egosa Legal PLLC assist you?"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Submitting this form does not establish an attorney-client relationship. Please avoid sharing confidential or privileged specifics until conflict checks are completed.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-2.5 text-sm transition cursor-pointer"
              >
                {submitting ? "Submitting Request..." : "Confirm Consultation Request"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
