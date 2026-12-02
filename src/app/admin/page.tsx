"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  Printer,
  RefreshCw,
  Scale,
  Search,
  Settings,
  Trash2,
  Users,
  Video,
  X,
  XCircle,
} from "lucide-react";
import {
  AppointmentRecord,
  AppointmentStatus,
  DocumentOrderRecord,
  DocumentOrderStatus,
  EngagementCommitmentRecord,
  EngagementStatus,
  FirmSettings,
  LeadRecord,
  LeadStatus,
  PriorityLevel,
} from "@/lib/types";

const DAY_OPTIONS = [
  { num: 1, label: "Mon" },
  { num: 2, label: "Tue" },
  { num: 3, label: "Wed" },
  { num: 4, label: "Thu" },
  { num: 5, label: "Fri" },
  { num: 6, label: "Sat" },
  { num: 0, label: "Sun" },
];

function format12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || "00"} ${ampm}`;
}

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string>("");

  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<
    "leads" | "engagements" | "calendar" | "documents"
  >("leads");

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [docOrders, setDocOrders] = useState<DocumentOrderRecord[]>([]);
  const [engagements, setEngagements] = useState<
    (EngagementCommitmentRecord & { accessToken?: string })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | PriorityLevel>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [escalatedOnly, setEscalatedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [copied, setCopied] = useState(false);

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
    firmEmail: "contact@egosalegal.com",
    billingEmail: "billing@egosalegal.com",
    videoMeetingUrl: "",
    location: "San Antonio, Texas (Consultations by Appointment)",
    officeHours: "By Appointment • Monday – Friday",
    timezone: "America/Chicago",
    availableDays: "1,2,3,4,5",
    dayStartHour: "09:00",
    dayEndHour: "17:00",
    slotDurationMin: "30",
    blockedDates: "",
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [leadsRes, apptsRes, settingsRes, docsRes, engRes] = await Promise.all([
        fetch("/api/leads"),
        fetch("/api/appointments?all=1"),
        fetch("/api/settings"),
        fetch("/api/documents"),
        fetch("/api/engagement?admin=1"),
      ]);
      if (leadsRes.status === 401) {
        setAuthorized(false);
        return;
      }
      const leadsData = await leadsRes.json();
      const apptsData = await apptsRes.json();
      const settingsData = await settingsRes.json();
      const docsData = docsRes.ok ? await docsRes.json() : { orders: [] };
      const engData = engRes.ok ? await engRes.json() : { commitments: [] };

      if (Array.isArray(leadsData.leads)) {
        setLeads(leadsData.leads);
        if (!selectedId && leadsData.leads.length > 0) {
          setSelectedId(leadsData.leads[0].id);
          setNotesDraft(leadsData.leads[0].notes || "");
        }
      }
      if (Array.isArray(apptsData.appointments)) {
        setAppointments(apptsData.appointments);
      }
      if (Array.isArray(docsData.orders)) {
        setDocOrders(docsData.orders);
      }
      if (Array.isArray(engData.commitments)) {
        setEngagements(engData.commitments);
      }
      if (settingsData.settings) {
        setSettings((prev) => ({ ...prev, ...settingsData.settings }));
      }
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
        setUserRole(d.role || null);
        setDisplayName(d.displayName || "");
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
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data?.role === "client") {
          window.location.href = "/client";
          return;
        }
        setAuthorized(Boolean(data?.authorized));
        setUserRole(data?.role || null);
        setDisplayName(data?.displayName || "");
        setEmailInput("");
        setPasswordInput("");
        void fetchDashboardData();
      } else {
        setAuthError(data?.error || "Invalid email address or password.");
      }
    } catch {
      setAuthError("Unable to reach sign-in service. Please try again.");
    } finally {
      setSigningIn(false);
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

  const handleUpdateAppointment = async (id: string, status: AppointmentStatus) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { appointment } = await res.json();
      setAppointments((prev) => prev.map((a) => (a.id === id ? appointment : a)));
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const handleUpdateOrderStatus = async (
    id: string,
    status: DocumentOrderStatus
  ) => {
    const res = await fetch(`/api/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { order } = await res.json();
      setDocOrders((prev) =>
        prev.map((o) =>
          o.id === id ? { ...order, accessToken: o.accessToken } : o
        )
      );
    }
  };

  const handleUpdateEngagementStatus = async (
    id: string,
    status: EngagementStatus
  ) => {
    const res = await fetch(`/api/engagement/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { commitment } = await res.json();
      setEngagements((prev) =>
        prev.map((c) =>
          c.id === id ? { ...commitment, accessToken: c.accessToken } : c
        )
      );
    }
  };

  const handleDeleteEngagement = async (id: string) => {
    const res = await fetch(`/api/engagement/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEngagements((prev) => prev.filter((c) => c.id !== id));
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

  const toggleAvailableDay = (dayNum: number) => {
    const currentSet = new Set(
      settings.availableDays
        .split(",")
        .map((x) => parseInt(x.trim(), 10))
        .filter((n) => !isNaN(n))
    );
    if (currentSet.has(dayNum)) {
      currentSet.delete(dayNum);
    } else {
      currentSet.add(dayNum);
    }
    setSettings({
      ...settings,
      availableDays: Array.from(currentSet).sort().join(","),
    });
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
        <div className="w-full max-w-md rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-8 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#D4AF63] to-[#B89043] text-[#080E1A] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Attorney Portal Sign-In
              </h1>
              <p className="text-xs text-slate-400">
                EGOSA Legal PLLC • Authorized Counsel Access
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Authorized Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter authorized attorney email"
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
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter portal password"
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

            {authError && (
              <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 disabled:opacity-50 text-[#080E1A] font-bold py-3.5 text-xs uppercase tracking-wider transition cursor-pointer"
            >
              {signingIn ? "Signing In..." : "Sign In to Attorney Portal"}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <Link href="/portal" className="text-[#D4AF63] hover:underline">
              Switch Role (Client / Firm Admin / Global Admin)
            </Link>
            <Link href="/" className="hover:text-white transition">
              ← Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeAppointmentsCount = appointments.filter(
    (a) => a.status === "Confirmed"
  ).length;

  const totalDocRevenue = docOrders.reduce((sum, o) => sum + o.totalPrice, 0);

  const stats = {
    total: leads.length,
    escalated: leads.filter((l) => l.escalated).length,
    appointments: activeAppointmentsCount,
    docOrders: docOrders.length,
  };

  const selectedDaysSet = new Set(
    settings.availableDays
      .split(",")
      .map((x) => parseInt(x.trim(), 10))
      .filter((n) => !isNaN(n))
  );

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
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold leading-none">
                    Egosa Legal PLLC •{" "}
                    {userRole === "admin"
                      ? "Firm Operations & Billing Portal"
                      : "Attorney Practice & Intake Portal"}
                  </h1>
                  {displayName && (
                    <span className="rounded-full bg-[#D4AF63]/20 border border-[#D4AF63]/40 text-[#D4AF63] text-[10px] font-bold uppercase px-2.5 py-0.5">
                      {displayName}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  San Antonio, Texas • Client Intake, Document Orders &amp; Consultation Calendar
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary View Switcher */}
            <div className="inline-flex rounded-xl bg-white/10 p-1">
              <button
                onClick={() => setActiveTab("leads")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "leads"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Inquiries ({leads.length})
              </button>
              <button
                onClick={() => setActiveTab("engagements")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "engagements"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                Engagements ({engagements.length})
              </button>
              <button
                onClick={() => setActiveTab("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "calendar"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Calendar ({activeAppointmentsCount})
              </button>
              <button
                onClick={() => setActiveTab("documents")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "documents"
                    ? "bg-[#D4AF63] text-[#080E1A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Doc Orders ({docOrders.length})
              </button>
            </div>

            <button
              onClick={() => setShowNewLeadModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold px-3 py-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#D4AF63]" />
              Log Inquiry
            </button>
            <button
              onClick={() => setShowSettings((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold px-3 py-2 transition cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#D4AF63]" />
              Office Settings
            </button>
            {userRole === "global_admin" && (
              <Link
                href="/global-admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF63]/20 hover:bg-[#D4AF63]/30 border border-[#D4AF63]/40 text-[#D4AF63] text-xs font-bold px-3 py-2 transition"
              >
                Global Admin ↗
              </Link>
            )}
            <button
              onClick={() => void fetchDashboardData()}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 transition cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            {authRequired && (
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition cursor-pointer"
                title="Sign out of portal"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* Office Availability, Video Consultation & Document Generation Settings */}
        {showSettings && (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-2xs space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Office Consultation Hours &amp; Video Conference Room
              </h2>
              <p className="text-xs text-slate-500">
                Control which days, hours, and appointment lengths clients can reserve on your firm consultation calendar.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Available Consultation Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAY_OPTIONS.map((d) => {
                    const active = selectedDaysSet.has(d.num);
                    return (
                      <button
                        key={d.num}
                        type="button"
                        onClick={() => toggleAvailableDay(d.num)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                          active
                            ? "bg-[#080E1A] text-[#D4AF63] border-[#080E1A]"
                            : "bg-white text-slate-500 border-stone-200"
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Day Start (24h CT)
                  </label>
                  <input
                    value={settings.dayStartHour}
                    onChange={(e) =>
                      setSettings({ ...settings, dayStartHour: e.target.value })
                    }
                    placeholder="09:00"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Day End (24h CT)
                  </label>
                  <input
                    value={settings.dayEndHour}
                    onChange={(e) =>
                      setSettings({ ...settings, dayEndHour: e.target.value })
                    }
                    placeholder="17:00"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Consultation Length
                  </label>
                  <select
                    value={settings.slotDurationMin}
                    onChange={(e) =>
                      setSettings({ ...settings, slotDurationMin: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Blocked Dates (YYYY-MM-DD, comma-sep)
                  </label>
                  <input
                    value={settings.blockedDates}
                    onChange={(e) =>
                      setSettings({ ...settings, blockedDates: e.target.value })
                    }
                    placeholder="e.g. 2026-12-25, 2027-01-01"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Google Meet or Whereby Consultation Room URL (Only contact@egosalegal.com is ever shown publicly)
                  </label>
                  <div className="flex items-center gap-3 text-[11px]">
                    <a
                      href="https://meet.google.com/landing"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#9A7632] hover:underline"
                    >
                      Create Google Meet Link ↗
                    </a>
                    <a
                      href="https://whereby.com/user/signup"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-slate-600 hover:underline"
                    >
                      Create Whereby Room ↗
                    </a>
                  </div>
                </div>
                <input
                  value={settings.videoMeetingUrl}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      videoMeetingUrl: e.target.value,
                    })
                  }
                  placeholder="e.g. https://meet.google.com/abc-defg-hij or https://egosalegal.whereby.com/consultation"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-xl bg-[#080E1A] hover:bg-slate-800 text-white text-xs font-semibold px-5 py-2.5 transition cursor-pointer"
                >
                  {settingsSaved ? "Settings Saved!" : "Save Office Settings"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => setActiveTab("leads")}
            className="rounded-2xl bg-white border border-stone-200 p-4 cursor-pointer hover:border-slate-400 transition"
          >
            <p className="text-xs font-medium text-slate-500">
              Total Client Inquiries
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white border border-rose-200 p-4">
            <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Escalated Urgent Matters
            </p>
            <p className="text-2xl font-bold text-rose-700 mt-1">
              {stats.escalated}
            </p>
          </div>
          <div
            onClick={() => setActiveTab("calendar")}
            className="rounded-2xl bg-white border border-emerald-200 p-4 cursor-pointer hover:border-emerald-400 transition"
          >
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Booked Consultations
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats.appointments}
            </p>
          </div>
          <div
            onClick={() => setActiveTab("documents")}
            className="rounded-2xl bg-white border border-amber-200 p-4 cursor-pointer hover:border-[#C29B53] transition"
          >
            <p className="text-xs font-semibold text-[#9A7632] flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              Self-Serve Doc Orders
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats.docOrders}{" "}
              <span className="text-xs font-semibold text-emerald-700">
                (${totalDocRevenue.toLocaleString()})
              </span>
            </p>
          </div>
        </div>

        {/* ============================================================
            TAB: ACCEPTED FIRM ENGAGEMENTS & AUTOMATED FEE COMMITMENTS
           ============================================================ */}
        {activeTab === "engagements" && (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Accepted Firm Engagements &amp; Automated Fee Commitments
                </h2>
                <p className="text-xs text-slate-500">
                  Prospective clients who matched their legal use case on /engage, completed conflict-check intake, and electronically agreed to the firm&apos;s automated flat fee or retainer.
                </p>
              </div>
              <Link
                href="/engage"
                className="rounded-xl bg-[#080E1A] text-[#D4AF63] px-4 py-2 text-xs font-bold"
              >
                Open Engagement Flow ↗
              </Link>
            </div>

            {engagements.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No accepted firm engagement commitments yet. Prospective clients can request an automated scope &amp; fee proposal at{" "}
                <Link href="/engage" className="text-[#9A7632] underline">
                  /engage
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-3">
                {engagements.map((eng) => {
                  const tokenParam = eng.accessToken
                    ? `?token=${encodeURIComponent(eng.accessToken)}`
                    : "";
                  return (
                    <div
                      key={eng.id}
                      className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#080E1A] text-[#D4AF63] text-xs font-bold px-3 py-1">
                            ${eng.agreedFee.toLocaleString()} USD
                            {eng.billingBasis === "Monthly Retainer" ? "/mo" : ""}
                          </span>
                          <span className="text-xs font-semibold text-[#9A7632]">
                            {eng.billingBasis}
                          </span>
                          {eng.rushRequested && (
                            <span className="rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold px-2.5 py-0.5">
                              +30% Rush Priority
                            </span>
                          )}
                          {eng.selfServeCreditApplied > 0 && (
                            <span className="rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold px-2.5 py-0.5">
                              -${eng.selfServeCreditApplied} 14-Day Credit
                            </span>
                          )}
                          <span className="text-xs text-slate-400">
                            • {new Date(eng.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-base font-bold text-slate-900">
                          {eng.serviceTitle}
                        </p>
                        <p className="text-xs text-slate-600">
                          Client: <strong>{eng.clientName}</strong> ({eng.clientEmail} •{" "}
                          {eng.clientPhone} • {eng.state})
                          {eng.businessName ? ` • Entity: ${eng.businessName}` : ""}
                        </p>
                        <p className="text-xs font-semibold text-[#9A7632]">
                          Conflict Check Party: {eng.opposingParty || "N/A"} • Signed:{" "}
                          <span className="italic text-slate-700">
                            /s/ {eng.electronicSignature}
                          </span>
                        </p>
                        {eng.matterSummary && (
                          <p className="text-xs text-slate-600 pt-0.5">
                            {eng.matterSummary}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={eng.status}
                          onChange={(e) =>
                            void handleUpdateEngagementStatus(
                              eng.id,
                              e.target.value as EngagementStatus
                            )
                          }
                          className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          <option value="Fee Agreed — Pending Conflict Check">
                            Fee Agreed — Pending Conflict Check
                          </option>
                          <option value="Conflict Cleared — Onboarding">
                            Conflict Cleared — Onboarding
                          </option>
                          <option value="Retained & Active">
                            Retained &amp; Active
                          </option>
                          <option value="Declined / Closed">
                            Declined / Closed
                          </option>
                        </select>
                        <a
                          href={`/api/engagement/${eng.id}/summary${tokenParam}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-300 hover:border-slate-800 text-slate-800 px-3 py-1.5 text-xs font-semibold"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Scope &amp; Fee PDF
                        </a>
                        <button
                          onClick={() => void handleDeleteEngagement(eng.id)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete commitment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 3: SELF-SERVE DOCUMENT ORDERS & AUTOMATED BILLING
           ============================================================ */}
        {activeTab === "documents" && (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Self-Serve Legal Document Orders &amp; Billing Ledger
                </h2>
                <p className="text-xs text-slate-500">
                  Review client-generated documents, attorney review requests, automated fee charges, and downloadable Word/PDF drafts.
                </p>
              </div>
              <Link
                href="/documents"
                className="rounded-xl bg-[#080E1A] text-[#D4AF63] px-4 py-2 text-xs font-bold"
              >
                Open Public Studio ↗
              </Link>
            </div>

            {docOrders.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No self-serve documents ordered yet. Clients can generate tailored Texas legal documents anytime at{" "}
                <Link href="/documents" className="text-[#9A7632] underline">
                  /documents
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-3">
                {docOrders.map((ord) => {
                  const tokenParam = ord.accessToken
                    ? `&token=${encodeURIComponent(ord.accessToken)}`
                    : "";
                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-[#080E1A] text-[#D4AF63] text-xs font-bold px-3 py-1">
                            ${ord.totalPrice.toFixed(2)} USD
                          </span>
                          <span className="text-xs font-semibold text-[#9A7632]">
                            {ord.category}
                          </span>
                          <span className="text-xs text-slate-400">
                            • {new Date(ord.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-base font-bold text-slate-900">
                          {ord.serviceName}
                        </p>
                        <p className="text-xs text-slate-600">
                          Client: <strong>{ord.clientName}</strong> ({ord.clientEmail}
                          {ord.clientPhone ? ` • ${ord.clientPhone}` : ""})
                        </p>
                        {ord.addOns.length > 0 && (
                          <p className="text-xs font-semibold text-emerald-800">
                            Add-Ons: {ord.addOns.join(", ")}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            void handleUpdateOrderStatus(
                              ord.id,
                              e.target.value as DocumentOrderStatus
                            )
                          }
                          className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          <option value="Generated">Status: Generated</option>
                          <option value="Attorney Review Requested">
                            Status: Attorney Review Requested
                          </option>
                          <option value="Completed">Status: Completed</option>
                        </select>
                        <a
                          href={`/api/documents/${ord.id}/download?format=doc${tokenParam}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#080E1A] text-[#D4AF63] px-3 py-1.5 text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word (.doc)
                        </a>
                        <a
                          href={`/api/documents/${ord.id}/download?format=html${tokenParam}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-300 text-slate-800 px-3 py-1.5 text-xs font-semibold"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Print / PDF
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 2: CONSULTATION CALENDAR SCHEDULE
           ============================================================ */}
        {activeTab === "calendar" && (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Scheduled Attorney Consultations
                </h2>
                <p className="text-xs text-slate-500">
                  Hours: {format12h(settings.dayStartHour)} –{" "}
                  {format12h(settings.dayEndHour)} CT ({settings.slotDurationMin}-min slots) • Cancelling a slot immediately re-opens it on the website calendar.
                </p>
              </div>
              <button
                onClick={() => setShowSettings((s) => !s)}
                className="rounded-xl border border-stone-300 hover:border-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Edit Office Availability Hours
              </button>
            </div>

            {appointments.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No consultations booked yet. Visitors can reserve time slots directly via any &ldquo;Schedule Consultation&rdquo; button on the website or Virtual Assistant.
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      appt.status === "Cancelled"
                        ? "bg-stone-50 border-stone-200 opacity-60"
                        : appt.escalated
                        ? "bg-rose-50/40 border-rose-200"
                        : "bg-[#FAF8F5] border-stone-200"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#080E1A] text-[#D4AF63] text-xs font-bold px-3 py-1">
                          <Clock className="w-3.5 h-3.5" />
                          {appt.dateIso} • {format12h(appt.startTime)} –{" "}
                          {format12h(appt.endTime)} CT
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            appt.status === "Confirmed"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : appt.status === "Completed"
                              ? "bg-slate-200 text-slate-700 border-slate-300"
                              : "bg-stone-200 text-stone-600 border-stone-300"
                          }`}
                        >
                          {appt.status}
                        </span>
                        {appt.escalated && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 rounded-full px-2.5 py-0.5">
                            <AlertTriangle className="w-3 h-3" />
                            PRIORITY ESCALATION
                          </span>
                        )}
                      </div>

                      <p className="text-base font-bold text-slate-900 pt-1">
                        {appt.clientName}{" "}
                        <span className="text-sm font-normal text-slate-500">
                          • {appt.email} • {appt.phone}
                          {appt.state ? ` • ${appt.state}` : ""}
                        </span>
                      </p>

                      <p className="text-xs font-semibold text-[#9A7632]">
                        Matter: {appt.matterType}
                        {appt.opposingParty
                          ? ` • Conflict Check Party: ${appt.opposingParty}`
                          : ""}
                      </p>

                      {appt.notes && (
                        <p className="text-xs text-slate-600 pt-0.5">{appt.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {appt.meetingUrl && appt.status !== "Cancelled" && (
                        <a
                          href={appt.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] px-3 py-1.5 text-xs font-bold transition"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Video
                        </a>
                      )}
                      {appt.leadId && (
                        <button
                          onClick={() => {
                            setSelectedId(appt.leadId!);
                            setActiveTab("leads");
                          }}
                          className="rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          View Lead File
                        </button>
                      )}
                      {appt.status === "Confirmed" && (
                        <>
                          <button
                            onClick={() =>
                              void handleUpdateAppointment(appt.id, "Completed")
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Complete
                          </button>
                          <button
                            onClick={() =>
                              void handleUpdateAppointment(appt.id, "Cancelled")
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel Slot
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => void handleDeleteAppointment(appt.id)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 1: CLIENT INQUIRIES & INTAKE CRM
           ============================================================ */}
        {activeTab === "leads" && (
          <>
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
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "ALL" | LeadStatus)
                  }
                  className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white focus:border-slate-900 focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Consultation Scheduled">
                    Consultation Scheduled
                  </option>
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

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-2.5">
                {filteredLeads.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-stone-200 p-8 text-center text-sm text-slate-500">
                    No client inquiries match your current filter.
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
                            {lead.intake.clientName ||
                              "Website Visitor (In Progress)"}
                            {lead.isSample && (
                              <span className="ml-2 text-[10px] font-medium text-slate-400 bg-stone-100 px-1.5 py-0.5 rounded">
                                Sample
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
                          title="Delete inquiry"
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-[#FAF8F5] rounded-xl p-4 border border-stone-200">
                        <div>
                          <span className="text-xs text-slate-500 block">
                            Client Name
                          </span>
                          <span className="font-semibold text-slate-900">
                            {selectedLead.intake.clientName || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 block">
                            Business Name
                          </span>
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
                          <span className="text-xs text-slate-500 block">
                            Matter Type
                          </span>
                          <span className="font-semibold text-[#9A7632]">
                            {selectedLead.intake.matterType || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 block">
                            Consultation / Window
                          </span>
                          <span className="font-semibold text-slate-900">
                            {selectedLead.intake.preferredConsultationTime || "—"}
                          </span>
                        </div>
                        <div className="sm:col-span-2 pt-2 border-t border-stone-200">
                          <span className="text-xs text-slate-500 block">
                            Matter Summary
                          </span>
                          <p className="text-slate-800 mt-0.5 leading-relaxed">
                            {selectedLead.intake.summary || "No summary recorded yet."}
                          </p>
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
                              await handleUpdateLead(selectedLead.id, {
                                notes: notesDraft,
                              });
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
                          Virtual Assistant Conversation Transcript (
                          {selectedLead.messages.length})
                        </h3>
                        {selectedLead.messages.length === 0 ? (
                          <p className="text-xs text-slate-500 italic">
                            Submitted via consultation calendar, self-serve document order, or manual firm entry.
                          </p>
                        ) : (
                          <div className="max-h-72 overflow-y-auto space-y-2.5 rounded-xl bg-[#FAF8F5] border border-stone-200 p-4 chat-scroll">
                            {selectedLead.messages.map((m) => (
                              <div
                                key={m.id}
                                className={`flex ${
                                  m.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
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
                                    {m.role === "user"
                                      ? "Visitor"
                                      : "Egosa Assistant"}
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
                    Select an inquiry on the left to inspect its intake summary and transcript.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Manual Lead Entry Modal */}
      {showNewLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-2xl">
            <div className="bg-[#080E1A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-semibold text-base">
                Log Direct Phone / Email Inquiry
              </h3>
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
                    setNewLeadForm({
                      ...newLeadForm,
                      opposingParty: e.target.value,
                    })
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
                  Save Client Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
