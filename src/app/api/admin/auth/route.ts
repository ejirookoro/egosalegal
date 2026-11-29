import { NextRequest, NextResponse } from "next/server";
import { hashPasswordScrypt, signSessionJwt } from "@/lib/auth";
import { getPortalUserByEmail, upsertPortalUser } from "@/lib/lead-store";
import {
  ADMIN_COOKIE_NAME,
  authenticatePortalUser,
  checkRateLimit,
  getAuthenticatedSession,
  getPortalRedirectForRole,
  isAdminAuthorized,
  isReservedStaffEmail,
} from "@/lib/security";

export async function GET(request: NextRequest) {
  const session = getAuthenticatedSession(request);
  const staffAuthorized = isAdminAuthorized(request);

  return NextResponse.json({
    authRequired: true,
    authorized: staffAuthorized,
    authenticated: Boolean(session),
    role: session?.role || null,
    displayName: session?.name || null,
    redirectTo: session ? getPortalRedirectForRole(session.role) : null,
  });
}

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const mode = body.mode === "register_client" ? "register_client" : "signin";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both your email address and password." },
        { status: 400 }
      );
    }

    const maxAge = 7 * 24 * 60 * 60;

    if (mode === "register_client") {
      if (!fullName || fullName.length < 2) {
        return NextResponse.json(
          { error: "Please enter your full name to create a Client Portal account." },
          { status: 400 }
        );
      }
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Please choose a password of at least 8 characters." },
          { status: 400 }
        );
      }
      if (isReservedStaffEmail(email)) {
        return NextResponse.json(
          { error: "This email is reserved. Please sign in directly." },
          { status: 409 }
        );
      }
      const existing = await getPortalUserByEmail(email);
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in instead." },
          { status: 409 }
        );
      }

      const created = await upsertPortalUser({
        email,
        fullName,
        passwordHash: hashPasswordScrypt(password),
        role: "client",
      });

      const token = signSessionJwt({
        email: created.email,
        role: "client",
        name: created.fullName,
        ttlSeconds: maxAge,
      });

      const response = NextResponse.json({
        authorized: false,
        authenticated: true,
        role: "client",
        displayName: created.fullName,
        redirectTo: "/client",
      });
      response.cookies.set({
        name: ADMIN_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge,
      });
      return response;
    }

    const authResult = await authenticatePortalUser(email, password);
    if (!authResult) {
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    const token = signSessionJwt({
      email: authResult.email,
      role: authResult.role,
      name: authResult.displayName,
      ttlSeconds: maxAge,
    });

    const redirectTo = getPortalRedirectForRole(authResult.role);
    const isStaff =
      authResult.role === "attorney" ||
      authResult.role === "admin" ||
      authResult.role === "global_admin";

    const response = NextResponse.json({
      authorized: isStaff,
      authenticated: true,
      role: authResult.role,
      displayName: authResult.displayName,
      redirectTo,
    });

    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process authentication request." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({
    authorized: false,
    authenticated: false,
    role: null,
  });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.cookies.set({
    name: "authToken",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
