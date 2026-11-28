import { NextRequest, NextResponse } from "next/server";
import { deleteLeadById, updateLeadById } from "@/lib/lead-store";
import { isAdminAuthorized } from "@/lib/security";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    // Public visitors may only mark their own lead forwarded or consultationClicked;
    // status/priority/notes mutations require admin authorization when ADMIN_PASSCODE is set.
    const isAdminOnlyMutation =
      body.status !== undefined ||
      body.priority !== undefined ||
      body.notes !== undefined;

    if (isAdminOnlyMutation && !isAdminAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updated = updateLeadById(id, {
      status: body.status,
      priority: body.priority,
      notes: body.notes,
      forwarded: body.forwarded,
      consultationClicked: body.consultationClicked,
      intake: body.intake,
    });

    if (!updated) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch (error) {
    console.error("Error in PATCH /api/leads/[id]:", error);
    return NextResponse.json(
      { error: "Failed to update lead." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = deleteLeadById(id);
  if (!ok) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
