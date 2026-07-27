export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken, setSessionCookie, ADMIN_COOKIE, CUSTOMER_COOKIE } from "@/lib/auth";

const YEAR = 60 * 60 * 24 * 365;

/**
 * Restore the httpOnly session cookie from a token saved in the app's durable
 * storage (used only by the native app to survive WebView cookie loss on close).
 * Accepts the token via `Authorization: Bearer <token>` or body { token }.
 */
export async function POST(req: Request) {
  try {
    let token = "";
    const auth = req.headers.get("authorization") || "";
    if (auth.startsWith("Bearer ")) token = auth.slice(7).trim();
    if (!token) {
      try {
        const b = await req.json();
        token = (b && b.token) || "";
      } catch {
        token = "";
      }
    }
    const payload = await verifyToken(token);
    if (!payload || !payload.scope) {
      return NextResponse.json({ error: "invalid" }, { status: 401 });
    }
    if (payload.scope === "admin") setSessionCookie(ADMIN_COOKIE, token, YEAR);
    else if (payload.scope === "customer") setSessionCookie(CUSTOMER_COOKIE, token, YEAR);
    else return NextResponse.json({ error: "invalid" }, { status: 401 });
    return NextResponse.json({ success: true, scope: payload.scope });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
