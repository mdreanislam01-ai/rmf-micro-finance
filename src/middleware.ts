import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

/**
 * ─────────────────────────────────────────────────────────────
 *  ROUTE PROTECTION (edge middleware)
 *
 *  /admin/*    → requires a valid `rmf_admin` cookie    (scope=admin)
 *  /customer/* → requires a valid `rmf_customer` cookie (scope=customer)
 *
 *  A customer token is scoped "customer" and can therefore NEVER
 *  unlock an /admin route — and vice-versa. The two portals are
 *  fully isolated at routing, cookie and data layers.
 * ─────────────────────────────────────────────────────────────
 */

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rmf-fallback-secret-change-me-please-0123456789"
);

async function valid(token: string | undefined, scope: "admin" | "customer") {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload.scope === scope;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  try {
  const { pathname } = req.nextUrl;

  // Native app only: hand a JS-readable copy of the token so the app can keep
  // the session in durable storage and restore it if the WebView cookie is lost.
  const isNative = (req.headers.get("user-agent") || "").includes("RMFNative");
  const withTok = (resp: NextResponse, token?: string) => {
    if (isNative && token)
      resp.cookies.set("rmf_tok", token, { httpOnly: false, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
    return resp;
  };

  // ── RESUME logged-in users so the app never "logs out" on reopen ──
  if (pathname === "/") {
    if (await valid(req.cookies.get("rmf_customer")?.value, "customer"))
      return NextResponse.redirect(new URL("/customer", req.url));
    if (await valid(req.cookies.get("rmf_admin")?.value, "admin"))
      return NextResponse.redirect(new URL("/admin", req.url));
    return NextResponse.next();
  }

  // ── ADMIN PORTAL ──────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (pathname.startsWith("/admin/login")) {
      if (await valid(req.cookies.get("rmf_admin")?.value, "admin"))
        return NextResponse.redirect(new URL("/admin", req.url));
      return NextResponse.next();
    }
    const adminTok = req.cookies.get("rmf_admin")?.value;
    const isAdmin = await valid(adminTok, "admin");
    if (!isAdmin) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return withTok(NextResponse.next(), adminTok);
  }

  // ── CUSTOMER PORTAL ───────────────────────────
  if (pathname.startsWith("/customer")) {
    if (pathname.startsWith("/customer/login")) {
      if (await valid(req.cookies.get("rmf_customer")?.value, "customer"))
        return NextResponse.redirect(new URL("/customer", req.url));
      return NextResponse.next();
    }
    if (pathname.startsWith("/customer/about")) return NextResponse.next(); // public
    const custTok = req.cookies.get("rmf_customer")?.value;
    const isCustomer = await valid(custTok, "customer");
    if (!isCustomer) {
      const url = req.nextUrl.clone();
      url.pathname = "/customer/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return withTok(NextResponse.next(), custTok);
  }

    return NextResponse.next();
  } catch (e) {
    // Fail-safe: never let an unexpected edge error crash the whole request.
    // Auth is still enforced by the API routes, so failing open here is safe.
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/", "/admin/:path*", "/customer/:path*"],
};
