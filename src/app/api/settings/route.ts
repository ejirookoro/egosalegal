import { NextRequest, NextResponse } from "next/server";
import { getSettings, updateSettings } from "@/lib/lead-store";
import { isAdminAuthorized, isGlobalAdminAuthorized } from "@/lib/security";

export async function GET(req: NextRequest) {
  const full = await getSettings();
  const isGlobalAdmin = isGlobalAdminAuthorized(req);
  const isStaff = isAdminAuthorized(req);

  // ONLY Global Admin receives technical model-tier slot fields
  if (isGlobalAdmin) {
    return NextResponse.json({ settings: full });
  }

  const {
    docgenModelTier1: _t1,
    docgenModelTier2: _t2,
    docgenModelTier3: _t3,
    docgenCustomApiUrl: _cu,
    videoMeetingUrl,
    ...publicSettings
  } = full;
  void _t1;
  void _t2;
  void _t3;
  void _cu;

  // Attorneys & Firm Admins receive consultation schedule + private video room link, zero AI fields
  if (isStaff) {
    return NextResponse.json({
      settings: { ...publicSettings, videoMeetingUrl },
    });
  }

  // Public visitors receive only public office schedule & contact info
  return NextResponse.json({ settings: publicSettings });
}

export async function PATCH(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const isGlobalAdmin = isGlobalAdminAuthorized(req);

  try {
    const body = await req.json();
    const patch: Record<string, string | undefined> = {
      firmName: body.firmName,
      domain: body.domain,
      firmEmail: body.firmEmail,
      billingEmail: body.billingEmail,
      videoMeetingUrl: body.videoMeetingUrl,
      location: body.location,
      officeHours: body.officeHours,
      timezone: body.timezone,
      availableDays: body.availableDays,
      dayStartHour: body.dayStartHour,
      dayEndHour: body.dayEndHour,
      slotDurationMin: body.slotDurationMin,
      blockedDates: body.blockedDates,
    };

    // Only Global Admin may modify AI model tier slots
    if (isGlobalAdmin) {
      patch.docgenModelTier1 = body.docgenModelTier1;
      patch.docgenModelTier2 = body.docgenModelTier2;
      patch.docgenModelTier3 = body.docgenModelTier3;
      patch.docgenCustomApiUrl = body.docgenCustomApiUrl;
    }

    const settings = await updateSettings(patch);
    if (!isGlobalAdmin) {
      const {
        docgenModelTier1: _a,
        docgenModelTier2: _b,
        docgenModelTier3: _c,
        docgenCustomApiUrl: _d,
        ...cleanSettings
      } = settings;
      void _a;
      void _b;
      void _c;
      void _d;
      return NextResponse.json({ settings: cleanSettings });
    }
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error in PATCH /api/settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
