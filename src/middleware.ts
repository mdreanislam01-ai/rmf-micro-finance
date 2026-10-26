import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

/**
 * ROUTE PROTECTION (edge middleware)
 * /admin/*    → requires a valid `rmf_admin` cookie    (scope=admin)
 * /customer/* → requires a valid `rmf_customer` cookie (scope=customer)
 *
 * HOST SPLIT (2026-10-27):
 * - admin.rmfbd.online is the ONLY host for the admin portal. On that host,
 *   "/" goes to /admin and /customer/* is sent back to rmfbd.online.
 * - rmfbd.online / www.rmfbd.online never serve admin: any /admin/* request
 *   is redirected to https://admin.rmfbd.online with the same path + query.
 * - Preview / vercel.app / localhost hosts keep the old behaviour, so
 *   previews and local dev are not broken by the host split.
 * Admin, customer and API code, cookies and the database are unchanged:
 * both hosts run the same Next.js app and the same Prisma database.
 */

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rmf-fallback-secret-change-me-please-0123456789"
);

const ADMIN_HOST = "admin.rmfbd.online";
const PUBLIC_HOSTS = ["rmfbd.online", "www.rmfbd.online"];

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
    const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();

    // ── HOST SPLIT ──────────────────────────────
    if (host === ADMIN_HOST) {
      if (pathname === "/") return NextResponse.redirect(new URL("/admin", req.url));
      if (pathname.startsWith("/customer")) {
        const url = new URL(req.url);
        url.protocol = "https:";
        url.host = "rmfbd.online";
        return NextResponse.redirect(url);
      }
    }
    if (PUBLIC_HOSTS.includes(host) && pathname.startsWith("/admin")) {
      const url = new URL(req.url);
      url.protocol = "https:";
      url.host = ADMIN_HOST;
      return NextResponse.redirect(url);
    }

    const isNative = (req.headers.get("user-agent") || "").includes("RMFNative");
    const withTok = (resp: NextResponse, token?: string) => {
      if (isNative && token)
        resp.cookies.set("rmf_tok", token, { httpOnly: false, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
      return resp;
    };

    if (pathname === "/") {
      if (await valid(req.cookies.get("rmf_customer")?.value, "customer"))
        return NextResponse.redirect(new URL("/customer", req.url));
      if (await valid(req.cookies.get("rmf_admin")?.value, "admin"))
        return NextResponse.redirect(new URL("/admin", req.url));
      return NextResponse.next();
    }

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

    if (pathname.startsWith("/customer")) {
      if (pathname.startsWith("/customer/login")) {
        if (await valid(req.cookies.get("rmf_customer")?.value, "customer"))
          return NextResponse.redirect(new URL("/customer", req.url));
        return NextResponse.next();
      }
      if (pathname.startsWith("/customer/about")) return NextResponse.next();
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
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/", "/admin/:path*", "/customer/:path*"],
};
