/**
 * SPV Payment API integration (SMS-based bKash/Nagad/Rocket verification).
 * Docs: https://spv-documentation.web.app
 *
 * The API key is bound to a single website origin (X-SPV-Integration-Origin).
 * For this project that origin is https://rmf-micro-finance.vercel.app.
 */

const BASE = process.env.SPV_BASE_URL || "https://spv-payment-api.pages.dev/api/v1";
const KEY = process.env.SPV_API_KEY || "";
const ORIGIN =
  process.env.SPV_ORIGIN || process.env.APP_URL || "https://rmf-micro-finance.vercel.app";

export const spvConfigured = () => Boolean(KEY);

function authHeaders(withJson = false): Record<string, string> {
  const h: Record<string, string> = {
    Authorization: `Bearer ${KEY}`,
    "X-SPV-Integration-Origin": ORIGIN,
  };
  if (withJson) h["Content-Type"] = "application/json";
  return h;
}

export type SpvCreateInput = {
  orderId: string;
  amount: number;
  description?: string;
  returnUrl: string;
};

/** Create a payment intent → returns checkoutUrl to redirect the customer to. */
export async function createSpvPayment(input: SpvCreateInput) {
  const res = await fetch(`${BASE}/payment-intents`, {
    method: "POST",
    headers: authHeaders(true),
    body: JSON.stringify({
      amount: Math.round(Number(input.amount) * 100) / 100,
      orderReference: input.orderId,
      description: input.description || "RMF Micro Finance payment",
      returnUrl: input.returnUrl,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    const msg = data?.error?.message || data?.message || `SPV error (${res.status})`;
    throw new Error(msg);
  }
  return data as {
    ok: true;
    paymentId: string;
    status: string;
    amount: number;
    expiresAt: number;
    checkoutUrl: string;
  };
}

export type SpvStatus =
  | "pending"
  | "submitted"
  | "verified"
  | "rejected"
  | "cancelled"
  | "expired"
  | string;

/** Merchant-side status read (API key, no token). Never trust the customer redirect alone. */
export async function readSpvPayment(spvPaymentId: string) {
  const res = await fetch(`${BASE}/payment-intents/${encodeURIComponent(spvPaymentId)}`, {
    method: "GET",
    headers: authHeaders(false),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    const msg = data?.error?.message || data?.message || `SPV status error (${res.status})`;
    throw new Error(msg);
  }
  return data as {
    ok: true;
    paymentId: string;
    orderReference: string;
    amount: number;
    currency: string;
    status: SpvStatus;
    updatedAt?: number;
    expiresAt?: number;
    payoutNumbers?: Record<string, string>;
  };
}
