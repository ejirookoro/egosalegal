import { NextRequest, NextResponse } from "next/server";
import { hashPasswordScrypt } from "@/lib/auth";
import {
  deletePortalUserById,
  getAllPortalUsers,
  upsertPortalUser,
} from "@/lib/lead-store";
import { isGlobalAdminAuthorized, isReservedStaffEmail } from "@/lib/security";
import { UserRole } from "@/lib/types";

const ALLOWED_ROLES: UserRole[] = ["client", "attorney", "admin", "global_admin"];

export async function GET(req: NextRequest) {
  if (!isGlobalAdminAuthorized(req)) {
    return NextResponse.json({ error: "Forbidden — Global Admin access required." }, { status: 403 });
  }
  const users = await getAllPortalUsers();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  if (!isGlobalAdminAuthorized(req)) {
    return NextResponse.json({ error: "Forbidden — Global Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = body.role as UserRole;

    if (!email || !fullName || !password || !ALLOWED_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Full name, email, password, and valid role are required." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }
    if (isReservedStaffEmail(email)) {
      return NextResponse.json(
        { error: "That email is managed via protected environment configuration." },
        { status: 409 }
      );
    }

    const saved = await upsertPortalUser({
      email,
      fullName,
      passwordHash: hashPasswordScrypt(password),
      role,
    });

    return NextResponse.json({ user: saved }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to save portal user." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isGlobalAdminAuthorized(req)) {
    return NextResponse.json({ error: "Forbidden — Global Admin access required." }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "User id required." }, { status: 400 });
  }
  const deleted = await deletePortalUserById(id);
  return NextResponse.json({ deleted });
}
