import { NextRequest } from "next/server";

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

export function isAdminAuthorized(req: NextRequest): boolean {
  const configuredPasscode = process.env.ADMIN_PASSCODE?.trim();
  // If ADMIN_PASSCODE is not configured in .env yet, allow local access seamlessly
  // while surfacing a setup status indicator in the Attorney Portal UI.
  if (!configuredPasscode) {
    return true;
  }
  const cookieVal = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const headerVal = req.headers.get("x-admin-passcode")?.trim();
  return cookieVal === configuredPasscode || headerVal === configuredPasscode;
}
