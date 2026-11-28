"use client";

import React, { useEffect, useState } from "react";
import AssistantWidget from "@/components/AssistantWidget";
import BookingModal from "@/components/BookingModal";
import { IntakeData } from "@/lib/types";

export default function EmbedWidgetPage() {
  const [isOpen, setIsOpen] = useState(true);
  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    leadId: string | null;
    sessionId?: string;
    intake?: IntakeData;
    escalated?: boolean;
  }>({ open: false, leadId: null });

  useEffect(() => {
    document.body.style.background = "transparent";
  }, []);

  const handleToggle = (open: boolean) => {
    setIsOpen(open);
    if (typeof window !== "undefined" && window.parent !== window) {
      window.parent.postMessage({ type: "EGOSA_WIDGET_RESIZE", open }, "*");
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
        leadId={bookingModal.leadId}
        sessionId={bookingModal.sessionId}
        prefilledIntake={bookingModal.intake}
        escalated={bookingModal.escalated}
      />
    </div>
  );
}
