import { NextRequest } from "next/server";
import {
  SessionTokenPayload,
  timingSafeStringMatch,
  verifyPasswordScrypt,
  verifySessionJwt,
} from "./auth";
import { getPortalUserByEmail } from "./lead-store";
import { UserRole } from "./types";

interface Bucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, Bucket>();

export function checkRateLimit(
  req: NextRequest,
  limit = 25,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  const now = Date.now();
  const existing = ipBuckets.get(ip);

  if (!existing || now > existing.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export const ADMIN_COOKIE_NAME = "egosa_admin_auth";

interface EnvRoleAccount {
  email: string;
  password: string;
  role: UserRole;
  displayName: string;
}

function getEnvRoleAccounts(): EnvRoleAccount[] {
  const accounts: EnvRoleAccount[] = [];

  const globalEmail = (process.env.GLOBAL_ADMIN_EMAIL || "").trim().toLowerCase();
  const globalPass = (process.env.GLOBAL_ADMIN_PASSWORD || "").trim();
  if (globalEmail && globalPass) {
    accounts.push({
      email: globalEmail,
      password: globalPass,
      role: "global_admin",
      displayName: "Global Platform Admin",
    });
  }

  const firmAdminEmail = (process.env.FIRM_ADMIN_EMAIL || "").trim().toLowerCase();
  const firmAdminPass = (process.env.FIRM_ADMIN_PASSWORD || "").trim();
  if (firmAdminEmail && firmAdminPass) {
    accounts.push({
      email: firmAdminEmail,
      password: firmAdminPass,
      role: "admin",
      displayName: "Firm Operations Admin",
    });
  }

  const attorneyEmail = (
    process.env.ATTORNEY_PORTAL_EMAIL ||
    process.env.ATTORNEY_PORTAL_USERNAME ||
    ""
  )
    .trim()
    .toLowerCase();
  const attorneyPass = (
    process.env.ATTORNEY_PORTAL_PASSWORD ||
    process.env.ADMIN_PASSCODE ||
    ""
  ).trim();
  if (attorneyEmail && attorneyPass) {
    accounts.push({
      email: attorneyEmail,
      password: attorneyPass,
      role: "attorney",
      displayName: "Lead Counsel",
    });
  }

  return accounts;
}

export function isReservedStaffEmail(emailInput: string): boolean {
  const normalized = (emailInput || "").trim().toLowerCase();
  if (!normalized) return false;
  return getEnvRoleAccounts().some((acc) =>
    timingSafeStringMatch(normalized, acc.email)
  );
}

export async function authenticatePortalUser(
  emailInput: string,
  passwordInput: string
): Promise<{ email: string; role: UserRole; displayName: string } | null> {
  const normalizedEmail = (emailInput || "").trim().toLowerCase();
  const rawPassword = (passwordInput || "").trim();
  if (!normalizedEmail || !rawPassword) return null;

  // 1. Check configured system / attorney / firm-admin accounts from .env
  for (const acc of getEnvRoleAccounts()) {
    const emailOk = timingSafeStringMatch(normalizedEmail, acc.email);
    const passOk = timingSafeStringMatch(rawPassword, acc.password);
    if (emailOk && passOk) {
      return {
        email: normalizedEmail,
        role: acc.role,
        displayName: acc.displayName,
      };
    }
  }

  // 2. Check database portal_users (Clients, additional Attorneys, Admins, Global Admins)
  const dbRecord = await getPortalUserByEmail(normalizedEmail);
  if (dbRecord && verifyPasswordScrypt(rawPassword, dbRecord.passwordHash)) {
    return {
      email: dbRecord.user.email,
      role: dbRecord.user.role,
      displayName: dbRecord.user.fullName,
    };
  }

  return null;
}

export function getAuthenticatedSession(
  req: NextRequest
): SessionTokenPayload | null {
  const cookieToken =
    req.cookies.get(ADMIN_COOKIE_NAME)?.value ||
    req.cookies.get("authToken")?.value ||
    "";
  if (!cookieToken) return null;
  return verifySessionJwt(cookieToken);
}

/**
 * Staff authorization for Attorney & Firm Admin endpoints (/api/leads, /api/appointments, /api/documents, /api/settings).
 */
export function isAdminAuthorized(req: NextRequest): boolean {
  const envAccounts = getEnvRoleAccounts();
  if (envAccounts.length === 0 && !process.env.ADMIN_PASSCODE?.trim()) {
    return true;
  }

  const session = getAuthenticatedSession(req);
  if (!session) return false;
  return (
    session.role === "attorney" ||
    session.role === "admin" ||
    session.role === "global_admin"
  );
}

/**
 * Strictly Global Admin authorization (AI model tier slots, user role management, system configuration).
 */
export function isGlobalAdminAuthorized(req: NextRequest): boolean {
  const session = getAuthenticatedSession(req);
  if (!session) return false;
  return session.role === "global_admin";
}

export function getPortalRedirectForRole(role: UserRole): string {
  if (role === "global_admin") return "/global-admin";
  if (role === "attorney" || role === "admin") return "/admin";
  return "/client";
}
