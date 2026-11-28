import { NextRequest, NextResponse } from "next/server";
import { getConfiguredProviderInfo } from "@/lib/ai-engine";
import { getSettings, updateSettings } from "@/lib/lead-store";
import { isAdminAuthorized } from "@/lib/security";

export async function GET() {
  const settings = await getSettings();
  const aiProvider = getConfiguredProviderInfo();
  return NextResponse.json({ settings, aiProvider });
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const settings = await updateSettings({
      firmName: body.firmName,
      domain: body.domain,
      firmEmail: body.firmEmail,
      billingEmail: body.billingEmail,
      calendarHostEmail: body.calendarHostEmail,
      videoMeetingUrl: body.videoMeetingUrl,
      location: body.location,
      officeHours: body.officeHours,
      timezone: body.timezone,
      availableDays: body.availableDays,
      dayStartHour: body.dayStartHour,
      dayEndHour: body.dayEndHour,
      slotDurationMin: body.slotDurationMin,
      blockedDates: body.blockedDates,
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error in PATCH /api/settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
