"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  LogOut,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sliders,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { FirmSettings, PortalUserRecord, UserRole } from "@/lib/types";

export default function GlobalAdminConsolePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const [activeTab, setActiveTab] = useState<"models" | "users" | "platform">(
    "models"
  );

  const [settings, setSettings] = useState<Partial<FirmSettings>>({
    domain: "egosalegal.com",
    docgenModelTier1: "",
    docgenModelTier2: "",
    docgenModelTier3: "",
    docgenCustomApiUrl: "",
  });
  const [savingModels, setSavingModels] = useState(false);
  const [modelsSaved, setModelsSaved] = useState(false);

  const [users, setUsers] = useState<PortalUserRecord[]>([]);
  const [newUserForm, setNewUserForm] = useState<{
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
  }>({
    fullName: "",
    email: "",
    password: "",
    role: "attorney",
  });
  const [userMsg, setUserMsg] = useState("");
  const [embedCopied, setEmbedCopied] = useState(false);

  const loadGlobalAdminData = async () => {
    const [settingsRes, usersRes] = await Promise.all([
      fetch("/api/settings"),
      fetch("/api/global-admin/users"),
    ]);
    if (usersRes.status === 403 || usersRes.status === 401) {
      router.replace("/portal?role=global_admin");
      return;
    }
    const sData = await settingsRes.json();
    const uData = await usersRes.json();
    if (sData?.settings) setSettings(sData.settings);
    if (Array.isArray(uData?.users)) setUsers(uData.users);
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        if (d?.role !== "global_admin") {
          router.replace("/portal?role=global_admin");
          return;
        }
        setAuthorized(true);
        setChecking(false);
        void loadGlobalAdminData();
      })
      .catch(() => {
        router.replace("/portal?role=global_admin");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveModelSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingModels(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setModelsSaved(true);
        setTimeout(() => setModelsSaved(false), 2500);
      }
    } finally {
      setSavingModels(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserMsg("");
    const res = await fetch("/api/global-admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUserForm),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setUserMsg(data?.error || "Could not save user.");
      return;
    }
    setNewUserForm({ fullName: "", email: "", password: "", role: "attorney" });
    setUserMsg("Account saved successfully.");
    await loadGlobalAdminData();
  };

  const handleDeleteUser = async (id: string) => {
    await fetch(`/api/global-admin/users?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadGlobalAdminData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/portal?role=global_admin");
  };

  if (checking || !authorized) {
    return (
      <div className="min-h-screen bg-[#080E1A] text-slate-300 flex items-center justify-center text-sm">
        Verifying Global Admin authorization...
      </div>
    );
  }

  const publicEmbedOrigin = `https://${settings.domain || "egosalegal.com"}`;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0B1324] flex flex-col">
      {/* Global Admin Header */}
      <header className="bg-[#080E1A] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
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
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold leading-none">
                  Global Admin Console
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Tiered Document Model Routing, Multi-Role Access &amp; Platform Controls
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white/10 p-1">
              <button
                onClick={() => setActiveTab("models")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeTab === "models"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Document Model Tiers
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeTab === "users"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Portal Users &amp; Roles ({users.length})
              </button>
              <button
                onClick={() => setActiveTab("platform")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeTab === "platform"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Embed &amp; Backups
              </button>
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold px-3 py-2 text-[#D4AF63]"
            >
              <Scale className="w-3.5 h-3.5" />
              Attorney CRM View
            </Link>
            <button
              onClick={() => void loadGlobalAdminData()}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* TAB 1: COMPLEXITY-TIERED LEGAL DOCUMENT MODEL SLOTS */}
        {activeTab === "models" && (
          <form
            onSubmit={handleSaveModelSlots}
            className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-6"
          >
            <div className="border-b border-stone-100 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9A7632]">
                Automated Server-Side Routing • Invisible to Clients &amp; Attorneys
              </span>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324] mt-1">
                Legal Document Generation Model Slots
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Assign specific model identifiers to each document complexity tier. When a client selects a document in the Self-Serve Studio, the backend automatically routes drafting to the matching complexity slot.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A7632]">
                  Tier 1 • Standard Complexity
                </span>
                <p className="text-xs text-slate-600">
                  NDAs, Basic SOWs, Single-Member LLC OAs, 1099 Agreements, Offer Letters, POAs &amp; Demand Notices.
                </p>
                <input
                  value={settings.docgenModelTier1 || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, docgenModelTier1: e.target.value })
                  }
                  placeholder="Enter Tier 1 model identifier"
                  className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-xs font-mono"
                />
              </div>

              <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A7632]">
                  Tier 2 • Tailored Commercial &amp; Property
                </span>
                <p className="text-xs text-slate-600">
                  Multi-Member LLC OAs, Bylaws, Commercial MSAs, Residential &amp; Commercial Leases, Deeds, Wills &amp; Settlements.
                </p>
                <input
                  value={settings.docgenModelTier2 || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, docgenModelTier2: e.target.value })
                  }
                  placeholder="Enter Tier 2 model identifier"
                  className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-xs font-mono"
                />
              </div>

              <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-5 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A7632]">
                  Tier 3 • Complex / Bespoke Suites
                </span>
                <p className="text-xs text-slate-600">
                  Revocable Living Trust Suites, Texas Series LLC Master Agreements &amp; Multi-Founder Governance Suites.
                </p>
                <input
                  value={settings.docgenModelTier3 || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, docgenModelTier3: e.target.value })
                  }
                  placeholder="Enter Tier 3 model identifier"
                  className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2.5 text-xs font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Optional Custom Dedicated Legal Model Endpoint URL (OpenAI-Compatible)
              </label>
              <input
                value={settings.docgenCustomApiUrl || ""}
                onChange={(e) =>
                  setSettings({ ...settings, docgenCustomApiUrl: e.target.value })
                }
                placeholder="Leave blank to use default configured cloud providers, or enter https://your-legal-llm-endpoint/v1"
                className="w-full rounded-xl bg-[#FAF8F5] border border-stone-300 px-4 py-2.5 text-xs font-mono"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Restricted strictly to Global Admin role.
              </span>
              <button
                type="submit"
                disabled={savingModels}
                className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] font-bold text-xs uppercase tracking-wider px-6 py-3 transition cursor-pointer"
              >
                {modelsSaved ? (
                  <>
                    <Check className="w-4 h-4" />
                    Model Slots Saved
                  </>
                ) : savingModels ? (
                  "Saving..."
                ) : (
                  "Save Model Slot Configuration"
                )}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: PORTAL USERS & ROLE MANAGEMENT */}
        {activeTab === "users" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateUser}
              className="lg:col-span-5 rounded-3xl bg-white border border-stone-200 p-6 shadow-2xs space-y-4"
            >
              <div className="flex items-center gap-2 text-[#0B1324]">
                <UserPlus className="w-5 h-5 text-[#9A7632]" />
                <h2 className="text-base font-bold">Add or Update Portal Account</h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={newUserForm.fullName}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, fullName: e.target.value })
                  }
                  placeholder="Attorney / Staff / Client Name"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, email: e.target.value })
                  }
                  placeholder="user@egosalegal.com"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password (min. 8 characters) *
                </label>
                <input
                  type="password"
                  required
                  value={newUserForm.password}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, password: e.target.value })
                  }
                  placeholder="Set strong password"
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Portal Role *
                </label>
                <select
                  value={newUserForm.role}
                  onChange={(e) =>
                    setNewUserForm({
                      ...newUserForm,
                      role: e.target.value as UserRole,
                    })
                  }
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm bg-white"
                >
                  <option value="attorney">Attorney (Legal CRM &amp; Calendar)</option>
                  <option value="admin">Firm Admin (Operations &amp; Billing)</option>
                  <option value="global_admin">Global Admin (Full Technical Console)</option>
                  <option value="client">Client (Client Documents &amp; Consults)</option>
                </select>
              </div>

              {userMsg && (
                <p className="text-xs font-medium text-[#9A7632]">{userMsg}</p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#080E1A] text-[#D4AF63] font-bold text-xs uppercase tracking-wider py-3 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Save Portal Account
              </button>
            </form>

            <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200 p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#9A7632]" />
                  Registered Database Accounts ({users.length})
                </h2>
                <span className="text-[11px] text-slate-400">
                  Core system accounts configured in .env remain protected
                </span>
              </div>

              {users.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No additional database portal accounts created yet. Core Attorney, Firm Admin, and Global Admin credentials from environment configuration are active.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {users.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-xl bg-[#FAF8F5] border border-stone-200 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#0B1324]">
                            {u.fullName}
                          </span>
                          <span className="rounded-full bg-[#080E1A] text-[#D4AF63] text-[10px] font-bold uppercase px-2.5 py-0.5">
                            {u.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                      <button
                        onClick={() => void handleDeleteUser(u.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PLATFORM EMBED & BACKUPS */}
        {activeTab === "platform" && (
          <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-6">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B1324]">
                Platform Backup &amp; External Widget Snippet
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Export full relational records or copy the embeddable intake assistant script tag.
              </p>
            </div>

            <div className="rounded-2xl bg-[#080E1A] text-slate-200 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF63]">
                  External Website Assistant Script
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `<script src="${publicEmbedOrigin}/widget.js" data-start-minimized="true" defer></script>`
                    );
                    setEmbedCopied(true);
                    setTimeout(() => setEmbedCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {embedCopied ? "Copied!" : "Copy Snippet"}
                </button>
              </div>
              <pre className="text-xs font-mono text-emerald-300 overflow-x-auto">
                {`<script src="${publicEmbedOrigin}/widget.js" data-start-minimized="true" defer></script>`}
              </pre>
            </div>

            <div>
              <a
                href="/api/leads?format=backup"
                className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition"
              >
                <Download className="w-4 h-4" />
                Download Complete Platform Records Backup
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
