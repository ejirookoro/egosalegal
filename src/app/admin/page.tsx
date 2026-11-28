"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Database,
  ExternalLink,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { FirmSettings, LeadRecord, LeadStatus, PriorityLevel } from "@/lib/types";

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | PriorityLevel>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [escalatedOnly, setEscalatedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [copied, setCopied] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);

  const [showNewLeadModal, setShowNewLeadModal] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    clientName: "",
    email: "",
    phone: "",
    businessName: "",
    opposingParty: "",
    state: "Texas",
    matterType: "Business & Entity Formation",
    priority: "MEDIUM" as PriorityLevel,
    urgency: "Standard",
    summary: "",
  });

  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<FirmSettings>({
    firmName: "Egosa Legal PLLC",
    domain: "egosalegal.com",
    bookingUrl: "https://calendly.com/egosa-legal/consultation",
    firmEmail: "contact@egosalegal.com",
    billingEmail: "billing@egosalegal.com",
    location: "San Antonio, Texas (Consultations by Appointment)",
    officeHours: "By Appointment • Monday – Friday",
  });
  const [aiInfo, setAiInfo] = useState<{ active: string; mode: string; model: string }>({
    active: "Loading...",
    mode: "builtin",
    model: "",
  });
  const [dbMeta, setDbMeta] = useState<{
    engine: string;
    file: string;
    leadCount: number;
    messageCount: number;
  }>({
    engine: "SQLite (WAL)",
    file: "data/egosa_legal.db",
    leadCount: 0,
    messageCount: 0,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [leadsRes, settingsRes] = await Promise.all([
        fetch("/api/leads"),
        fetch("/api/settings"),
      ]);
      if (leadsRes.status === 401) {
        setAuthorized(false);
        return;
      }
      const leadsData = await leadsRes.json();
      const settingsData = await settingsRes.json();

      if (Array.isArray(leadsData.leads)) {
        setLeads(leadsData.leads);
        if (!selectedId && leadsData.leads.length > 0) {
          setSelectedId(leadsData.leads[0].id);
          setNotesDraft(leadsData.leads[0].notes || "");
        }
      }
      if (leadsData.database) setDbMeta(leadsData.database);
      if (settingsData.settings) setSettings(settingsData.settings);
      if (settingsData.aiProvider) setAiInfo(settingsData.aiProvider);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthRequired(Boolean(d.authRequired));
        setAuthorized(Boolean(d.authorized));
        setAuthChecked(true);
        if (d.authorized) {
          void fetchDashboardData();
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setAuthChecked(true);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: passcodeInput }),
    });
    if (res.ok) {
      setAuthorized(true);
      setPasscodeInput("");
      void fetchDashboardData();
    } else {
      setAuthError("Invalid passcode. Check ADMIN_PASSCODE in .env.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthorized(false);
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (priorityFilter !== "ALL" && lead.priority !== priorityFilter) return false;
      if (statusFilter !== "ALL" && lead.status !== statusFilter) return false;
      if (escalatedOnly && !lead.escalated) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          lead.intake.clientName,
          lead.intake.email,
          lead.intake.phone,
          lead.intake.businessName,
          lead.intake.opposingParty,
          lead.intake.matterType,
          lead.intake.state,
          lead.intake.summary,
          ...lead.escalationReasons,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, priorityFilter, statusFilter, escalatedOnly, searchQuery]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedId) || filteredLeads[0] || null,
    [leads, selectedId, filteredLeads]
  );

  useEffect(() => {
    if (selectedLead) {
      setNotesDraft(selectedLead.notes || "");
    }
  }, [selectedLead]);

  const handleUpdateLead = async (
    id: string,
    patch: { status?: LeadStatus; priority?: PriorityLevel; notes?: string }
  ) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { lead } = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === id ? lead : l)));
    }
  };

  const handleDeleteLead = async (id: string) => {
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      const remaining = leads.filter((l) => l.id !== id);
      setLeads(remaining);
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id || null);
      }
    }
  };

  const handleCreateManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        priority: newLeadForm.priority,
        forwarded: true,
        intake: {
          clientName: newLeadForm.clientName,
          email: newLeadForm.email,
          phone: newLeadForm.phone,
          businessName: newLeadForm.businessName || "N/A",
          opposingParty: newLeadForm.opposingParty || "N/A",
          state: newLeadForm.state,
          matterType: newLeadForm.matterType,
          urgency: newLeadForm.urgency,
          summary: newLeadForm.summary,
          preferredContactMethod: newLeadForm.phone ? "Phone / Email" : "Email",
        },
      }),
    });
    if (res.ok) {
      const { lead } = await res.json();
      setLeads((prev) => [lead, ...prev]);
      setSelectedId(lead.id);
      setShowNewLeadModal(false);
      setNewLeadForm({
        clientName: "",
        email: "",
        phone: "",
        businessName: "",
        opposingParty: "",
        state: "Texas",
        matterType: "Business & Entity Formation",
        priority: "MEDIUM",
        urgency: "Standard",
        summary: "",
      });
    }
  };

  const handleCopySummary = (lead: LeadRecord) => {
    const formatted = [
      `Client Name: ${lead.intake.clientName || "N/A"}`,
      `Email: ${lead.intake.email || "N/A"}`,
      `Phone: ${lead.intake.phone || "N/A"}`,
      `Business Name: ${lead.intake.businessName || "N/A"}`,
      `Opposing Party (Conflict Check): ${lead.intake.opposingParty || "N/A"}`,
      `State: ${lead.intake.state || "N/A"}`,
      `Matter Type: ${lead.intake.matterType || "N/A"}`,
      `Summary: ${lead.intake.summary || "N/A"}`,
      `Urgency: ${lead.intake.urgency || "N/A"}`,
      `Preferred Contact Method: ${lead.intake.preferredContactMethod || "N/A"}`,
      `Preferred Consultation Time: ${lead.intake.preferredConsultationTime || "N/A"}`,
    ].join("\n");

    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSettingsSaved(true);
        setTimeout(() => setSettingsSaved(false), 2500);
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const priorityBadgeClass = (p: PriorityLevel) => {
    if (p === "HIGH") return "bg-rose-100 text-rose-800 border-rose-200";
    if (p === "MEDIUM") return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  if (authChecked && !authorized) {
    return (
      <div className="min-h-screen bg-[#080E1A] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white/5 border border-white/15 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#D4AF63] text-[#080E1A] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Attorney Intake Portal</h1>
              <p className="text-xs text-slate-400">EGOSA Legal PLLC • Authorized Access</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin Passcode
              </label>
              <input
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter ADMIN_PASSCODE"
                className="w-full rounded-xl bg-[#0F1829] border border-white/15 px-4 py-3 text-sm text-white focus:border-[#D4AF63] focus:outline-none"
              />
              {authError && <p className="text-xs text-rose-400 mt-2">{authError}</p>}
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-bold py-3 text-xs uppercase tracking-wider cursor-pointer"
            >
              Unlock Portal
            </button>
          </form>

          <Link href="/" className="block text-center text-xs text-slate-400 hover:text-white">
            ← Return to Website
          </Link>
        </div>
      </div>
    );
  }

  const stats = {
    total: leads.length,
    escalated: leads.filter((l) => l.escalated).length,
    high: leads.filter((l) => l.priority === "HIGH").length,
    scheduled: leads.filter(
      (l) => l.status === "Consultation Scheduled" || l.consultationClicked
    ).length,
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 flex flex-col">
      {/* Header */}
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
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold leading-none">
                  Egosa Legal PLLC • Attorney Intake &amp; Escalation CRM
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  AI: <span className="text-[#D4AF63]">{aiInfo.active}</span> • DB:{" "}
                  <span className="text-emerald-400">
                    {dbMeta.engine} ({dbMeta.file})
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowNewLeadModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold px-3.5 py-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#D4AF63]" />
              Log Inquiry
            </button>
            <button
              onClick={() => setShowSettings((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold px-3.5 py-2 transition cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#D4AF63]" />
              Embed &amp; Settings
            </button>
            <a
              href="/api/leads?format=sqlite"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] text-xs font-bold px-3.5 py-2 transition"
              title="Download a clean VACUUM INTO snapshot of the SQLite database"
            >
              <Database className="w-4 h-4" />
              Download SQLite (.sqlite)
            </a>
            <button
              onClick={() => void fetchDashboardData()}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 transition cursor-pointer"
              title="Refresh leads"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            {authRequired && (
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition cursor-pointer"
                title="Lock portal"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {!authRequired && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Production Security Tip:</strong> Set{" "}
              <code className="bg-white px-1.5 py-0.5 rounded border border-amber-200">
                ADMIN_PASSCODE
              </code>{" "}
              in <code className="bg-white px-1.5 py-0.5 rounded border border-amber-200">.env</code>{" "}
              before deploying publicly to require passcode login on <code>/admin</code>.
            </span>
          </div>
        )}

        {/* Settings Collapsible Panel */}
        {showSettings && (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-2xs space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Embed on egosalegal.com, Consultation Calendar &amp; AI Settings
              </h2>
              <p className="text-xs text-slate-500">
                Drop the floating assistant onto an external site or customize booking &amp; contact settings.
              </p>
            </div>

            <div className="rounded-xl bg-[#080E1A] text-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#D4AF63] uppercase tracking-wider">
                  Embed Widget Snippet (Paste before &lt;/body&gt;)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const origin =
                      typeof window !== "undefined"
                        ? window.location.origin
                        : "https://assistant.egosalegal.com";
                    navigator.clipboard.writeText(
                      `<script src="${origin}/widget.js" data-start-minimized="true" defer></script>`
                    );
                    setEmbedCopied(true);
                    setTimeout(() => setEmbedCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold px-2.5 py-1 text-white cursor-pointer"
                >
                  {embedCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied Snippet
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Embed Tag
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs font-mono overflow-x-auto text-emerald-300">
                {`<script src="${
                  typeof window !== "undefined"
                    ? window.location.origin
                    : "https://assistant.egosalegal.com"
                }/widget.js" data-start-minimized="true" defer></script>`}
              </pre>
            </div>

            <form onSubmit={handleSaveSettings} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Calendar Consultation Booking URL (Calendly, Cal.com, Clio, Bookings)
                </label>
                <input
                  value={settings.bookingUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, bookingUrl: e.target.value })
                  }
                  placeholder="https://calendly.com/egosa-legal/consultation"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Consultation Email
                </label>
                <input
                  value={settings.firmEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, firmEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div className="md:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                <p className="text-xs text-slate-500">
                  Optional free cloud LLM keys in <code>.env</code>:{" "}
                  <code>GROQ_API_KEY</code> (Llama 3.3 70B) or <code>GEMINI_API_KEY</code>.
                </p>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-xl bg-[#080E1A] hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 transition cursor-pointer"
                >
                  {settingsSaved ? "Saved!" : savingSettings ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-4">
            <p className="text-xs font-medium text-slate-500">Total Leads in SQLite</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white border border-rose-200 p-4">
            <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Escalated Urgent Matters
            </p>
            <p className="text-2xl font-bold text-rose-700 mt-1">{stats.escalated}</p>
          </div>
          <div className="rounded-2xl bg-white border border-amber-200 p-4">
            <p className="text-xs font-medium text-amber-700">High Priority Leads</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.high}</p>
          </div>
          <div className="rounded-2xl bg-white border border-emerald-200 p-4">
            <p className="text-xs font-medium text-emerald-700">Consultations Initiated</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.scheduled}</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, opposing party (conflict check), business, or matter..."
              className="w-full rounded-xl border border-stone-200 pl-9 pr-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | LeadStatus)}
              className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white focus:border-slate-900 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Consultation Scheduled">Consultation Scheduled</option>
              <option value="Closed">Closed</option>
            </select>

            {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((level) => (
              <button
                key={level}
                onClick={() => setPriorityFilter(level)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  priorityFilter === level
                    ? "bg-[#080E1A] text-white border-[#080E1A]"
                    : "bg-white text-slate-600 border-stone-200 hover:border-slate-400"
                }`}
              >
                {level === "ALL" ? "All Priorities" : level}
              </button>
            ))}

            <button
              onClick={() => setEscalatedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                escalatedOnly
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white text-rose-700 border-rose-200 hover:bg-rose-50"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Escalated
            </button>
          </div>
        </div>

        {/* Master-Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Lead List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl bg-white border border-stone-200 p-8 text-center text-sm text-slate-500">
                No leads match your current filter.
              </div>
            ) : (
              filteredLeads.map((lead) => {
                const active = selectedLead?.id === lead.id;
                return (
                  <button
                    key={lead.id}
                    onClick={() => setSelectedId(lead.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition cursor-pointer ${
                      active
                        ? "bg-white border-[#080E1A] ring-2 ring-[#080E1A]/10 shadow-sm"
                        : "bg-white border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="font-bold text-sm text-slate-900">
                        {lead.intake.clientName || "Website Visitor (In Progress)"}
                        {lead.isSample && (
                          <span className="ml-2 text-[10px] font-medium text-slate-400 bg-stone-100 px-1.5 py-0.5 rounded">
                            Demo
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${priorityBadgeClass(
                          lead.priority
                        )}`}
                      >
                        {lead.priority}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-[#9A7632] mb-1">
                      {lead.intake.matterType || "General Legal Inquiry"}
                      {lead.intake.state ? ` • ${lead.intake.state}` : ""}
                    </p>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {lead.intake.summary ||
                        "Visitor started a conversation with Egosa Legal Virtual Assistant."}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {lead.escalated && (
                          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-md px-1.5 py-0.5 font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            ESCALATED
                          </span>
                        )}
                        {lead.forwarded && (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md px-1.5 py-0.5 font-medium">
                            Forwarded
                          </span>
                        )}
                        <span className="text-slate-500">{lead.status}</span>
                      </div>
                      <span className="text-slate-400">
                        {new Date(lead.updatedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Lead Detail Panel */}
          <div className="lg:col-span-7">
            {selectedLead ? (
              <div className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-2xs">
                <div className="p-6 border-b border-stone-200 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h2 className="text-xl font-bold text-slate-900">
                        {selectedLead.intake.clientName || "Website Visitor"}
                      </h2>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${priorityBadgeClass(
                          selectedLead.priority
                        )}`}
                      >
                        {selectedLead.priority} PRIORITY
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Captured {new Date(selectedLead.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedLead.status}
                      onChange={(e) =>
                        void handleUpdateLead(selectedLead.id, {
                          status: e.target.value as LeadStatus,
                        })
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
                    >
                      <option value="New">Status: New</option>
                      <option value="Contacted">Status: Contacted</option>
                      <option value="Consultation Scheduled">
                        Status: Consultation Scheduled
                      </option>
                      <option value="Closed">Status: Closed</option>
                    </select>

                    <button
                      onClick={() => handleCopySummary(selectedLead)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Summary
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => void handleDeleteLead(selectedLead.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Delete lead"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {selectedLead.escalated && (
                  <div className="bg-rose-50 border-b border-rose-200 px-6 py-3.5 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
                        Attorney Escalation Triggered
                      </p>
                      <p className="text-xs text-rose-700 mt-0.5">
                        Triggers identified:{" "}
                        <strong>
                          {selectedLead.escalationReasons.length > 0
                            ? selectedLead.escalationReasons.join(", ")
                            : "Complex Dispute / Urgent Legal Matter"}
                        </strong>
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Structured Intake &amp; Conflict-Check Summary
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#FAF8F5] rounded-xl p-4 border border-stone-200">
                      <div>
                        <span className="text-xs text-slate-500 block">Client Name</span>
                        <span className="font-semibold text-slate-900">
                          {selectedLead.intake.clientName || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Business Name</span>
                        <span className="font-semibold text-slate-900">
                          {selectedLead.intake.businessName || "N/A"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Email</span>
                        <span className="font-semibold text-slate-900">
                          {selectedLead.intake.email || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Phone</span>
                        <span className="font-semibold text-slate-900">
                          {selectedLead.intake.phone || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">
                          Opposing Party (Conflict Check)
                        </span>
                        <span className="font-semibold text-rose-800">
                          {selectedLead.intake.opposingParty || "N/A"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">State</span>
                        <span className="font-semibold text-slate-900">
                          {selectedLead.intake.state || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Matter Type</span>
                        <span className="font-semibold text-[#9A7632]">
                          {selectedLead.intake.matterType || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 block">Urgency</span>
                        <span className="font-semibold text-slate-900">
                          {selectedLead.intake.urgency || "—"}
                        </span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-xs text-slate-500 block">
                          Preferred Contact &amp; Consultation Window
                        </span>
                        <span className="font-semibold text-slate-900">
                          {[
                            selectedLead.intake.preferredContactMethod,
                            selectedLead.intake.preferredConsultationTime,
                          ]
                            .filter(Boolean)
                            .join(" • ") || "—"}
                        </span>
                      </div>
                      <div className="sm:col-span-2 pt-2 border-t border-stone-200">
                        <span className="text-xs text-slate-500 block">Matter Summary</span>
                        <p className="text-slate-800 mt-0.5 leading-relaxed">
                          {selectedLead.intake.summary || "No summary recorded yet."}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Calendar className="w-4 h-4 text-[#9A7632]" />
                      <span>Booking Link:</span>
                      <a
                        href={settings.bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-slate-900 underline inline-flex items-center gap-1"
                      >
                        {settings.bookingUrl}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Attorney Conflict Check &amp; Review Notes
                    </label>
                    <div className="flex gap-2">
                      <textarea
                        rows={2}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add conflict check status, follow-up notes, or attorney assignment..."
                        className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                      />
                      <button
                        onClick={async () => {
                          setSavingNotes(true);
                          await handleUpdateLead(selectedLead.id, { notes: notesDraft });
                          setSavingNotes(false);
                        }}
                        disabled={savingNotes}
                        className="self-end rounded-xl bg-[#080E1A] hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 transition cursor-pointer"
                      >
                        {savingNotes ? "Saving..." : "Save Note"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      Virtual Assistant Conversation Transcript ({selectedLead.messages.length})
                    </h3>
                    {selectedLead.messages.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">
                        Logged manually or submitted directly via consultation form.
                      </p>
                    ) : (
                      <div className="max-h-72 overflow-y-auto space-y-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 p-4 chat-scroll">
                        {selectedLead.messages.map((m) => (
                          <div
                            key={m.id}
                            className={`flex ${
                              m.role === "user" ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[85%] rounded-xl px-3 py-2 text-xs whitespace-pre-wrap ${
                                m.role === "user"
                                  ? "bg-[#080E1A] text-white"
                                  : "bg-white border border-stone-200 text-slate-800"
                              }`}
                            >
                              <span className="block text-[10px] opacity-60 mb-0.5 font-semibold uppercase">
                                {m.role === "user" ? "Visitor" : "Egosa Assistant"}
                              </span>
                              {m.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-stone-200 p-12 text-center text-sm text-slate-500">
                Select a lead on the left to inspect their intake summary and transcript.
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Manual Lead Entry Modal */}
      {showNewLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-2xl">
            <div className="bg-[#080E1A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-semibold text-base">Log Direct Phone / Email Inquiry</h3>
              <button
                onClick={() => setShowNewLeadModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateManualLead} className="p-6 space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Client Full Name *"
                  value={newLeadForm.clientName}
                  onChange={(e) =>
                    setNewLeadForm({ ...newLeadForm, clientName: e.target.value })
                  }
                  className="rounded-lg border border-stone-300 px-3 py-2"
                />
                <input
                  placeholder="Email Address"
                  value={newLeadForm.email}
                  onChange={(e) =>
                    setNewLeadForm({ ...newLeadForm, email: e.target.value })
                  }
                  className="rounded-lg border border-stone-300 px-3 py-2"
                />
                <input
                  placeholder="Phone Number"
                  value={newLeadForm.phone}
                  onChange={(e) =>
                    setNewLeadForm({ ...newLeadForm, phone: e.target.value })
                  }
                  className="rounded-lg border border-stone-300 px-3 py-2"
                />
                <input
                  placeholder="Opposing Party (Conflict Check)"
                  value={newLeadForm.opposingParty}
                  onChange={(e) =>
                    setNewLeadForm({ ...newLeadForm, opposingParty: e.target.value })
                  }
                  className="rounded-lg border border-stone-300 px-3 py-2"
                />
                <input
                  placeholder="Matter Type"
                  value={newLeadForm.matterType}
                  onChange={(e) =>
                    setNewLeadForm({ ...newLeadForm, matterType: e.target.value })
                  }
                  className="rounded-lg border border-stone-300 px-3 py-2"
                />
                <select
                  value={newLeadForm.priority}
                  onChange={(e) =>
                    setNewLeadForm({
                      ...newLeadForm,
                      priority: e.target.value as PriorityLevel,
                    })
                  }
                  className="rounded-lg border border-stone-300 px-3 py-2 bg-white"
                >
                  <option value="HIGH">HIGH Priority</option>
                  <option value="MEDIUM">MEDIUM Priority</option>
                  <option value="LOW">LOW Priority</option>
                </select>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Matter summary & notes *"
                value={newLeadForm.summary}
                onChange={(e) =>
                  setNewLeadForm({ ...newLeadForm, summary: e.target.value })
                }
                className="w-full rounded-lg border border-stone-300 px-3 py-2"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewLeadModal(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#080E1A] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Save to SQLite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
