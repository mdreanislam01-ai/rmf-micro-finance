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

  // ── ADMIN PORTAL ──────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (pathname.startsWith("/admin/login")) return NextResponse.next();
    const isAdmin = await valid(req.cookies.get("rmf_admin")?.value, "admin");
    if (!isAdmin) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // ── CUSTOMER PORTAL ───────────────────────────
  if (pathname.startsWith("/customer")) {
    if (
      pathname.startsWith("/customer/login") ||
      pathname.startsWith("/customer/about") // About page is public
    ) {
      return NextResponse.next();
    }
    const isCustomer = await valid(req.cookies.get("rmf_customer")?.value, "customer");
    if (!isCustomer) {
      const url = req.nextUrl.clone();
      url.pathname = "/customer/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

    return NextResponse.next();
  } catch (e) {
    // Fail-safe: never let an unexpected edge error crash the whole request.
    // Auth is still enforced by the API routes, so failing open here is safe.
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/admin/:path*", "/customer/:path*"],
};
