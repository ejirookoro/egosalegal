import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isAdminAuthorized } from "@/lib/security";

export async function GET(req: NextRequest) {
  const configuredPasscode = process.env.ADMIN_PASSCODE?.trim();
  return NextResponse.json({
    authRequired: Boolean(configuredPasscode),
    authorized: isAdminAuthorized(req),
  });
}

export async function POST(req: NextRequest) {
  const configuredPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (!configuredPasscode) {
    return NextResponse.json({ authorized: true });
  }

  const body = await req.json().catch(() => ({}));
  const passcode = typeof body.passcode === "string" ? body.passcode.trim() : "";

  if (passcode !== configuredPasscode) {
    return NextResponse.json(
      { error: "Invalid attorney portal passcode." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ authorized: true });
  res.cookies.set(ADMIN_COOKIE_NAME, configuredPasscode, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ loggedOut: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
