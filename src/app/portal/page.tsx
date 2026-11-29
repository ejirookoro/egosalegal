"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Scale,
  ShieldCheck,
  Sliders,
  User,
  Users,
} from "lucide-react";

type PortalSelection = "client" | "attorney" | "admin" | "global_admin";

const PORTAL_CARDS: {
  id: PortalSelection;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "client",
    label: "Client Portal",
    subtitle: "My legal documents & consultations",
    icon: Users,
  },
  {
    id: "attorney",
    label: "Attorney Portal",
    subtitle: "Counsel intake, conflict checks & calendar",
    icon: Scale,
  },
  {
    id: "admin",
    label: "Firm Admin",
    subtitle: "Operations, billing ledger & scheduling",
    icon: Building2,
  },
  {
    id: "global_admin",
    label: "Global Admin",
    subtitle: "Model tier slots, user roles & platform",
    icon: Sliders,
  },
];

function PortalSignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRoleParam = searchParams.get("role") as PortalSelection | null;

  const [selectedPortal, setSelectedPortal] = useState<PortalSelection>(
    initialRoleParam &&
      ["client", "attorney", "admin", "global_admin"].includes(initialRoleParam)
      ? initialRoleParam
      : "client"
  );
  const [clientAuthMode, setClientAuthMode] = useState<"signin" | "register">(
    "signin"
  );

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated && d?.redirectTo) {
          router.replace(d.redirectTo);
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const isRegister =
        selectedPortal === "client" && clientAuthMode === "register";
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: isRegister ? "register_client" : "signin",
          fullName: isRegister ? fullName.trim() : undefined,
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || "Authentication failed. Please check your credentials.");
        return;
      }

      router.push(data?.redirectTo || "/client");
    } catch {
      setErrorMsg("Unable to reach authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080E1A] text-white flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,99,0.14),transparent_60%)] pointer-events-none" />

      {/* Top Navigation */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between relative z-10">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#D4AF63]/15 border border-[#D4AF63]/45 text-[#D4AF63] flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-[0.12em] uppercase block">
              EGOSA LEGAL <span className="text-[#D4AF63]">PLLC</span>
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-[0.16em] block">
              Secure Portal Access
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4 text-[#D4AF63]" />
          Back to Website
        </Link>
      </div>

      {/* Main Sign-In Card */}
      <div className="max-w-4xl w-full mx-auto my-10 grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white/[0.05] backdrop-blur-xl border border-white/15 overflow-hidden shadow-2xl relative z-10">
        {/* Left Role Selector Column */}
        <div className="lg:col-span-5 bg-[#060A12]/80 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF63]">
                Select Access Role
              </p>
              <h1 className="font-editorial text-3xl font-semibold mt-1">
                Egosa Portal Hub
              </h1>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Dedicated workspaces separating client documents, legal counsel, firm operations, and global platform administration.
              </p>
            </div>

            <div className="space-y-2.5">
              {PORTAL_CARDS.map((card) => {
                const Icon = card.icon;
                const active = selectedPortal === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedPortal(card.id);
                      setErrorMsg("");
                      if (card.id !== "client") setClientAuthMode("signin");
                    }}
                    className={`w-full text-left rounded-2xl p-3.5 border transition flex items-start gap-3 cursor-pointer ${
                      active
                        ? "bg-[#D4AF63] text-[#080E1A] border-[#D4AF63] shadow-md"
                        : "bg-white/[0.03] text-white border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        active ? "text-[#080E1A]" : "text-[#D4AF63]"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold">{card.label}</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          active ? "text-[#080E1A]/80" : "text-slate-400"
                        }`}
                      >
                        {card.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-[11px] text-slate-400 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D4AF63] shrink-0 mt-0.5" />
            <span>
              Encrypted HTTP-only session authentication. General inquiries:{" "}
              <a href="mailto:contact@egosalegal.com" className="text-[#D4AF63] underline">
                contact@egosalegal.com
              </a>
            </span>
          </div>
        </div>

        {/* Right Sign-In / Client Registration Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D4AF63] flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                {PORTAL_CARDS.find((c) => c.id === selectedPortal)?.label}
              </span>
              <h2 className="text-2xl font-bold mt-1">
                {selectedPortal === "client" && clientAuthMode === "register"
                  ? "Create Your Client Account"
                  : `Sign In — ${PORTAL_CARDS.find((c) => c.id === selectedPortal)?.label}`}
              </h2>
            </div>

            {selectedPortal === "client" && (
              <div className="inline-flex rounded-xl bg-white/10 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setClientAuthMode("signin");
                    setErrorMsg("");
                  }}
                  className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
                    clientAuthMode === "signin"
                      ? "bg-[#D4AF63] text-[#080E1A]"
                      : "text-slate-300"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClientAuthMode("register");
                    setErrorMsg("");
                  }}
                  className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
                    clientAuthMode === "register"
                      ? "bg-[#D4AF63] text-[#080E1A]"
                      : "text-slate-300"
                  }`}
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {selectedPortal === "client" && clientAuthMode === "register" && (
            <p className="text-xs text-slate-300 leading-relaxed">
              Register using the same email address you used when ordering self-serve documents or booking a consultation to automatically link all your records.
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedPortal === "client" && clientAuthMode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jordan Reyes"
                    className="w-full rounded-xl bg-[#0F1829] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF63] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-xl bg-[#0F1829] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF63] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete={
                    selectedPortal === "client" && clientAuthMode === "register"
                      ? "new-password"
                      : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    selectedPortal === "client" && clientAuthMode === "register"
                      ? "Create password (min. 8 characters)"
                      : "Enter password"
                  }
                  className="w-full rounded-xl bg-[#0F1829] border border-white/15 pl-10 pr-10 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#D4AF63] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 disabled:opacity-50 text-[#080E1A] font-bold py-3.5 text-xs uppercase tracking-wider transition cursor-pointer"
            >
              {loading
                ? "Authenticating..."
                : selectedPortal === "client" && clientAuthMode === "register"
                ? "Create Client Account & Continue"
                : `Sign In to ${
                    PORTAL_CARDS.find((c) => c.id === selectedPortal)?.label
                  }`}
            </button>
          </form>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500 relative z-10">
        © {new Date().getFullYear()} Egosa Legal PLLC • Principal Office: San Antonio, Texas
      </p>
    </div>
  );
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080E1A] text-slate-300 flex items-center justify-center text-sm">
          Loading Portal...
        </div>
      }
    >
      <PortalSignInContent />
    </Suspense>
  );
}
