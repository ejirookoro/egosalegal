"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileText,
  Gavel,
  Home,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Scale,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { FIRM_INFO } from "@/lib/knowledge";
import { IntakeData } from "@/lib/types";
import AssistantWidget from "@/components/AssistantWidget";
import BookingModal from "@/components/BookingModal";
import {
  AnimatedContractExecution,
  AnimatedScalesSeal,
  LegalPracticeMarquee,
  RevealOnScroll,
} from "@/components/LegalAnimations";

const PRACTICE_ICONS = [
  Building2,
  FileText,
  Briefcase,
  ShieldCheck,
  Home,
  ScrollText,
  Gavel,
  Users,
];

const APPROACH_PILLARS = [
  {
    number: "01",
    title: "Practical Strategy",
    body: "Clear legal counsel calibrated to real-world business realities, tight timelines, and specific risk priorities—supporting operational stability and decisive growth.",
  },
  {
    number: "02",
    title: "Modern & Responsive",
    body: "Built around direct communication, transparent expectations, and 24/7 intelligent client intake that escalates urgent legal matters immediately to counsel.",
  },
  {
    number: "03",
    title: "Proactive Protection",
    body: "From entity structuring and commercial contracts to real estate holdings and family estate plans, we design durable legal frameworks before disputes arise.",
  },
];

