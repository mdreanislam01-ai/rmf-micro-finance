import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

/**
 * ─────────────────────────────────────────────────────────────
 *  SECURITY MODEL
 *  • Two completely separate session cookies:
 *      - `rmf_admin`    → Admin / Officer portal (email + password)
 *      - `rmf_customer` → Customer portal (mobile + PIN)
 *  • The middleware only allows /admin/* with a valid `rmf_admin`
 *    token and /customer/* with a valid `rmf_customer` token,
 *    so a customer can NEVER enter the admin portal.
 *  • Every admin API route re-verifies the token server-side.
 * ─────────────────────────────────────────────────────────────
 */

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rmf-fallback-secret-change-me-please-0123456789"
);

export const ADMIN_COOKIE = "rmf_admin";
export const CUSTOMER_COOKIE = "rmf_customer";

export type AdminSession = {
  uid: string;
  name: string;
  email: string;
  role: "ADMIN" | "OFFICER";
};

export type CustomerSession = {
  cid: string;
  name: string;
  mobile: string;
};

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export async function createAdminToken(payload: AdminSession) {
  return new SignJWT({ ...payload, scope: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(SECRET);
}

export async function createCustomerToken(payload: CustomerSession) {
  return new SignJWT({ ...payload, scope: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<any | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload;
  } catch {
    return null;
  }
}

/** Verify the admin cookie of the current request (used by API routes). */
export async function getAdminSession(): Promise<AdminSession | null> {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload || payload.scope !== "admin") return null;
  return { uid: payload.uid, name: payload.name, email: payload.email, role: payload.role };
}

/** Verify the customer cookie of the current request (used by API routes). */
export async function getCustomerSession(): Promise<CustomerSession | null> {
  const token = cookies().get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload || payload.scope !== "customer") return null;
  return { cid: payload.cid, name: payload.name, mobile: payload.mobile };
}

/** Guard for admin API routes — throws 401 if not an authenticated staff member. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new ApiError(401, "Unauthorized: admin login required");
  return session;
}

/** Guard for customer API routes. */
export async function requireCustomer(): Promise<CustomerSession> {
  const session = await getCustomerSession();
  if (!session) throw new ApiError(401, "Unauthorized: customer login required");
  return session;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function setSessionCookie(name: string, token: string, maxAgeSeconds: number) {
  cookies().set(name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export function clearSessionCookie(name: string) {
  cookies().set(name, "", { httpOnly: true, path: "/", maxAge: 0 });
}
