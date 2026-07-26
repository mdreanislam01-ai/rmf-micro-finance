import { NextResponse } from "next/server";
import { ApiError } from "./auth";

export function ok(data: any = { success: true }) {
  return NextResponse.json(data);
}

/** Wrap an API handler so ApiError / unexpected errors become clean JSON. */
export function apiHandler(fn: (req: Request, ctx: any) => Promise<any>) {
  return async (req: Request, ctx: any) => {
    try {
      return await fn(req, ctx);
    } catch (e: any) {
      if (e instanceof ApiError) {
        return NextResponse.json({ error: e.message }, { status: e.status });
      }
      console.error("[API ERROR]", e);
      return NextResponse.json(
        { error: e?.message || "Internal server error" },
        { status: 500 }
      );
    }
  };
}

// Re-export client-safe helpers for server code convenience
export { taka, bnDate, calcLoan } from "./shared";
