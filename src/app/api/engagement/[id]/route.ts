import { NextRequest, NextResponse } from "next/server";
import {
  deleteEngagementCommitmentById,
  updateEngagementCommitmentStatus,
} from "@/lib/lead-store";
import { isAdminAuthorized } from "@/lib/security";
import { EngagementStatus } from "@/lib/types";

const ALLOWED_STATUSES: EngagementStatus[] = [
  "Accepted — Pending Conflict Check",
  "Conflict Cleared — Engagement Sent",
  "Retained",
  "Declined",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const status = body.status as EngagementStatus;
  if (!ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const updated = await updateEngagementCommitmentStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: "Commitment not found" }, { status: 404 });
  }
  return NextResponse.json({ commitment: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const deleted = await deleteEngagementCommitmentById(id);
  return NextResponse.json({ deleted });
}
