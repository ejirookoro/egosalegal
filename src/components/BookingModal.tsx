"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  ShieldAlert,
  Video,
  X,
} from "lucide-react";
import { AppointmentRecord, IntakeData } from "@/lib/types";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId?: string | null;
  sessionId?: string;
  prefilledIntake?: IntakeData;
  escalated?: boolean;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  label: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDisplayDate(dateIso: string): string {
  if (!dateIso) return "";
  const [y, m, d] = dateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function format12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || "00"} ${ampm}`;
}

function buildIcsContent(appt: AppointmentRecord): string {
  const cleanDate = appt.dateIso.replace(/-/g, "");
  const startClean = appt.startTime.replace(":", "") + "00";
  const endClean = appt.endTime.replace(":", "") + "00";
  const firmEmail = "contact@egosalegal.com";
  const videoLine = appt.meetingUrl ? `\\nVideo Consultation Link: ${appt.meetingUrl}` : "";
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Egosa Legal PLLC//Consultation Scheduler//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${appt.id}@egosalegal.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${appt.timezone}:${cleanDate}T${startClean}`,
    `DTEND;TZID=${appt.timezone}:${cleanDate}T${endClean}`,
    `ORGANIZER;CN="Egosa Legal PLLC":mailto:${firmEmail}`,
    `SUMMARY:Legal Consultation — Egosa Legal PLLC (${appt.matterType})`,
    `LOCATION:${appt.meetingUrl || "Egosa Legal PLLC Video Consultation"}`,
    `DESCRIPTION:Preliminary Legal Consultation with Egosa Legal PLLC.${videoLine}\\nClient: ${appt.clientName} (${appt.phone})\\nMatter: ${appt.matterType}\\nInquiries: ${firmEmail}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function buildGoogleCalendarUrl(appt: AppointmentRecord): string {
  const cleanDate = appt.dateIso.replace(/-/g, "");
  const startClean = appt.startTime.replace(":", "") + "00";
  const endClean = appt.endTime.replace(":", "") + "00";
  const title = `Legal Consultation — Egosa Legal PLLC (${appt.matterType})`;
  const details = [
    "Preliminary Legal Consultation with Egosa Legal PLLC.",
    appt.meetingUrl ? `Join Video Consultation: ${appt.meetingUrl}` : "",
    `Matter: ${appt.matterType}`,
    "Inquiries: contact@egosalegal.com",
  ]
    .filter(Boolean)
    .join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${cleanDate}T${startClean}/${cleanDate}T${endClean}`,
    ctz: appt.timezone || "America/Chicago",
    details,
    location: appt.meetingUrl || "Video Consultation",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function BookingModal({
  isOpen,
  onClose,
  leadId,
  sessionId,
  prefilledIntake,
  escalated,
}: BookingModalProps) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [step, setStep] = useState<"calendar" | "details" | "confirmed">("calendar");

  const [allowedWeekdays, setAllowedWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [slotDurationMin, setSlotDurationMin] = useState<number>(30);
  const [consultQuote, setConsultQuote] = useState<{
    fee: number;
    label: string;
    creditPolicy: string;
  } | null>(null);
  const [agreedConsultFee, setAgreedConsultFee] = useState(false);

  const [name, setName] = useState(prefilledIntake?.clientName || "");
  const [email, setEmail] = useState(prefilledIntake?.email || "");
  const [phone, setPhone] = useState(prefilledIntake?.phone || "");
  const [stateVal, setStateVal] = useState(prefilledIntake?.state || "Texas");
  const [opposingParty, setOpposingParty] = useState(
    prefilledIntake?.opposingParty || ""
  );
  const [matterType, setMatterType] = useState(
    prefilledIntake?.matterType || "Business & LLC Formation"
  );
  const [summary, setSummary] = useState(prefilledIntake?.summary || "");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedAppt, setConfirmedAppt] = useState<AppointmentRecord | null>(null);

  useEffect(() => {
    if (prefilledIntake) {
      if (prefilledIntake.clientName) setName(prefilledIntake.clientName);
      if (prefilledIntake.email) setEmail(prefilledIntake.email);
      if (prefilledIntake.phone) setPhone(prefilledIntake.phone);
      if (prefilledIntake.state) setStateVal(prefilledIntake.state);
      if (prefilledIntake.opposingParty)
        setOpposingParty(prefilledIntake.opposingParty);
      if (prefilledIntake.matterType) setMatterType(prefilledIntake.matterType);
      if (prefilledIntake.summary) setSummary(prefilledIntake.summary);
    }
  }, [prefilledIntake]);

  // Load initial 28-day availability overview to pick the first available business date
  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg("");
    fetch("/api/appointments")
      .then((r) => r.json())
      .then((data) => {
        if (data?.slotDurationMin) setSlotDurationMin(Number(data.slotDurationMin));
        if (typeof data?.availableDays === "string") {
          const parsed = data.availableDays
            .split(",")
            .map((x: string) => parseInt(x.trim(), 10))
            .filter((n: number) => !isNaN(n));
          if (parsed.length > 0) setAllowedWeekdays(parsed);
        }
        if (Array.isArray(data?.days)) {
          const firstOpen = data.days.find(
            (d: { dateIso: string; available: boolean }) => d.available
          );
          if (firstOpen && !selectedDate) {
            setSelectedDate(firstOpen.dateIso);
            const [yy, mm] = firstOpen.dateIso.split("-").map(Number);
            setViewYear(yy);
            setViewMonth(mm - 1);
          }
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Fetch exact slots whenever selectedDate changes
  useEffect(() => {
    if (!isOpen || !selectedDate) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    fetch(`/api/appointments?date=${selectedDate}`)
      .then((r) => r.json())
      .then((data) => {
        setSlots(Array.isArray(data?.slots) ? data.slots : []);
        if (data?.consultationQuote) {
          setConsultQuote(data.consultationQuote);
        }
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [isOpen, selectedDate]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayIso = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Chicago",
    });

    const cells: {
      dateIso: string | null;
      dayNum?: number;
      disabled?: boolean;
    }[] = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ dateIso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      const dow = new Date(viewYear, viewMonth, d).getDay();
      const disabled = iso < todayIso || !allowedWeekdays.includes(dow);
      cells.push({ dateIso: iso, dayNum: d, disabled });
    }
    return cells;
  }, [viewYear, viewMonth, allowedWeekdays]);

  if (!isOpen) return null;

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedSlot) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId,
          sessionId,
          dateIso: selectedDate,
          startTime: selectedSlot.startTime,
          clientName: name,
          email,
          phone,
          state: stateVal,
          matterType,
          opposingParty,
          notes: consultQuote
            ? `[Agreed Consult Fee: $${consultQuote.fee} USD • 100% 14-day engagement credit] ${summary}`.trim()
            : summary,
          escalated,
        }),
      });

      const data = await res.json();
      if (res.status === 409) {
        setErrorMsg(
          data.error || "That time slot was just booked. Please pick another slot."
        );
        setStep("calendar");
        // Refresh slots
        const refreshed = await fetch(`/api/appointments?date=${selectedDate}`).then(
          (r) => r.json()
        );
        setSlots(refreshed.slots || []);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to complete booking.");
        return;
      }

      setConfirmedAppt(data.appointment);
      setStep("confirmed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!confirmedAppt) return;
    const content = buildIcsContent(confirmedAppt);
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `egosa-legal-consultation-${confirmedAppt.dateIso}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCloseReset = () => {
    if (step === "confirmed") {
      setStep("calendar");
      setConfirmedAppt(null);
      setSelectedSlot(null);
      setAgreedConsultFee(false);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#FAF8F5] shadow-2xl border border-stone-300 overflow-hidden">
        {/* Header */}
        <div className="bg-[#080E1A] px-6 py-5 text-white flex items-start justify-between border-b border-[#D4AF63]/30">
          <div>
            <div className="flex items-center gap-2 text-[#D4AF63] text-xs font-semibold uppercase tracking-[0.16em] mb-1">
              <Calendar className="w-4 h-4" />
              Egosa Legal PLLC • Built-In Consultation Calendar
            </div>
            <h3 className="font-editorial text-2xl font-semibold">
              {step === "confirmed"
                ? "Consultation Confirmed"
                : step === "details"
                ? "Confirm Your Consultation Details"
                : "Select a Date & Available Time"}
            </h3>
          </div>
          <button
            onClick={handleCloseReset}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          {escalated && step !== "confirmed" && (
            <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 flex items-start gap-3 text-sm text-amber-950">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Priority Attorney Review Flagged</p>
                <p className="text-xs text-amber-800 mt-0.5">
                  Your consultation will be highlighted as High Priority on our attorneys&apos; calendar.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: INTERACTIVE MONTH CALENDAR + TIME SLOTS */}
          {step === "calendar" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Calendar Month Grid */}
              <div className="md:col-span-7 bg-white rounded-2xl border border-stone-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <button
                    type="button"
                    onClick={goPrevMonth}
                    className="p-1.5 rounded-lg hover:bg-stone-100 text-slate-600 cursor-pointer"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold text-[#0B1324]">
                    {monthTitle}
                  </span>
                  <button
                    type="button"
                    onClick={goNextMonth}
                    className="p-1.5 rounded-lg hover:bg-stone-100 text-slate-600 cursor-pointer"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 mb-2">
                  {WEEKDAYS.map((w) => (
                    <div key={w}>{w}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map((cell, idx) => {
                    if (!cell.dateIso) {
                      return <div key={`empty_${idx}`} className="h-9" />;
                    }
                    const isSelected = cell.dateIso === selectedDate;
                    return (
                      <button
                        key={cell.dateIso}
                        type="button"
                        disabled={cell.disabled}
                        onClick={() => setSelectedDate(cell.dateIso!)}
                        className={`h-9 rounded-lg text-xs font-semibold transition ${
                          isSelected
                            ? "bg-[#080E1A] text-[#D4AF63] shadow-xs cursor-pointer"
                            : cell.disabled
                            ? "text-slate-300 cursor-not-allowed"
                            : "text-slate-800 hover:bg-[#FAF3E6] hover:text-[#9A7632] cursor-pointer"
                        }`}
                      >
                        {cell.dayNum}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-400 mt-4 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#9A7632]" />
                  {slotDurationMin}-minute appointments • Central Time (San Antonio, TX)
                </p>
              </div>

              {/* Time Slots Column */}
              <div className="md:col-span-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9A7632] mb-1">
                    Available Times (CT)
                  </p>
                  <p className="text-sm font-semibold text-[#0B1324] mb-3">
                    {selectedDate
                      ? formatDisplayDate(selectedDate)
                      : "Select a date"}
                  </p>

                  {loadingSlots ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      Checking live availability...
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="rounded-xl bg-white border border-stone-200 p-5 text-center text-xs text-slate-500">
                      No open slots on this date. Please select another business day on the calendar.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1 chat-scroll">
                      {slots.map((s) => {
                        const active = selectedSlot?.startTime === s.startTime;
                        return (
                          <button
                            key={s.startTime}
                            type="button"
                            onClick={() => setSelectedSlot(s)}
                            className={`rounded-xl py-2.5 px-3 text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? "bg-[#080E1A] text-[#D4AF63] border-[#080E1A]"
                                : "bg-white text-slate-800 border-stone-200 hover:border-[#C29B53]"
                            }`}
                          >
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!selectedDate || !selectedSlot}
                  onClick={() => setStep("details")}
                  className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] disabled:opacity-40 text-[#080E1A] font-bold py-3 text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  Continue to Details →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CLIENT & CONFLICT-CHECK DETAILS */}
          {step === "details" && selectedSlot && (
            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div className="rounded-xl bg-white border border-stone-200 p-3.5 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-slate-500 block">Selected Appointment Slot</span>
                  <span className="font-bold text-[#0B1324] text-sm">
                    {formatDisplayDate(selectedDate)} • {selectedSlot.label} –{" "}
                    {format12h(selectedSlot.endTime)} CT
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep("calendar")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A7632] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Change Time
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@company.com"
                    className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(210) 555-0199"
                    className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    State *
                  </label>
                  <input
                    required
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    placeholder="Texas"
                    className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Practice Area *
                  </label>
                  <select
                    value={matterType}
                    onChange={(e) => setMatterType(e.target.value)}
                    className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                  >
                    <option>Business &amp; LLC Formation</option>
                    <option>Contracts &amp; Agreements</option>
                    <option>Commercial Transactions</option>
                    <option>Asset Protection</option>
                    <option>Real Estate Matters</option>
                    <option>Estate Planning, Wills &amp; Trusts</option>
                    <option>Probate</option>
                    <option>Business / Civil Dispute</option>
                    <option>Personal Legal Matters</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Opposing Party (For Conflict Check)
                  </label>
                  <input
                    value={opposingParty}
                    onChange={(e) => setOpposingParty(e.target.value)}
                    placeholder="Optional — if a dispute or counterparty"
                    className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brief Overview of Your Legal Matter
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Share high-level context for our attorney (avoid SSNs or privileged secrets)..."
                  className="w-full rounded-lg bg-white border border-stone-300 px-3 py-2 text-sm focus:border-[#080E1A] focus:outline-none"
                />
              </div>

              {/* Consultation Fee Disclosure & Agreement (Revealed only once client completes basic contact details) */}
              {consultQuote && name.trim() && email.trim() && phone.trim() && (
                <div className="rounded-xl bg-[#080E1A] text-white p-4 border border-[#D4AF63]/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-[#D4AF63]">
                      {consultQuote.label}
                    </span>
                    <span className="text-lg font-bold text-white shrink-0">
                      ${consultQuote.fee} USD
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-300">
                    ✓ {consultQuote.creditPolicy}
                  </p>
                  <label className="flex items-start gap-2.5 text-[11px] text-slate-300 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      required
                      checked={agreedConsultFee}
                      onChange={(e) => setAgreedConsultFee(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#D4AF63]"
                    />
                    <span>
                      I review and agree to the ${consultQuote.fee} consultation fee (100% credited if I engage Egosa Legal PLLC within 14 days), subject to conflict-of-interest clearance.
                    </span>
                  </label>
                </div>
              )}

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Scheduling a consultation reserves time on our calendar subject to conflict-of-interest clearance and does not establish an attorney-client relationship until a formal written engagement agreement is signed.
              </p>

              <button
                type="submit"
                disabled={
                  submitting ||
                  Boolean(
                    consultQuote &&
                      (!name.trim() || !email.trim() || !phone.trim() || !agreedConsultFee)
                  )
                }
                className="w-full rounded-xl bg-[#080E1A] hover:bg-slate-800 disabled:opacity-50 text-[#D4AF63] font-bold py-3 text-xs uppercase tracking-wider transition cursor-pointer"
              >
                {submitting
                  ? "Reserving Consultation..."
                  : `Confirm ${selectedSlot.label} CT Appointment`}
              </button>
            </form>
          )}

          {/* STEP 3: CONFIRMED + .ICS DOWNLOAD */}
          {step === "confirmed" && confirmedAppt && (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div>
                <h4 className="font-editorial text-3xl font-semibold text-[#0B1324]">
                  Your Appointment Is Reserved
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  Confirmation ID:{" "}
                  <code className="bg-white border border-stone-200 px-2 py-0.5 rounded text-xs">
                    {confirmedAppt.id}
                  </code>
                </p>
              </div>

              <div className="max-w-md mx-auto rounded-2xl bg-white border border-stone-200 p-4 text-left text-sm space-y-1.5">
                <p>
                  <strong className="text-slate-500 font-medium">Date:</strong>{" "}
                  <span className="font-semibold text-[#0B1324]">
                    {formatDisplayDate(confirmedAppt.dateIso)}
                  </span>
                </p>
                <p>
                  <strong className="text-slate-500 font-medium">Time:</strong>{" "}
                  <span className="font-semibold text-[#0B1324]">
                    {format12h(confirmedAppt.startTime)} –{" "}
                    {format12h(confirmedAppt.endTime)} CT
                  </span>
                </p>
                <p>
                  <strong className="text-slate-500 font-medium">Matter:</strong>{" "}
                  <span className="font-semibold text-[#9A7632]">
                    {confirmedAppt.matterType}
                  </span>
                </p>
                <p>
                  <strong className="text-slate-500 font-medium">Client:</strong>{" "}
                  <span>
                    {confirmedAppt.clientName} ({confirmedAppt.email})
                  </span>
                </p>
                {confirmedAppt.meetingUrl && (
                  <div className="pt-2 mt-2 border-t border-stone-200 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1324]">
                      <Video className="w-4 h-4 text-[#9A7632]" />
                      Video Consultation Link:
                    </span>
                    <a
                      href={confirmedAppt.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#9A7632] hover:underline"
                    >
                      {confirmedAppt.meetingUrl.includes("meet.google.com")
                        ? "Open Google Meet"
                        : confirmedAppt.meetingUrl.includes("whereby.com")
                        ? "Open Whereby Room"
                        : "Open Video Room"}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <a
                  href={buildGoogleCalendarUrl(confirmedAppt)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] font-bold px-5 py-2.5 text-xs uppercase tracking-wider transition"
                >
                  <Calendar className="w-4 h-4" />
                  Add to Google Calendar
                </a>
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-2 rounded-full bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] font-bold px-5 py-2.5 text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Apple / Outlook (.ics)
                </button>
                <button
                  type="button"
                  onClick={handleCloseReset}
                  className="rounded-full border border-stone-300 hover:border-slate-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
