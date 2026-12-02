"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  FileText,
  LogOut,
  Plus,
  Printer,
  Scale,
  Video,
} from "lucide-react";
import { AppointmentRecord } from "@/lib/types";

interface ClientOrderSummary {
  id: string;
  createdAt: string;
  serviceId: string;
  serviceName: string;
  category: string;
  totalPrice: number;
  addOns: string[];
  status: string;
  documentTitle: string;
  accessToken: string;
}

interface ClientEngagementSummary {
  id: string;
  createdAt: string;
  serviceTitle: string;
  billingBasis: string;
  agreedFee: number;
  status: string;
  deliverables: string;
  accessToken: string;
}

export default function ClientPortalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [orders, setOrders] = useState<ClientOrderSummary[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [engagements, setEngagements] = useState<ClientEngagementSummary[]>([]);

  useEffect(() => {
    fetch("/api/client/dashboard")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/portal?role=client");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        setDisplayName(data.displayName || "Client");
        setClientEmail(data.clientEmail || "");
        setOrders(Array.isArray(data.orders) ? data.orders : []);
        setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
        setEngagements(Array.isArray(data.engagements) ? data.engagements : []);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleSignOut = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/portal?role=client");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm text-slate-600">
        Loading your Client Portal...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#0B1324]">
      {/* Header */}
      <header className="bg-[#080E1A] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Website
            </Link>
            <div className="h-5 w-px bg-white/15" />
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#D4AF63] text-[#080E1A] flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold leading-none">
                  Egosa Legal PLLC • Client Portal
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Welcome, {displayName} ({clientEmail})
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/documents"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider px-4 py-2 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              New Legal Document
            </Link>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-rose-500/20 text-slate-200 hover:text-rose-200 text-xs font-semibold px-3.5 py-2 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Section 1: My Generated Legal Documents */}
        <section className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324] flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#9A7632]" />
                My Legal Documents ({orders.length})
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Download your editable Word (.doc) and print-ready (.pdf) instruments anytime.
              </p>
            </div>
            <Link
              href="/engage?track=attorney_review_upgrade"
              className="text-xs font-bold text-[#9A7632] hover:underline"
            >
              Upgrade to Attorney Representation (14-Day Credit) →
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500">
                No self-serve legal documents are linked to <strong>{clientEmail}</strong> yet.
              </p>
              <Link
                href="/documents"
                className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] text-[#D4AF63] font-bold text-xs uppercase tracking-wider px-5 py-3"
              >
                Create Your First Legal Document
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#080E1A] text-[#D4AF63] text-[11px] font-bold px-3 py-0.5">
                        {ord.status}
                      </span>
                      <span className="text-xs font-semibold text-[#9A7632]">
                        {ord.category}
                      </span>
                      <span className="text-xs text-slate-400">
                        • {new Date(ord.createdAt).toLocaleDateString()} • Paid $
                        {ord.totalPrice.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-base font-bold text-[#0B1324]">
                      {ord.documentTitle}
                    </p>
                    <p className="text-xs text-slate-500">Order ID: {ord.id}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <a
                      href={`/api/documents/${ord.id}/download?format=doc&token=${encodeURIComponent(
                        ord.accessToken
                      )}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] px-4 py-2 text-xs font-bold transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Editable Word (.doc)
                    </a>
                    <a
                      href={`/api/documents/${ord.id}/download?format=html&token=${encodeURIComponent(
                        ord.accessToken
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-300 hover:border-slate-800 text-slate-800 px-4 py-2 text-xs font-semibold transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print / Save PDF
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: My Firm Engagements */}
        <section className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324] flex items-center gap-2">
                <Scale className="w-6 h-6 text-[#9A7632]" />
                My Firm Engagements ({engagements.length})
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Accepted flat-fee &amp; retainer proposals currently in conflict check or active counsel onboarding.
              </p>
            </div>
            <Link
              href="/engage"
              className="text-xs font-bold text-[#9A7632] hover:underline"
            >
              Start New Firm Engagement →
            </Link>
          </div>

          {engagements.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No active firm engagement commitments found for {clientEmail}. Ready for custom representation?{" "}
              <Link href="/engage" className="text-[#9A7632] underline font-semibold">
                Request a tailored scope &amp; fee proposal
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-3">
              {engagements.map((eng) => (
                <div
                  key={eng.id}
                  className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#080E1A] text-[#D4AF63] text-[11px] font-bold px-3 py-0.5">
                        {eng.status}
                      </span>
                      <span className="text-xs font-semibold text-[#9A7632]">
                        Agreed {eng.billingBasis}: ${eng.agreedFee.toLocaleString()} USD
                        {eng.billingBasis === "Monthly Retainer" ? "/mo" : ""}
                      </span>
                      <span className="text-xs text-slate-400">
                        • {new Date(eng.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-base font-bold text-[#0B1324]">
                      {eng.serviceTitle}
                    </p>
                    <p className="text-xs text-slate-500">{eng.deliverables}</p>
                  </div>

                  <div className="shrink-0">
                    <a
                      href={`/api/engagement/${eng.id}/summary?token=${encodeURIComponent(
                        eng.accessToken
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-300 hover:border-slate-800 text-slate-800 px-4 py-2 text-xs font-semibold transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Scope &amp; Fee Summary (PDF)
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: My Consultations */}
        <section className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="border-b border-stone-100 pb-4">
            <h2 className="font-editorial text-3xl font-semibold text-[#0B1324] flex items-center gap-2">
              <Calendar className="w-6 h-6 text-[#9A7632]" />
              My Scheduled Consultations ({appointments.length})
            </h2>
          </div>

          {appointments.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No scheduled consultations found for {clientEmail}. You can reserve a consultation slot anytime from our{" "}
              <Link href="/" className="text-[#9A7632] underline font-semibold">
                main page
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#080E1A] text-[#D4AF63] text-xs font-bold px-3 py-1">
                        <Clock className="w-3.5 h-3.5" />
                        {appt.dateIso} • {appt.startTime} – {appt.endTime} CT
                      </span>
                      <span className="text-xs font-bold text-emerald-800">
                        {appt.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0B1324] pt-1">
                      {appt.matterType}
                    </p>
                  </div>

                  {appt.meetingUrl && appt.status === "Confirmed" && (
                    <a
                      href={appt.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider px-4 py-2"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Video Consultation
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
