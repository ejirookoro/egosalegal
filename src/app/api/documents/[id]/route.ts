import { NextRequest, NextResponse } from "next/server";
import {
  deleteDocumentOrderById,
  updateDocumentOrderStatus,
} from "@/lib/lead-store";
import { isAdminAuthorized } from "@/lib/security";
import { DocumentOrderStatus } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const status = body.status as DocumentOrderStatus;
  if (
    !["Generated", "Attorney Review Requested", "Completed"].includes(status)
  ) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const updated = await updateDocumentOrderStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const deleted = await deleteDocumentOrderById(id);
  return NextResponse.json({ deleted });
}
