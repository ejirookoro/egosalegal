import React from "react";
import Link from "next/link";
import { ArrowLeft, Scale } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0B1324]">
      <header className="bg-[#080E1A] text-white border-b border-white/10">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#C29B53]/15 border border-[#C29B53]/40 text-[#D4AF63] flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <span className="font-semibold tracking-wide text-sm uppercase">
              Egosa Legal <span className="text-[#D4AF63]">PLLC</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-16 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7632] mb-2">
            Governance &amp; Transparency
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            EGOSA Legal PLLC • San Antonio, Texas
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 bg-white border border-stone-200/90 rounded-2xl p-8 shadow-2xs">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0B1324]">1. Information We Collect</h2>
            <p>
              Egosa Legal PLLC collects information that you voluntarily provide when interacting with our website, consultation forms, or the Egosa Legal Virtual Assistant—such as your name, email address, phone number, state, business name, and preliminary description of your legal inquiry—along with limited technical website usage data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0B1324]">2. How We Use Information</h2>
            <p>
              Information submitted is used strictly to evaluate preliminary intake inquiries, run conflict-of-interest checks, schedule consultations, deliver legal services where engaged, operate and improve our website, and comply with ethical or legal obligations.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0B1324]">3. Data Sharing &amp; Protection</h2>
            <p>
              Egosa Legal PLLC does not sell your personal information. Information may be processed only through trusted operational service providers assisting our firm or when required by applicable law.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0B1324]">4. No Privileged Relationship Prior to Engagement</h2>
            <p>
              Please do not transmit sensitive or confidential material until a conflict check has been completed and a written engagement agreement has been executed with Egosa Legal PLLC.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#0B1324]">5. Your Rights &amp; Contact</h2>
            <p>
              You may request access to, correction of, or deletion of personal intake information you submitted by contacting us at{" "}
              <a href="mailto:contact@egosalegal.com" className="text-[#9A7632] font-medium underline">
                contact@egosalegal.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
