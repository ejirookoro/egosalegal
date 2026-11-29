import { NextRequest, NextResponse } from "next/server";
import { generateAssistantResponse } from "@/lib/ai-engine";
import { sanitizeSensitivePii } from "@/lib/escalation";
import { upsertLeadSession } from "@/lib/lead-store";
import { checkRateLimit } from "@/lib/security";
import { ChatApiResponse, ChatMessage, IntakeData } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(req, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many messages sent. Please wait ${rate.retryAfterSec} seconds and try again.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const sessionId: string = body.sessionId || `sess_${Date.now()}`;
    const rawMessages: ChatMessage[] = Array.isArray(body.messages)
      ? body.messages
      : [];
    const existingIntake: IntakeData = body.intake || {};
    const previouslyEscalated = Boolean(body.previouslyEscalated);
    const previousReasons: string[] = Array.isArray(body.previousReasons)
      ? body.previousReasons
      : [];

    if (rawMessages.length === 0) {
      return NextResponse.json(
        { error: "At least one message is required." },
        { status: 400 }
      );
    }

    // Sanitize sensitive PII (SSNs / card numbers) & cap message length
    let anyPiiRedacted = false;
    const messages: ChatMessage[] = rawMessages.slice(-24).map((m) => {
      const capped = String(m.content || "").slice(0, 2000);
      if (m.role === "user") {
        const { sanitizedText, piiRedacted } = sanitizeSensitivePii(capped);
        if (piiRedacted) anyPiiRedacted = true;
        return { ...m, content: sanitizedText };
      }
      return { ...m, content: capped };
    });

    const aiResult = await generateAssistantResponse({
      messages,
      existingIntake,
      previouslyEscalated,
      previousReasons,
      piiRedacted: anyPiiRedacted,
    });

    const assistantMessage: ChatMessage = {
      id: `msg_${Date.now()}_ai`,
      role: "assistant",
      content: aiResult.reply,
      timestamp: new Date().toISOString(),
      escalated: aiResult.escalated,
      escalationTriggers: aiResult.escalationReasons,
      readyToForward: aiResult.readyToForward,
    };

    const fullTranscript = [...messages, assistantMessage];

    const lastUserText =
      [...messages].reverse().find((m) => m.role === "user")?.content || "";
    const prevAiText =
      messages.length >= 2
        ? [...messages]
            .slice(0, -1)
            .reverse()
            .find((m) => m.role === "assistant")?.content || ""
        : "";
    const confirmedForward =
      /forward this information to egosa legal/i.test(prevAiText) &&
      /\b(yes|yeah|sure|please|go ahead|confirm|send|forward|ok|okay)\b/i.test(
        lastUserText
      );

    let savedLeadId = `lead_${Date.now()}`;
    let savedIntake = aiResult.extractedIntake;
    try {
      const lead = await upsertLeadSession({
        sessionId,
        intake: aiResult.extractedIntake,
        priority: aiResult.priority,
        escalated: aiResult.escalated,
        escalationReasons: aiResult.escalationReasons,
        messages: fullTranscript,
        forwarded: confirmedForward,
      });
      savedLeadId = lead.id;
      savedIntake = lead.intake;

      // Optional external webhook hook (e.g. Zapier / Clio Grow / Make / Slack)
      if (confirmedForward && process.env.INTAKE_WEBHOOK_URL) {
        fetch(process.env.INTAKE_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: "lead.forwarded", lead }),
        }).catch(() => {});
      }
    } catch (dbErr) {
      console.warn("Non-fatal lead persistence warning in /api/chat:", dbErr);
    }

    const payload: ChatApiResponse = {
      reply: aiResult.reply,
      mode: aiResult.mode,
      piiRedacted: anyPiiRedacted,
      escalated: aiResult.escalated,
      escalationReasons: aiResult.escalationReasons,
      priority: aiResult.priority,
      intake: savedIntake,
      readyToForward: aiResult.readyToForward,
      suggestBooking: aiResult.suggestBooking,
      leadId: savedLeadId,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("Error in /api/chat:", error);
    return NextResponse.json(
      { error: "Unable to process message right now." },
      { status: 500 }
    );
  }
}
