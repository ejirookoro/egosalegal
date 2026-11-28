"use client";

import React, { useEffect, useState } from "react";
import AssistantWidget from "@/components/AssistantWidget";
import BookingModal from "@/components/BookingModal";
import { IntakeData } from "@/lib/types";

/**
 * Standalone embeddable Virtual Assistant page (/embed)
 * Used by public/widget.js so https://egosalegal.com/ can embed the assistant
 * with a single <script> tag on any web platform.
 */
export default function EmbedWidgetPage() {
  const [isOpen, setIsOpen] = useState(true);
  const [bookingUrl, setBookingUrl] = useState(
    "https://calendly.com/egosa-legal/consultation"
  );
  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    leadId: string | null;
    sessionId?: string;
    intake?: IntakeData;
    escalated?: boolean;
  }>({ open: false, leadId: null });

  useEffect(() => {
    document.body.style.background = "transparent";
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings?.bookingUrl) setBookingUrl(d.settings.bookingUrl);
      })
      .catch(() => {});
  }, []);

  const handleToggle = (open: boolean) => {
    setIsOpen(open);
    if (typeof window !== "undefined" && window.parent !== window) {
      window.parent.postMessage(
        { type: "EGOSA_WIDGET_RESIZE", open },
        "*"
      );
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <AssistantWidget
        isOpen={isOpen}
        onToggle={handleToggle}
        onOpenBooking={({ leadId, sessionId, intake, escalated }) => {
          setBookingModal({ open: true, leadId, sessionId, intake, escalated });
          if (typeof window !== "undefined" && window.parent !== window) {
            window.parent.postMessage(
              { type: "EGOSA_WIDGET_MODAL", open: true },
              "*"
            );
          }
        }}
      />
      <BookingModal
        isOpen={bookingModal.open}
        onClose={() => {
          setBookingModal((prev) => ({ ...prev, open: false }));
          if (typeof window !== "undefined" && window.parent !== window) {
            window.parent.postMessage(
              { type: "EGOSA_WIDGET_MODAL", open: false },
              "*"
            );
          }
        }}
        bookingUrl={bookingUrl}
        leadId={bookingModal.leadId}
        sessionId={bookingModal.sessionId}
        prefilledIntake={bookingModal.intake}
        escalated={bookingModal.escalated}
      />
    </div>
  );
}
