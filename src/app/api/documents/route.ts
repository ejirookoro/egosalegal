import { NextRequest, NextResponse } from "next/server";
import {
  generateLegalDocumentDraft,
  signOrderDownloadToken,
} from "@/lib/doc-generator";
import {
  createDocumentOrder,
  getDocumentOrders,
  getSettings,
  upsertLeadSession,
} from "@/lib/lead-store";
import {
  calculateDocumentOrderPricing,
  getSelfServeDocumentById,
} from "@/lib/pricing-data";
import { checkRateLimit, isAdminAuthorized } from "@/lib/security";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await getDocumentOrders();
  const withTokens = orders.map((o) => ({
    ...o,
    accessToken: signOrderDownloadToken(o.id),
  }));
  return NextResponse.json({ orders: withTokens });
}

export async function POST(req: NextRequest) {
  const rate = checkRateLimit(req, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many document generation requests. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const serviceId = typeof body.serviceId === "string" ? body.serviceId.trim() : "";
    const clientName =
      typeof body.clientName === "string" ? body.clientName.trim() : "";
    const clientEmail =
      typeof body.clientEmail === "string" ? body.clientEmail.trim() : "";
    const clientPhone =
      typeof body.clientPhone === "string" ? body.clientPhone.trim() : "";
    const selectedAddOnIds: string[] = Array.isArray(body.selectedAddOnIds)
      ? body.selectedAddOnIds.filter((x: unknown) => typeof x === "string")
      : [];
    const includeMembership: "none" | "monthly" | "annual" =
      body.includeMembership === "monthly" || body.includeMembership === "annual"
        ? body.includeMembership
        : "none";
    const rawInputs: Record<string, string> =
      body.inputs && typeof body.inputs === "object" ? body.inputs : {};

    const docDef = getSelfServeDocumentById(serviceId);
    if (!docDef) {
      return NextResponse.json(
        { error: "Please select a valid legal document." },
        { status: 400 }
      );
    }

    if (!clientName || !clientEmail) {
      return NextResponse.json(
        { error: "Please enter your full name and email address to generate your document." },
        { status: 400 }
      );
    }

    const sanitizedInputs: Record<string, string> = {};
    for (const field of docDef.fields) {
      const val = String(rawInputs[field.key] || "").trim().slice(0, 1500);
      if (field.required && !val) {
        return NextResponse.json(
          { error: `Please complete required field: ${field.label}` },
          { status: 400 }
        );
      }
      sanitizedInputs[field.key] = val;
    }

    // Automated server-side pricing & add-on billing calculation
    const pricing = calculateDocumentOrderPricing({
      serviceId: docDef.id,
      selectedAddOnIds,
      includeMembership,
    });

    const settings = await getSettings();

    // Automated complexity-tiered legal document generation (completely transparent to user)
    const drafted = await generateLegalDocumentDraft({
      doc: docDef,
      clientName,
      inputs: sanitizedInputs,
      settings,
    });

    const wantsAttorneyReview = selectedAddOnIds.includes("attorney_review");
    const wantsRush = selectedAddOnIds.includes("rush_priority");

    const order = await createDocumentOrder({
      serviceId: docDef.id,
      serviceName: docDef.name,
      category: docDef.category,
      clientName,
      clientEmail,
      clientPhone,
      addOns: pricing.addOnsBreakdown.map((a) => a.id),
      membershipPlan: includeMembership,
      basePrice: pricing.basePrice,
      totalPrice: pricing.total,
      status: wantsAttorneyReview ? "Attorney Review Requested" : "Generated",
      inputs: sanitizedInputs,
      documentTitle: drafted.title,
      documentBody: drafted.body,
    });

    // Also record in the Attorney CRM so counsel has visibility (especially if Attorney Review or Rush was requested)
    await upsertLeadSession({
      sessionId: `docorder_${order.id}`,
      priority: wantsAttorneyReview || wantsRush ? "HIGH" : "MEDIUM",
      escalated: wantsRush,
      escalationReasons: [
        ...(wantsAttorneyReview ? ["Attorney Document Review Requested"] : []),
        ...(wantsRush ? ["24-Hour Priority Rush Processing"] : []),
      ],
      forwarded: true,
      messages: [],
      intake: {
        clientName,
        email: clientEmail,
        phone: clientPhone || undefined,
        state: "Texas",
        matterType: `Self-Serve Document: ${docDef.name}`,
        urgency: wantsRush
          ? "Priority Rush (24-Hr Queue)"
          : wantsAttorneyReview
          ? "Attorney Review Add-On"
          : "Self-Serve Instant Order",
        preferredContactMethod: "Email",
        summary: `Order ${order.id} • Total Billed: $${pricing.total.toFixed(
          2
        )}${
          pricing.addOnsBreakdown.length > 0
            ? ` • Add-Ons: ${pricing.addOnsBreakdown.map((a) => a.name).join(", ")}`
            : ""
        }`,
      },
    });

    const token = signOrderDownloadToken(order.id);
    const wordDownloadUrl = `/api/documents/${order.id}/download?format=doc&token=${token}`;
    const printPdfUrl = `/api/documents/${order.id}/download?format=html&token=${token}`;

    return NextResponse.json({
      order: {
        id: order.id,
        createdAt: order.createdAt,
        serviceId: order.serviceId,
        serviceName: order.serviceName,
        category: order.category,
        clientName: order.clientName,
        clientEmail: order.clientEmail,
        basePrice: order.basePrice,
        totalPrice: order.totalPrice,
        addOnsBreakdown: pricing.addOnsBreakdown,
        membershipFee: pricing.membershipFee,
        membershipPlan: order.membershipPlan,
        status: order.status,
        documentTitle: order.documentTitle,
        documentBody: order.documentBody,
      },
      documentUrl: printPdfUrl,
      wordDownloadUrl,
      printPdfUrl,
    });
  } catch (error) {
    console.error("Error in POST /api/documents:", error);
    return NextResponse.json(
      { error: "Unable to generate legal document right now. Please try again." },
      { status: 500 }
    );
  }
}
