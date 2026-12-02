import { NextRequest, NextResponse } from "next/server";
import {
  evaluateUseCaseProposal,
  PUBLIC_USE_CASE_SCENARIOS,
  signEngagementSummaryToken,
  verifyEngagementQuoteToken,
} from "@/lib/firm-fee-engine";
import {
  createEngagementCommitment,
  findEligible14DaySelfServeOrder,
  getEngagementCommitments,
  upsertLeadSession,
} from "@/lib/lead-store";
import { checkRateLimit, isAdminAuthorized } from "@/lib/security";

export async function GET(req: NextRequest) {
  const adminMode = req.nextUrl.searchParams.get("admin") === "1";
  if (adminMode) {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const commitments = await getEngagementCommitments();
    return NextResponse.json({
      commitments: commitments.map((c) => ({
        ...c,
        accessToken: signEngagementSummaryToken(c.id),
      })),
    });
  }

  // Public metadata returns ONLY scenario labels & scope descriptions — zero prices
  return NextResponse.json({ scenarios: PUBLIC_USE_CASE_SCENARIOS });
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(req, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const action = body.action === "accept" ? "accept" : "quote";
    const scenarioId =
      typeof body.scenarioId === "string" ? body.scenarioId.trim() : "";
    const clientName =
      typeof body.clientName === "string" ? body.clientName.trim() : "";
    const clientEmail =
      typeof body.clientEmail === "string" ? body.clientEmail.trim() : "";
    const clientPhone =
      typeof body.clientPhone === "string" ? body.clientPhone.trim() : "";
    const businessName =
      typeof body.businessName === "string" ? body.businessName.trim() : "";
    const opposingParty =
      typeof body.opposingParty === "string" ? body.opposingParty.trim() : "";
    const state =
      typeof body.state === "string" && body.state.trim()
        ? body.state.trim()
        : "Texas";
    const matterSummary =
      typeof body.matterSummary === "string"
        ? body.matterSummary.trim().slice(0, 1500)
        : "";
    const rushRequested = Boolean(body.rushRequested);
    const explicitOrderId =
      typeof body.selfServeOrderId === "string"
        ? body.selfServeOrderId.trim()
        : undefined;

    if (!scenarioId || !clientName || !clientEmail || !clientPhone) {
      return NextResponse.json(
        {
          error:
            "Please complete your matter scenario, full name, email address, and phone number.",
        },
        { status: 400 }
      );
    }

    const eligibleCredit = await findEligible14DaySelfServeOrder({
      clientEmail,
      explicitOrderId,
    });

    const proposal = evaluateUseCaseProposal({
      scenarioId,
      clientEmail,
      rushRequested,
      eligibleSelfServeCreditAmount: eligibleCredit?.creditAmount,
      creditedOrderId: eligibleCredit?.orderId,
    });

    if (!proposal) {
      return NextResponse.json(
        { error: "Invalid legal use-case selection." },
        { status: 400 }
      );
    }

    if (action === "quote") {
      return NextResponse.json({ proposal });
    }

    // Step 4: Client Fee Agreement & Engagement Commitment
    const quoteToken =
      typeof body.quoteToken === "string" ? body.quoteToken.trim() : "";
    const agreedToScopeAndFee = Boolean(body.agreedToScopeAndFee);
    const electronicSignature =
      typeof body.electronicSignature === "string"
        ? body.electronicSignature.trim()
        : "";

    if (!agreedToScopeAndFee || electronicSignature.length < 2) {
      return NextResponse.json(
        {
          error:
            "Please check the Scope & Fee Agreement box and enter your full legal name acknowledgment to proceed.",
        },
        { status: 400 }
      );
    }

    const validToken = verifyEngagementQuoteToken(
      {
        scenarioId: proposal.scenarioId,
        email: clientEmail,
        finalAgreedFee: proposal.finalAgreedFee,
        rushRequested: proposal.rushRequested,
        creditedOrderId: proposal.creditedOrderId,
      },
      quoteToken
    );

    if (!validToken) {
      return NextResponse.json(
        {
          error:
            "Your quote parameters changed. Please review the updated proposal and confirm again.",
          proposal,
        },
        { status: 409 }
      );
    }

    const commitment = await createEngagementCommitment({
      trackId: proposal.trackId,
      scenarioId: proposal.scenarioId,
      serviceTitle: proposal.serviceTitle,
      billingBasis: proposal.billingBasis,
      clientName,
      clientEmail,
      clientPhone,
      businessName,
      opposingParty: opposingParty || "N/A",
      state,
      matterSummary,
      baseFee: proposal.baseFee,
      rushRequested: proposal.rushRequested,
      rushSurcharge: proposal.rushSurcharge,
      selfServeCreditApplied: proposal.selfServeCreditApplied,
      creditedOrderId: proposal.creditedOrderId,
      agreedFee: proposal.finalAgreedFee,
      deliverables: proposal.deliverables,
      turnaroundAndRevisions: proposal.turnaroundAndRevisions,
      electronicSignature,
    });

    // Record high-priority entry in Attorney CRM
    await upsertLeadSession({
      sessionId: `engage_${commitment.id}`,
      priority: "HIGH",
      escalated: proposal.rushRequested,
      escalationReasons: [
        "Client Agreed to Firm Engagement Fee",
        ...(proposal.rushRequested ? ["24–48hr Priority Rush Requested"] : []),
      ],
      forwarded: true,
      messages: [],
      intake: {
        clientName,
        email: clientEmail,
        phone: clientPhone,
        businessName: businessName || "N/A",
        opposingParty: opposingParty || "N/A",
        state,
        matterType: `Firm Engagement: ${proposal.serviceTitle}`,
        urgency: proposal.rushRequested
          ? "Priority Rush (24–48 hrs)"
          : "Committed to Retain Firm",
        preferredContactMethod: "Email / Phone",
        summary: `Agreed Fee: $${proposal.finalAgreedFee.toLocaleString()} (${
          proposal.billingBasis
        })${
          proposal.selfServeCreditApplied > 0
            ? ` [Includes -$${proposal.selfServeCreditApplied} 14-day self-serve credit from ${proposal.creditedOrderId}]`
            : ""
        } • Signed by: ${electronicSignature}${
          matterSummary ? ` • Notes: ${matterSummary}` : ""
        }`,
      },
    });

    const summaryToken = signEngagementSummaryToken(commitment.id);
    const summaryUrl = `/api/engagement/${commitment.id}/summary?token=${summaryToken}`;

    return NextResponse.json(
      {
        commitment: { ...commitment, accessToken: summaryToken },
        summaryUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error in POST /api/engagement:", err);
    return NextResponse.json(
      { error: "Unable to process engagement proposal right now." },
      { status: 500 }
    );
  }
}
