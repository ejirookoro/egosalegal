import { NextRequest, NextResponse } from "next/server";
import { analyzeEscalationAndPriority, inferMatterCategory } from "@/lib/escalation";
import {
  exportSqliteSnapshot,
  getDatabaseMetadata,
  getLeads,
  upsertLeadSession,
} from "@/lib/lead-store";
import { checkRateLimit, isAdminAuthorized } from "@/lib/security";
import { IntakeData } from "@/lib/types";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const format = req.nextUrl.searchParams.get("format");

  if (format === "sqlite") {
    const dbBuffer = exportSqliteSnapshot();
    return new NextResponse(new Uint8Array(dbBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/x-sqlite3",
        "Content-Disposition": `attachment; filename="egosa-legal-${new Date()
          .toISOString()
          .slice(0, 10)}.sqlite"`,
      },
    });
  }

  const leads = getLeads();
  const database = getDatabaseMetadata();

  const stats = {
    total: leads.length,
    highPriority: leads.filter((l) => l.priority === "HIGH").length,
    escalated: leads.filter((l) => l.escalated).length,
    forwarded: leads.filter((l) => l.forwarded).length,
    scheduled: leads.filter(
      (l) => l.status === "Consultation Scheduled" || l.consultationClicked
    ).length,
  };

  return NextResponse.json({ leads, stats, database });
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(req, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const intake: IntakeData = body.intake || {};
    const sessionId: string =
      body.sessionId || `webform_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    if (!intake.matterType && intake.summary) {
      intake.matterType = inferMatterCategory(intake.summary) || "General Consultation";
    }

    const combinedText = `${intake.matterType || ""} ${intake.summary || ""} ${
      intake.urgency || ""
    }`;
    const analysis = analyzeEscalationAndPriority(combinedText, intake);

    const lead = upsertLeadSession({
      sessionId,
      intake,
      priority: body.priority || analysis.priority,
      escalated: body.escalated ?? analysis.escalated,
      escalationReasons: analysis.escalationReasons,
      messages: Array.isArray(body.messages) ? body.messages : [],
      forwarded: body.forwarded ?? true,
      consultationClicked: Boolean(body.consultationClicked),
    });

    if (process.env.INTAKE_WEBHOOK_URL) {
      fetch(process.env.INTAKE_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "lead.created", lead }),
      }).catch(() => {});
    }

    return NextResponse.json({ lead }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/leads:", error);
    return NextResponse.json(
      { error: "Failed to save lead information." },
      { status: 500 }
    );
  }
}
