import { createHash, timingSafeEqual } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE = "sady_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function adminConfigured() {
  return !!process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 8;
}

function secret() {
  const base =
    process.env.AUTH_SECRET || createHash("sha256").update(`sady-portfolio:${process.env.ADMIN_PASSWORD || ""}`).digest("hex");
  return new TextEncoder().encode(base);
}

export function checkPassword(input: string) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!adminConfigured()) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function createSession(secure: boolean) {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, secret());
    return true;
  } catch {
    return false;
  }
}

/** For API routes: returns a 401 response when not signed in, otherwise null. */
export async function requireAdmin() {
  if (await isAdmin()) return null;
  return Response.json({ error: "Not signed in" }, { status: 401 });
}

// Simple in-memory limit on login attempts per IP.
const attempts = new Map<string, { n: number; t: number }>();
export function loginAllowed(ip: string) {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || now - a.t > 15 * 60 * 1000) {
    attempts.set(ip, { n: 1, t: now });
    return true;
  }
  a.n += 1;
  return a.n <= 10;
}
