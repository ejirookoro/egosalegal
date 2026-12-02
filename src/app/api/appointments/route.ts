import { NextRequest, NextResponse } from "next/server";
import { getConsultationFeeForDuration } from "@/lib/firm-fee-engine";
import {
  createAppointment,
  getAppointments,
  getAvailableSlotsForDate,
  getSettings,
} from "@/lib/lead-store";
import { checkRateLimit, isAdminAuthorized } from "@/lib/security";

export async function GET(req: NextRequest) {
  const dateParam = req.nextUrl.searchParams.get("date");
  const allParam = req.nextUrl.searchParams.get("all");

  if (allParam === "1") {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const appointments = await getAppointments();
    return NextResponse.json({ appointments });
  }

  const settings = await getSettings();

  if (dateParam) {
    const availability = await getAvailableSlotsForDate(dateParam);
    const dur = Number(settings.slotDurationMin || 30);
    const consultPricing = getConsultationFeeForDuration(dur);
    return NextResponse.json({
      ...availability,
      timezone: settings.timezone,
      slotDurationMin: dur,
      consultationQuote: consultPricing,
    });
  }

  const days: { dateIso: string; available: boolean; slotCount: number }[] = [];
  const base = new Date();
  for (let i = 0; i < 28; i++) {
    const d = new Date(base.getTime() + i * 86_400_000);
    const iso = d.toLocaleDateString("en-CA", {
      timeZone: settings.timezone || "America/Chicago",
    });
    if (days.some((x) => x.dateIso === iso)) continue;
    const res = await getAvailableSlotsForDate(iso);
    days.push({
      dateIso: iso,
      available: res.available,
      slotCount: res.slots.length,
    });
  }

  return NextResponse.json({
    timezone: settings.timezone,
    slotDurationMin: Number(settings.slotDurationMin || 30),
    availableDays: settings.availableDays,
    days,
  });
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(req, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const {
      leadId,
      sessionId,
      dateIso,
      startTime,
      clientName,
      email,
      phone,
      state,
      matterType,
      opposingParty,
      notes,
      escalated,
    } = body;

    if (!dateIso || !startTime || !clientName || !email || !phone || !matterType) {
      return NextResponse.json(
        { error: "Please complete date, time, name, email, phone, and matter type." },
        { status: 400 }
      );
    }

    const result = await createAppointment({
      leadId,
      sessionId,
      dateIso,
      startTime,
      clientName,
      email,
      phone,
      state,
      matterType,
      opposingParty,
      notes,
      escalated,
    });

    if (result.conflict || !result.appointment) {
      return NextResponse.json(
        {
          error:
            "That time slot was just reserved. Please select another available time.",
        },
        { status: 409 }
      );
    }

    if (process.env.INTAKE_WEBHOOK_URL) {
      fetch(process.env.INTAKE_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "appointment.booked",
          appointment: result.appointment,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ appointment: result.appointment }, { status: 201 });
  } catch (err) {
    console.error("Error in POST /api/appointments:", err);
    return NextResponse.json(
      { error: "Unable to book consultation right now." },
      { status: 500 }
    );
  }
}
