import crypto from "crypto";
import { UserRole } from "./types";

export interface SessionTokenPayload {
  sub: string;
  role: UserRole;
  name: string;
  clientEmail?: string; // Populated ONLY for client role to scope their own orders/appointments
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured !== "REPLACE_WITH_SECURE_RANDOM_STRING") {
    return configured;
  }
  const fallbackMaterial = [
    process.env.ATTORNEY_PORTAL_PASSWORD || "",
    process.env.GLOBAL_ADMIN_PASSWORD || "",
    process.env.TURSO_AUTH_TOKEN || "egosa-legal-default-signing-key",
  ].join(":");
  return crypto.createHash("sha256").update(fallbackMaterial).digest("hex");
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, "base64");
}

export function signSessionJwt(params: {
  email: string;
  role: UserRole;
  name: string;
  ttlSeconds?: number;
}): string {
  const ttl = params.ttlSeconds ?? 7 * 24 * 60 * 60;
  const nowSec = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const normalizedEmail = params.email.trim().toLowerCase();

  // One-way hash for subject so staff/attorney private emails never exist inside cookie payload
  const subHash = crypto
    .createHash("sha256")
    .update(normalizedEmail)
    .digest("hex")
    .slice(0, 24);

  const payload: SessionTokenPayload = {
    sub: subHash,
    role: params.role,
    name: params.name,
    ...(params.role === "client" ? { clientEmail: normalizedEmail } : {}),
    iat: nowSec,
    exp: nowSec + ttl,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifySessionJwt(token: string): SessionTokenPayload | null {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, encodedSig] = parts;
    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(signingInput)
      .digest();
    const actualSig = base64UrlDecode(encodedSig);

    if (
      expectedSig.length !== actualSig.length ||
      !crypto.timingSafeEqual(expectedSig, actualSig)
    ) {
      return null;
    }

    const payload = JSON.parse(
      base64UrlDecode(encodedPayload).toString("utf8")
    ) as SessionTokenPayload;

    const validRoles: UserRole[] = ["client", "attorney", "admin", "global_admin"];
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      !payload ||
      !validRoles.includes(payload.role) ||
      !payload.exp ||
      payload.exp < nowSec
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// Backwards-compatible aliases
export const verifyJwt = verifySessionJwt;

export function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;
    const [, salt, expectedHex] = parts;
    const actual = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
