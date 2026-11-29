"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  RotateCcw,
  Scale,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { FIRM_INFO } from "@/lib/knowledge";
import { ChatApiResponse, ChatMessage, IntakeData, PriorityLevel } from "@/lib/types";

interface AssistantWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  externalPrompt?: string | null;
  onExternalPromptConsumed?: () => void;
  onOpenBooking: (context: {
    leadId: string | null;
    sessionId: string;
    intake: IntakeData;
    escalated: boolean;
  }) => void;
}

const QUICK_QUESTIONS = [
  "Do I need an LLC?",
  "Difference between an LLC and S-Corp?",
  "Wills vs. Revocable Living Trusts?",
  "1099 contractor vs. W-2 employee basics",
  "My business partner misused company funds",
];

function createInitialGreeting(): ChatMessage {
  return {
    id: `msg_welcome_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    role: "assistant",
    content: FIRM_INFO.greeting,
    timestamp: new Date().toISOString(),
  };
}

export default function AssistantWidget({
  isOpen,
  onToggle,
  externalPrompt,
  onExternalPromptConsumed,
  onOpenBooking,
}: AssistantWidgetProps) {
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([createInitialGreeting()]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"education" | "intake" | "escalation">("education");
  const [intake, setIntake] = useState<IntakeData>({});
  const [escalated, setEscalated] = useState(false);
  const [escalationReasons, setEscalationReasons] = useState<string[]>([]);
  const [priority, setPriority] = useState<PriorityLevel>("LOW");
  const [readyToForward, setReadyToForward] = useState(false);
  const [forwardedConfirmed, setForwardedConfirmed] = useState(false);
  const [receiptCopied, setReceiptCopied] = useState(false);
  const [suggestBooking, setSuggestBooking] = useState(false);
  const [leadId, setLeadId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSessionId(`sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (externalPrompt && externalPrompt.trim().length > 0) {
      onToggle(true);
      void sendMessageText(externalPrompt);
      onExternalPromptConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const sendMessageText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const activeSession =
      sessionId || `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    if (!sessionId) setSessionId(activeSession);

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSession,
          messages: nextMessages,
          intake,
          previouslyEscalated: escalated,
          previousReasons: escalationReasons,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Chat request failed");
      }

      const typed: ChatApiResponse = data;

      const aiMsg: ChatMessage = {
        id: `msg_${Date.now()}_a`,
        role: "assistant",
        content: typed.reply,
        timestamp: new Date().toISOString(),
        escalated: typed.escalated,
        escalationTriggers: typed.escalationReasons,
        readyToForward: typed.readyToForward,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setMode(typed.mode || "intake");
      setIntake(typed.intake || {});
      setEscalated(typed.escalated);
      setEscalationReasons(typed.escalationReasons || []);
      setPriority(typed.priority);
      setReadyToForward(typed.readyToForward);
      setSuggestBooking(typed.suggestBooking);
      setLeadId(typed.leadId);

      if (
        typed.readyToForward &&
        /\b(yes|yeah|sure|please|go ahead|confirm|send|forward|ok|okay)\b/i.test(trimmed)
      ) {
        setForwardedConfirmed(true);
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes("wait")
          ? err.message
          : "I apologize—I encountered a temporary connection issue. Please try sending your message again, or click Book Appointment below to reach Egosa Legal PLLC directly.";
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_${Date.now()}_err`,
          role: "assistant",
          content: msg,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmForwardClick = async () => {
    if (!leadId) {
      await sendMessageText("Yes, please forward my information to Egosa Legal PLLC.");
      setForwardedConfirmed(true);
      return;
    }

    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ forwarded: true }),
    });
    setForwardedConfirmed(true);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg_${Date.now()}_fwd`,
        role: "assistant",
        content:
          "Thank you! Your intake summary has been forwarded to Egosa Legal PLLC. A member of our firm will contact you shortly. You can also copy your summary receipt or schedule a consultation slot below.",
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const buildSummaryText = () =>
    [
      `Client Name: ${intake.clientName || "N/A"}`,
      `Email: ${intake.email || "N/A"}`,
      `Phone: ${intake.phone || "N/A"}`,
      `Business Name: ${intake.businessName || "N/A"}`,
      `Opposing Party: ${intake.opposingParty || "N/A"}`,
      `State: ${intake.state || "N/A"}`,
      `Matter Type: ${intake.matterType || "General Consultation"}`,
      `Summary: ${intake.summary || "N/A"}`,
      `Urgency: ${intake.urgency || "Standard"}`,
      `Preferred Contact Method: ${intake.preferredContactMethod || "Email"}`,
      `Preferred Consultation Time: ${intake.preferredConsultationTime || "Flexible"}`,
    ].join("\n");

  const handleCopyClientReceipt = () => {
    navigator.clipboard.writeText(buildSummaryText());
    setReceiptCopied(true);
    setTimeout(() => setReceiptCopied(false), 2000);
  };

  const handleReset = () => {
    setSessionId(`sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
    setMessages([createInitialGreeting()]);
    setMode("education");
    setIntake({});
    setEscalated(false);
    setEscalationReasons([]);
    setPriority("LOW");
    setReadyToForward(false);
    setForwardedConfirmed(false);
    setSuggestBooking(false);
    setLeadId(null);
  };

  const capturedCount = [
    intake.matterType,
    intake.clientName,
    intake.email || intake.phone,
    intake.state,
    intake.urgency,
    intake.preferredConsultationTime,
  ].filter(Boolean).length;

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => onToggle(true)}
          className="fixed bottom-6 right-6 z-40 group flex items-center gap-3.5 rounded-full bg-[#080E1A] hover:bg-[#101B30] text-white pl-3.5 pr-5 py-3 shadow-[0_20px_50px_rgba(8,14,26,0.45)] border border-[#C29B53]/45 transition-all hover:-translate-y-0.5 cursor-pointer"
          aria-label="Open Egosa Legal Virtual Assistant"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#D4AF63] to-[#A67F38] text-[#080E1A] shadow-inner">
            <Scale className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#080E1A]" />
          </span>
          <div className="text-left">
            <p className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[#D4AF63] leading-none mb-1">
              Legal Q&amp;A &amp; Intake
            </p>
            <p className="text-sm font-semibold tracking-tight leading-none">
              Egosa Virtual Assistant
            </p>
          </div>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[min(695px,calc(100vh-2rem))] rounded-2xl bg-[#FAF8F5] shadow-[0_25px_70px_rgba(8,14,26,0.38)] border border-stone-300/90 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#080E1A] text-white px-4 py-4 flex items-center justify-between shrink-0 border-b border-[#C29B53]/25">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#D4AF63] to-[#A67F38] text-[#080E1A] flex items-center justify-center font-bold shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight leading-tight">
                  Egosa Legal Virtual Assistant
                </h3>
                <p className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
                  EGOSA Legal PLLC • San Antonio, TX
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleReset}
                title="Start new conversation"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggle(false)}
                title="Minimize assistant"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mode + Intake Status Bar */}
          <div className="bg-stone-100 border-b border-stone-200 px-4 py-2 flex items-center justify-between gap-2 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <BookOpen className="w-3.5 h-3.5 text-[#9A7632]" />
              {mode === "escalation"
                ? "Priority Escalation Mode"
                : mode === "intake" && capturedCount > 1
                ? "Guided Intake Mode"
                : "Legal Education & Intake"}
            </span>
            {capturedCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#080E1A] bg-white border border-stone-200 rounded-full px-2.5 py-0.5">
                Intake {Math.min(capturedCount, 6)}/6
                {priority === "HIGH" && (
                  <span className="ml-1 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </span>
            ) : (
              <span className="text-[10px] text-slate-500">Not legal advice</span>
            )}
          </div>

          {/* Escalation Alert Banner */}
          {escalated && (
            <div className="bg-amber-50 border-b border-amber-200/90 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-start gap-2 text-xs text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold leading-snug">
                    Attorney Escalation Recommended
                  </p>
                  {escalationReasons.length > 0 && (
                    <p className="text-[11px] text-amber-800">
                      Flagged: {escalationReasons.slice(0, 2).join(", ")}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() =>
                  onOpenBooking({ leadId, sessionId, intake, escalated: true })
                }
                className="rounded-lg bg-[#080E1A] hover:bg-slate-800 text-[#D4AF63] text-xs font-semibold px-3 py-1.5 shrink-0 transition cursor-pointer"
              >
                Priority Consult
              </button>
            </div>
          )}

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 chat-scroll">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[87%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#080E1A] text-white rounded-br-xs shadow-xs"
                      : "bg-white text-slate-800 border border-stone-200/90 rounded-bl-xs shadow-2xs"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Quick Starter Chips on initial state */}
            {messages.length === 1 && !loading && (
              <div className="pt-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.16em] mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B58D43]" />
                  Legal Education &amp; Intake Topics
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => void sendMessageText(q)}
                      className="text-left text-xs bg-white hover:bg-[#FAF3E6] hover:border-[#C29B53] text-slate-700 border border-stone-200 rounded-xl px-3 py-1.5 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action Card when ready to forward */}
            {readyToForward && !forwardedConfirmed && !loading && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-3.5 space-y-2.5">
                <p className="text-xs font-semibold text-emerald-950">
                  Confirm Forwarding Intake Summary to Egosa Legal PLLC
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleConfirmForwardClick}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold px-3 py-2 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Yes, Forward to Egosa Legal PLLC
                  </button>
                  <button
                    onClick={handleCopyClientReceipt}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold px-3 py-2 transition cursor-pointer"
                  >
                    {receiptCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Summary
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Post-Forwarding Receipt + Email + Calendar Actions */}
            {forwardedConfirmed && !loading && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    onOpenBooking({ leadId, sessionId, intake, escalated })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] text-[#080E1A] font-semibold text-xs px-3.5 py-2 shadow-xs transition cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Schedule Consultation
                </button>
                <button
                  onClick={handleCopyClientReceipt}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-300 text-slate-700 font-semibold text-xs px-3 py-2 transition cursor-pointer"
                >
                  {receiptCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Receipt Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy My Receipt
                    </>
                  )}
                </button>
                <a
                  href={`mailto:contact@egosalegal.com?subject=${encodeURIComponent(
                    `Consultation Inquiry — ${intake.clientName || "Prospective Client"}`
                  )}&body=${encodeURIComponent(buildSummaryText())}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-300 text-slate-700 font-semibold text-xs px-3 py-2 transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email Copy
                </a>
              </div>
            )}

            {!forwardedConfirmed && suggestBooking && !readyToForward && !loading && (
              <div className="flex justify-start">
                <button
                  onClick={() =>
                    onOpenBooking({ leadId, sessionId, intake, escalated })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF63] to-[#B89043] hover:opacity-95 text-[#080E1A] font-semibold text-xs px-4 py-2.5 shadow-xs transition cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Schedule Attorney Consultation
                </button>
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-xs px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#B58D43] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#B58D43] animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-[#B58D43] animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessageText(input);
            }}
            className="border-t border-stone-200 bg-white p-3 shrink-0"
          >
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a legal question or describe your matter..."
                className="flex-1 rounded-xl border border-stone-300 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#080E1A] focus:bg-white focus:outline-none transition"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-xl bg-[#080E1A] hover:bg-slate-800 disabled:opacity-40 text-[#D4AF63] p-2.5 transition cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 px-1">
              <span>Do not share SSNs or privileged secrets in chat.</span>
              <button
                type="button"
                onClick={() =>
                  onOpenBooking({ leadId, sessionId, intake, escalated })
                }
                className="text-[#9A7632] hover:text-[#080E1A] font-semibold underline cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
