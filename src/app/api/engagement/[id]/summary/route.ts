import { NextRequest, NextResponse } from "next/server";
import { verifyEngagementSummaryToken } from "@/lib/firm-fee-engine";
import { getEngagementCommitmentById } from "@/lib/lead-store";
import { isAdminAuthorized } from "@/lib/security";

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const token = req.nextUrl.searchParams.get("token") || "";

  if (!isAdminAuthorized(req) && !verifyEngagementSummaryToken(id, token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rec = await getEngagementCommitmentById(id);
  if (!rec) {
    return NextResponse.json({ error: "Record not found" }, { status: 404 });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Preliminary Scope &amp; Fee Acceptance — ${escapeHtml(rec.id)}</title>
<style>
  body { margin: 0; background: #eef2f6; font-family: Georgia, "Times New Roman", serif; color: #0f172a; }
  .toolbar { background: #080E1A; color: #fff; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; font-family: system-ui, sans-serif; }
  .btn { background: #D4AF63; color: #080E1A; border: none; border-radius: 999px; padding: 8px 18px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .sheet { max-width: 8.2in; margin: 28px auto; background: #fff; padding: 0.85in 0.95in; box-shadow: 0 20px 50px rgba(8,14,26,0.12); }
  h1 { font-size: 18pt; margin: 0 0 4pt 0; color: #080E1A; }
  .sub { font-family: system-ui, sans-serif; font-size: 10pt; color: #64748b; border-bottom: 2px solid #080E1A; padding-bottom: 12pt; margin-bottom: 18pt; }
  .box { background: #FAF8F5; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14pt; margin: 14pt 0; font-size: 10.5pt; line-height: 1.6; }
  .fee-row { display: flex; justify-content: space-between; padding: 5pt 0; border-bottom: 1px solid #e2e8f0; }
  .fee-total { display: flex; justify-content: space-between; padding-top: 10pt; font-size: 13pt; font-weight: bold; color: #080E1A; }
  .sig { margin-top: 22pt; padding-top: 12pt; border-top: 1px solid #cbd5e1; font-size: 10.5pt; line-height: 1.6; }
  @media print { body { background: #fff; } .toolbar { display: none; } .sheet { box-shadow: none; margin: 0; padding: 0.5in; } }
</style>
</head>
<body>
  <div class="toolbar">
    <span><strong style="color:#D4AF63;">EGOSA LEGAL PLLC</strong> • Preliminary Engagement &amp; Fee Acceptance Summary</span>
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <h1>Preliminary Scope &amp; Automated Fee Acceptance</h1>
    <div class="sub">
      <strong>Egosa Legal PLLC</strong> • Principal Office: San Antonio, Texas • contact@egosalegal.com<br/>
      Reference ID: ${escapeHtml(rec.id)} • Recorded: ${escapeHtml(new Date(rec.createdAt).toLocaleString())} • Status: ${escapeHtml(rec.status)}
    </div>

    <div class="box">
      <strong>Prospective Client:</strong> ${escapeHtml(rec.clientName)} (${escapeHtml(rec.clientEmail)} • ${escapeHtml(rec.clientPhone)})<br/>
      <strong>Business / Organization:</strong> ${escapeHtml(rec.businessName || "N/A")} • <strong>Jurisdiction:</strong> ${escapeHtml(rec.state)}<br/>
      <strong>Counterparty / Opposing Party (Conflict Check):</strong> ${escapeHtml(rec.opposingParty || "N/A")}<br/>
      ${rec.matterSummary ? `<strong>Matter Context:</strong> ${escapeHtml(rec.matterSummary)}<br/>` : ""}
    </div>

    <h3 style="margin-bottom:6pt;text-transform:uppercase;font-size:11pt;letter-spacing:0.05em;color:#9A7632;">Matched Legal Scope &amp; Deliverables</h3>
    <p style="margin:0 0 6pt 0;"><strong>Engagement Service:</strong> ${escapeHtml(rec.serviceTitle)} (${escapeHtml(rec.billingBasis)})</p>
    <p style="margin:0 0 6pt 0;"><strong>Deliverables:</strong> ${escapeHtml(rec.deliverables)}</p>
    <p style="margin:0 0 12pt 0;"><strong>Turnaround &amp; Revision Scope:</strong> ${escapeHtml(rec.turnaroundAndRevisions)}</p>

    <div class="box">
      <div class="fee-row"><span>Base Firm Fee</span><span>$${rec.baseFee.toLocaleString()} USD</span></div>
      ${rec.rushRequested ? `<div class="fee-row"><span>Expedited 24–48hr Priority Turnaround (+30%)</span><span>+$${rec.rushSurcharge.toLocaleString()} USD</span></div>` : ""}
      ${rec.selfServeCreditApplied > 0 ? `<div class="fee-row" style="color:#047857;"><span>14-Day Self-Serve Upgrade Credit (${escapeHtml(rec.creditedOrderId || "")})</span><span>-$${rec.selfServeCreditApplied.toLocaleString()} USD</span></div>` : ""}
      <div class="fee-total"><span>Agreed Firm Engagement Fee</span><span>$${rec.agreedFee.toLocaleString()} USD${rec.billingBasis === "Monthly Retainer" ? " / month" : ""}</span></div>
    </div>

    <div class="sig">
      <strong>Client Fee &amp; Scope Acknowledgment:</strong><br/>
      Electronically acknowledged and agreed by <strong>/s/ ${escapeHtml(rec.electronicSignature)}</strong> on ${escapeHtml(new Date(rec.createdAt).toLocaleDateString())}.<br/>
      <span style="font-size:9pt;color:#64748b;font-style:italic;display:block;margin-top:8pt;">
        Important Notice: This Preliminary Scope &amp; Fee Acceptance confirms your agreement to the proposed fee structure for conflict-check and onboarding purposes. An attorney-client relationship with Egosa Legal PLLC becomes effective upon completion of ethical conflict-of-interest clearance and execution of the firm's formal Engagement Agreement. Statutory government filing or recording fees are passed through separately at cost.
      </span>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