export default function HomePage() {
  const [chatOpen, setChatOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<string | null>(null);
  const [heroQuestion, setHeroQuestion] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    FIRM_INFO.educationTopics[0].id
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [firmEmail, setFirmEmail] = useState("contact@egosalegal.com");
  const [firmLocation, setFirmLocation] = useState(
    "San Antonio, Texas • Consultations by Appointment"
  );
  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    leadId: string | null;
    sessionId?: string;
    intake?: IntakeData;
    escalated?: boolean;
  }>({ open: false, leadId: null });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.settings?.firmEmail) setFirmEmail(data.settings.firmEmail);
        if (data?.settings?.location) setFirmLocation(data.settings.location);
      })
      .catch(() => {});
  }, []);

  const launchAssistantWithQuestion = (q: string) => {
    setMobileNavOpen(false);
    setExternalPrompt(q);
    setChatOpen(true);
  };

  const activeEducationTopic =
    FIRM_INFO.educationTopics.find((t) => t.id === selectedTopicId) ||
    FIRM_INFO.educationTopics[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#0B1324] selection:bg-[#D4AF63]/30">
      {/* Subtle Top Utility Bar */}
      <div className="bg-[#060A12] text-slate-400 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#D4AF63] font-medium tracking-wide">
              <MapPin className="w-3.5 h-3.5" />
              Principal Office: {firmLocation}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${firmEmail}`}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#D4AF63] transition"
            >
              <Mail className="w-3.5 h-3.5 text-[#D4AF63]" />
              {firmEmail}
            </a>
            <Link
              href="/portal"
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-medium transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#D4AF63]" />
              Client &amp; Counsel Sign-In
            </Link>
          </div>
        </div>
      </div>

      {/* Architectural Glass Header + Responsive Mobile Drawer */}
      <header className="sticky top-0 z-30 bg-[#080E1A]/95 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6 xl:gap-10">
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#D4AF63]/20 to-[#C29B53]/5 border border-[#D4AF63]/45 text-[#D4AF63] flex items-center justify-center shrink-0 transition group-hover:border-[#D4AF63]">
              <Scale className="w-5 h-5" />
            </div>
            <div className="whitespace-nowrap">
              <span className="text-base font-bold tracking-[0.1em] text-white block leading-none">
                EGOSA LEGAL <span className="text-[#D4AF63] font-semibold">PLLC</span>
              </span>
              <span className="text-[10px] text-slate-400 tracking-[0.15em] uppercase mt-1 block">
                Business &amp; Personal Law
              </span>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-6 2xl:gap-8 text-sm font-medium text-slate-300">
            <a href="#practice-areas" className="nav-legal-link whitespace-nowrap hover:text-[#D4AF63] transition">
              Practice Areas
            </a>
            <Link href="/documents" className="nav-legal-link whitespace-nowrap text-[#D4AF63] hover:text-white transition">
              Self-Serve Documents
            </Link>
            <Link href="/pricing" className="nav-legal-link whitespace-nowrap hover:text-[#D4AF63] transition">
              Self-Serve Pricing
            </Link>
            <Link href="/engage" className="nav-legal-link whitespace-nowrap hover:text-[#D4AF63] transition">
              Engage Counsel
            </Link>
            <a href="#education-hub" className="nav-legal-link whitespace-nowrap hover:text-[#D4AF63] transition">
              Legal Education
            </a>
            <a href="#approach" className="nav-legal-link whitespace-nowrap hover:text-[#D4AF63] transition">
              Our Approach
            </a>
            <a href="#faq" className="nav-legal-link whitespace-nowrap hover:text-[#D4AF63] transition">
              FAQs
            </a>
          </nav>

          <div className="flex items-center gap-3 sm:gap-3.5 shrink-0 xl:pl-5 xl:border-l xl:border-white/15">
            <button
              onClick={() => setChatOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/20 hover:border-[#D4AF63] bg-white/5 px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#D4AF63] shrink-0" />
              Ask Assistant
            </button>
            <button
              onClick={() => setBookingModal({ open: true, leadId: null })}
              className="hidden md:inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] px-4.5 py-2.5 text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              Schedule Consultation
            </button>
            <button
              onClick={() => setMobileNavOpen((o) => !o)}
              className="xl:hidden rounded-xl border border-white/15 p-2 text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileNavOpen && (
          <div className="xl:hidden bg-[#080E1A] border-t border-white/10 px-6 py-5 space-y-4">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-200">
              <a
                href="#practice-areas"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                Practice Areas
              </a>
              <Link
                href="/documents"
                onClick={() => setMobileNavOpen(false)}
                className="text-[#D4AF63] font-semibold"
              >
                Self-Serve Document Studio
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                Self-Serve Document Pricing
              </Link>
              <Link
                href="/engage"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                Engage Firm Counsel
              </Link>
              <a
                href="#education-hub"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                General Legal Education Hub
              </a>
              <a
                href="#approach"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                Our Approach
              </a>
              <a
                href="#consultation-process"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                What to Expect in a Consultation
              </a>
              <a
                href="#faq"
                onClick={() => setMobileNavOpen(false)}
                className="hover:text-[#D4AF63]"
              >
                Frequently Asked Questions
              </a>
              <Link
                href="/admin"
                onClick={() => setMobileNavOpen(false)}
                className="text-[#D4AF63]"
              >
                Attorney Lead Portal
              </Link>
            </div>
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  setBookingModal({ open: true, leadId: null });
                }}
                className="flex-1 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold text-xs uppercase tracking-wider py-3 px-4 cursor-pointer"
              >
                Schedule Consultation
              </button>
              <button
                onClick={() => {
                  setMobileNavOpen(false);
                  setChatOpen(true);
                }}
                className="flex-1 rounded-full border border-white/20 text-white font-semibold text-xs uppercase tracking-wider py-3 px-4 cursor-pointer"
              >
                Ask Virtual Assistant
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Editorial Hero Section */}
      <section className="relative bg-[#080E1A] text-white overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(212,175,99,0.14),transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Editorial Copy + AI Legal Console */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2.5 rounded-full bg-white/5 border border-[#D4AF63]/35 px-4 py-1.5 text-xs font-medium text-[#D4AF63]">
                <span className="h-2 w-2 rounded-full bg-[#D4AF63]" />
                San Antonio, Texas • Corporate, Commercial, Real Estate &amp; Estate Law
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[64px] font-semibold tracking-tight leading-[1.05]">
                Business &amp; Personal Counsel{" "}
                <span className="italic brass-shimmer-text font-normal">
                  With Clarity.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed font-normal">
                EGOSA Legal PLLC delivers practical, strategic representation for entrepreneurs, growing companies, real estate investors, and families—combining sound legal judgment with modern, responsive client support.
              </p>

              {/* Modern Embedded Legal Question & Escalation Console */}
              <div
                id="virtual-assistant"
                className="rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-5 max-w-2xl shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D4AF63] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Egosa Virtual Assistant • Legal Education, Intake &amp; Escalation
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!heroQuestion.trim()) {
                      setChatOpen(true);
                      return;
                    }
                    launchAssistantWithQuestion(heroQuestion);
                    setHeroQuestion("");
                  }}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    value={heroQuestion}
                    onChange={(e) => setHeroQuestion(e.target.value)}
                    placeholder='Ask e.g. "Do I need an LLC?", "LLC vs S-Corp?", or "Partner dispute"'
                    className="flex-1 rounded-xl bg-[#0F1829] border border-white/15 text-white placeholder:text-slate-400 px-4 py-3.5 text-sm focus:border-[#D4AF63] focus:outline-none transition"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] font-bold px-6 py-3.5 text-sm transition shrink-0 cursor-pointer"
                  >
                    Ask Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400">Explore:</span>
                  <button
                    type="button"
                    onClick={() => launchAssistantWithQuestion("Do I need an LLC?")}
                    className="rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 text-slate-200 transition cursor-pointer"
                  >
                    Do I need an LLC?
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      launchAssistantWithQuestion(
                        "What is the difference between a W-2 employee and a 1099 contractor?"
                      )
                    }
                    className="rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 text-slate-200 transition cursor-pointer"
                  >
                    1099 vs. W-2 Basics
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      launchAssistantWithQuestion(
                        "My business partner stole money from the company. What should I do?"
                      )
                    }
                    className="rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-[#D4AF63]/40 px-3 py-1 text-[#D4AF63] transition cursor-pointer"
                  >
                    Partner Dispute Escalation
                  </button>
                </div>
              </div>
            </div>

            {/* Right Architectural Law Library Photography + Animated Scales of Justice Seal */}
            <div className="lg:col-span-5">
              <div className="relative">
                {/* Floating Animated Scales of Justice Jurisprudential Seal */}
                <div className="hidden sm:block absolute -top-10 -right-8 z-20 w-36 h-36 pointer-events-none">
                  <AnimatedScalesSeal className="w-full h-full drop-shadow-2xl" />
                </div>

                <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#D4AF63]/25 via-transparent to-white/10 blur-md pointer-events-none" />
                <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#0F1829] shadow-2xl aspect-[4/5]">
                  <img
                    src="/images/hero-law-office.jpg"
                    alt="Modern executive law library and conference suite at Egosa Legal PLLC"
                    className="w-full h-full object-cover object-center animate-editorial-zoom"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080E1A] via-[#080E1A]/25 to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-[#080E1A]/90 backdrop-blur-md border border-white/15 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D4AF63]">
                          Consultations By Appointment
                        </p>
                        <p className="font-editorial text-xl text-white mt-0.5">
                          Tailored Legal Counsel for Every Critical Decision
                        </p>
                      </div>
                      <button
                        onClick={() => setBookingModal({ open: true, leadId: null })}
                        className="h-9 w-9 rounded-full bg-[#D4AF63] text-[#080E1A] flex items-center justify-center shrink-0 hover:scale-105 transition cursor-pointer"
                        aria-label="Book consultation"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Animated Legal Practice Marquee */}
      <LegalPracticeMarquee />

      {/* Self-Serve Legal Document Studio & Transparent Fee Schedule Highlight */}
      <section className="bg-white border-b border-stone-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#080E1A] text-white p-7 sm:p-10 border border-[#D4AF63]/35 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-[#D4AF63]/40 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#D4AF63]">
                <FileText className="w-3.5 h-3.5" />
                New • Self-Serve Texas Legal Document Studio
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight">
                Create Tailored Legal Documents Online — Or Engage Full Firm Counsel
              </h2>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                Generate Texas-compliant NDAs, LLC Company Agreements, Contractor &amp; Service Agreements, Residential/Commercial Leases, Property Deeds, Wills, and Powers of Attorney in minutes ($49–$299), with optional Attorney Review and 100% 14-day upgrade credit toward full firm representation.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                href="/documents"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] font-bold text-xs uppercase tracking-wider py-3.5 px-6 transition"
              >
                Create Self-Serve Document
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/engage"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs uppercase tracking-wider py-3.5 px-6 transition"
              >
                Engage Firm Counsel →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Dual Focus: Business Counsel & Personal/Real Estate Law */}
      <section id="counsel-pillars" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7632] mb-2.5">
              Integrated Legal Practice
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[#0B1324]">
              Counsel for Your Enterprise, Investments, and Family Legacy
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            Whether structuring a corporate transaction, negotiating high-value contracts, closing real estate, or safeguarding family wealth, our firm brings disciplined clarity to complex matters.
          </p>
        </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Business & Corporate Law Feature Card */}
          <div className="group rounded-3xl overflow-hidden bg-white border border-stone-200/90 shadow-2xs hover:shadow-xl transition flex flex-col">
            <div className="relative h-64 sm:h-72 overflow-hidden bg-[#080E1A]">
              <img
                src="/images/business-contracts.jpg"
                alt="Commercial contracts, corporate governance, and legal brief folio"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080E1A]/80 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF63]">
                01 • Corporate &amp; Commercial Practice
              </span>
            </div>
            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-editorial text-3xl font-semibold text-[#0B1324]">
                  Business Law, Contracts &amp; Governance
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Strategic legal infrastructure for startups, founders, and established enterprises—covering LLC and corporate formation, commercial contracts, IP &amp; employment basics, governance, and business dispute resolution.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    "LLCs & Corporations",
                    "Contracts & Negotiations",
                    "IP & Employment Basics",
                    "Commercial Transactions",
                    "Partner & Contract Disputes",
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-[#FAF8F5] border border-stone-200 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                <button
                  onClick={() =>
                    launchAssistantWithQuestion(
                      "I need help with a business law, LLC formation, or commercial contract matter."
                    )
                  }
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B1324] hover:text-[#9A7632] transition cursor-pointer"
                >
                  Start Business Intake
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Real Estate, Asset Protection & Personal Law Feature Card */}
          <div className="group rounded-3xl overflow-hidden bg-white border border-stone-200/90 shadow-2xs hover:shadow-xl transition flex flex-col">
            <div className="relative h-64 sm:h-72 overflow-hidden bg-[#080E1A]">
              <img
                src="/images/legacy-architecture.jpg"
                alt="Bound statute volumes overlooking modern Texas real estate architecture"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080E1A]/80 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF63]">
                02 • Real Estate, Wealth &amp; Personal Practice
              </span>
            </div>
            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-editorial text-3xl font-semibold text-[#0B1324]">
                  Real Estate, Asset Protection &amp; Estate Planning
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Protecting property investments and multi-generational family interests through disciplined real estate counsel, proactive liability shielding, tailored wills and trusts, probate administration, and civil advocacy.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    "Real Estate Transactions",
                    "Asset Protection",
                    "Wills & Living Trusts",
                    "Probate Administration",
                    "Property & Civil Disputes",
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-[#FAF8F5] border border-stone-200 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-2 flex items-center justify-between border-t border-stone-100">
                <button
                  onClick={() =>
                    launchAssistantWithQuestion(
                      "I have a question about real estate, asset protection, estate planning, or probate."
                    )
                  }
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B1324] hover:text-[#9A7632] transition cursor-pointer"
                >
                  Start Personal / Property Intake
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Practice Areas Architectural Grid */}
      <section id="practice-areas" className="py-20 bg-white border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7632] mb-2.5">
              Practice Areas
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-[#0B1324]">
              Focused Legal Capabilities
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
              Select any practice area below to ask a general question or begin a tailored consultation intake with our virtual legal assistant.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FIRM_INFO.practiceAreas.map((area, idx) => {
              const Icon = PRACTICE_ICONS[idx % PRACTICE_ICONS.length];
              return (
                <RevealOnScroll key={area.title} delayMs={(idx % 4) * 80}>
                <div
                  className="h-full group rounded-2xl bg-[#FAF8F5] hover:bg-[#080E1A] border border-stone-200/90 hover:border-[#080E1A] hover:-translate-y-1 p-6 flex flex-col justify-between transition duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="h-10 w-10 rounded-xl bg-[#080E1A] group-hover:bg-[#D4AF63] text-[#D4AF63] group-hover:text-[#080E1A] flex items-center justify-center transition">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-editorial text-lg text-slate-400 group-hover:text-[#D4AF63]/80">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B1324] group-hover:text-white mb-2 transition">
                      {area.title}
                    </h3>
                    <p className="text-sm text-slate-600 group-hover:text-slate-300 leading-relaxed transition">
                      {area.description}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      launchAssistantWithQuestion(
                        `I have a question regarding ${area.title}.`
                      )
                    }
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9A7632] group-hover:text-[#D4AF63] transition cursor-pointer"
                  >
                    Inquire Now
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                </RevealOnScroll>
              );
            })}
          </div>

          <div className="mt-10 pt-8 border-t border-stone-200/80 flex flex-wrap gap-2">
            {FIRM_INFO.allPracticeAreaLabels.map((label) => (
              <span
                key={label}
                className="rounded-full bg-stone-100 border border-stone-200/90 px-3.5 py-1 text-xs font-medium text-slate-700"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive General Legal Education Library */}
      <section id="education-hub" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7632] mb-2 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            General Legal Education Library
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B1324]">
            Plain-English Legal Guides &amp; Practical Examples
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Explore foundational concepts across business entities, contracts, real estate, wills &amp; trusts, probate, asset protection, intellectual property, and employment basics.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Topic Selector Pills */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {FIRM_INFO.educationTopics.map((topic) => {
              const active = topic.id === activeEducationTopic.id;
              return (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`text-left rounded-xl px-4 py-3.5 border transition cursor-pointer flex items-center justify-between gap-3 ${
                    active
                      ? "bg-[#080E1A] text-white border-[#080E1A] shadow-sm"
                      : "bg-white text-slate-700 border-stone-200/90 hover:border-[#C29B53]"
                  }`}
                >
                  <div>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.16em] block ${
                        active ? "text-[#D4AF63]" : "text-[#9A7632]"
                      }`}
                    >
                      {topic.category}
                    </span>
                    <span className="text-sm font-semibold">{topic.title}</span>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#D4AF63]" : "text-slate-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Topic Educational Card */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200/90 p-7 sm:p-10 shadow-sm space-y-6">
            <div>
              <span className="inline-block rounded-full bg-[#FAF3E6] border border-[#D4AF63]/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9A7632] mb-3">
                {activeEducationTopic.category}
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1324]">
                {activeEducationTopic.question}
              </h3>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              <p>{activeEducationTopic.explanation}</p>
              <div className="rounded-2xl bg-[#FAF8F5] border-l-4 border-[#C29B53] p-5 text-sm text-slate-700">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9A7632] mb-1">
                  Practical Example
                </p>
                <p>{activeEducationTopic.practicalExample}</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 italic border-t border-stone-100 pt-4">
              {FIRM_INFO.disclaimer}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() =>
                  launchAssistantWithQuestion(activeEducationTopic.question)
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider px-5 py-3 transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#D4AF63]" />
                Ask Assistant About {activeEducationTopic.category}
              </button>
              <button
                onClick={() => setBookingModal({ open: true, leadId: null })}
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 hover:border-[#080E1A] text-[#0B1324] text-xs font-bold uppercase tracking-wider px-5 py-3 transition cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[#9A7632]" />
                Book Attorney Consultation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Our Approach + Urgent Escalation Assurance */}
      <section id="approach" className="py-20 bg-[#080E1A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF63]">
                The Egosa Approach
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold leading-[1.1]">
                Sound Legal Judgment Built for Real-World Timelines.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Legal counsel should never feel opaque or inaccessible. We combine disciplined legal analysis with responsive technology so prospective and existing clients receive clear guidance when it matters most.
              </p>

              {/* Self-Drawing Fountain-Pen Contract Signature & Official Seal Animation */}
              <AnimatedContractExecution />

              <div className="rounded-2xl bg-white/[0.05] border border-[#D4AF63]/30 p-5 space-y-3 mt-4">
                <div className="flex items-center gap-2 text-[#D4AF63] text-xs font-bold uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4" />
                  Time-Sensitive Dispute or Legal Deadline?
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  If your matter involves an active lawsuit, court hearing, demand letter, partner conflict, fiduciary breach, probate dispute, or response deadline, our intake assistant flags your inquiry for immediate priority review.
                </p>
                <button
                  onClick={() =>
                    setBookingModal({ open: true, leadId: null, escalated: true })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF63] hover:underline cursor-pointer"
                >
                  Request Priority Consultation
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {APPROACH_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 sm:p-7 flex flex-col sm:flex-row gap-5 items-start"
                >
                  <span className="font-editorial text-3xl text-[#D4AF63] shrink-0">
                    {pillar.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1.5">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {pillar.body}
                    </p>
                  </div>
                </div>
              ))}

              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400 mb-3.5">
                  Clients We Represent
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {FIRM_INFO.targetClients.map((client) => (
                    <span
                      key={client}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF63]" />
                      {client}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What to Expect in Your Consultation Roadmap */}
      <section id="consultation-process" className="py-20 bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7632] mb-2">
              Transparent Process
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B1324]">
              What to Expect When You Reach Out
            </h2>
            <p className="text-sm text-slate-600 mt-2.5">
              A straightforward, confidential path from initial question to formal legal representation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIRM_INFO.consultationSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl bg-[#FAF8F5] border border-stone-200/90 p-7 space-y-3"
              >
                <span className="font-editorial text-4xl text-[#9A7632] block">
                  {s.step}
                </span>
                <h3 className="text-lg font-bold text-[#0B1324]">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Knowledge Base */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A7632] mb-2">
            Quick Answers
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B1324]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FIRM_INFO.faqs.map((faq, idx) => {
            const expanded = openFaqIdx === idx;
            return (
              <div
                key={faq.question}
                className="rounded-2xl bg-white border border-stone-200/90 overflow-hidden shadow-2xs"
              >
                <button
                  onClick={() => setOpenFaqIdx(expanded ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A7632] block mb-1">
                      {faq.category}
                    </span>
                    <span className="text-base font-bold text-[#0B1324]">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform ${
                      expanded ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="px-6 pb-6 pt-2 text-sm text-slate-600 space-y-3.5 border-t border-stone-100">
                    <p className="leading-relaxed">{faq.answer}</p>
                    <p className="text-xs text-slate-400 italic">
                      {FIRM_INFO.disclaimer}
                    </p>
                    <button
                      onClick={() =>
                        launchAssistantWithQuestion(
                          `${faq.question} I'd like to discuss how this applies to my situation.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1324] hover:text-[#9A7632] cursor-pointer"
                    >
                      Ask Follow-Up in Virtual Assistant
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Consultation Banner */}
      <section id="contact" className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="rounded-3xl bg-[#080E1A] text-white p-8 sm:p-12 lg:p-14 border border-[#D4AF63]/30 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(212,175,99,0.18),transparent_55%)] pointer-events-none" />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF63]">
                Schedule a Consultation
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight">
                Ready to Discuss Your Legal Matter With Egosa Legal PLLC?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
                Ask general questions or complete a 2-minute preliminary intake with our virtual assistant, or book an appointment directly with our San Antonio office.
              </p>
              <div className="pt-2 flex flex-wrap gap-6 text-xs text-slate-300">
                <span>
                  <strong className="text-white">Inquiries:</strong>{" "}
                  <a href={`mailto:${firmEmail}`} className="text-[#D4AF63] underline">
                    {firmEmail}
                  </a>
                </span>
                <span>
                  <strong className="text-white">Billing:</strong>{" "}
                  <a href="mailto:billing@egosalegal.com" className="text-[#D4AF63] underline">
                    billing@egosalegal.com
                  </a>
                </span>
                <span>
                  <strong className="text-white">Principal Office:</strong> San Antonio, TX (By Appointment)
                </span>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                onClick={() => setBookingModal({ open: true, leadId: null })}
                className="w-full rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] font-bold text-xs uppercase tracking-wider py-4 px-6 transition cursor-pointer"
              >
                Schedule Consultation
              </button>
              <button
                onClick={() => setChatOpen(true)}
                className="w-full rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs uppercase tracking-wider py-4 px-6 transition cursor-pointer"
              >
                Open Virtual Assistant
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with Mandatory Texas Bar Principal Office & Legal Disclaimer */}
      <footer className="mt-auto bg-[#060A12] text-slate-400 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <div className="h-9 w-9 rounded-lg bg-[#D4AF63]/15 border border-[#D4AF63]/40 text-[#D4AF63] flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <p className="text-white font-bold tracking-wide text-sm uppercase">
                  EGOSA Legal PLLC <span className="text-[#D4AF63]">| Business &amp; Personal Law</span>
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Principal Office: San Antonio, Texas (Consultations by Appointment) • contact@egosalegal.com
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
              <Link href="/documents" className="hover:text-white transition">
                Self-Serve Documents
              </Link>
              <Link href="/pricing" className="hover:text-white transition">
                Pricing Schedule
              </Link>
              <Link href="/privacy" className="hover:text-white transition">
                Privacy Policy
              </Link>
              <Link href="/disclaimer" className="hover:text-white transition">
                Legal Disclaimer
              </Link>
              <Link href="/portal" className="text-[#D4AF63] hover:underline transition">
                Client &amp; Counsel Portals
              </Link>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 text-xs leading-relaxed text-slate-500 space-y-2">
            <p>
              <strong className="text-slate-300">Attorney Advertising &amp; Disclaimer:</strong>{" "}
              Principal Office: San Antonio, Texas. Unless otherwise noted, attorneys are licensed in applicable jurisdictions; general educational content on this website and from the Egosa Legal Virtual Assistant is not formal legal advice and does not create an attorney-client relationship. Do not transmit Social Security numbers, financial account numbers, or confidential/privileged strategy prior to conflict clearance and a signed engagement agreement.
            </p>
            <p>© {new Date().getFullYear()} Egosa Legal PLLC. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Floating Virtual Assistant */}
      <AssistantWidget
        isOpen={chatOpen}
        onToggle={setChatOpen}
        externalPrompt={externalPrompt}
        onExternalPromptConsumed={() => setExternalPrompt(null)}
        onOpenBooking={({ leadId, sessionId, intake, escalated }) =>
          setBookingModal({
            open: true,
            leadId,
            sessionId,
            intake,
            escalated,
          })
        }
      />

      {/* Built-in Consultation Booking Modal */}
      <BookingModal
        isOpen={bookingModal.open}
        onClose={() => setBookingModal((prev) => ({ ...prev, open: false }))}
        leadId={bookingModal.leadId}
        sessionId={bookingModal.sessionId}
        prefilledIntake={bookingModal.intake}
        escalated={bookingModal.escalated}
      />
    </div>
  );
}
