import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CUSTOMER_COOKIE, verifyToken } from "@/lib/auth";
import CustomerLoginClient from "./CustomerLoginClient";

export const dynamic = "force-dynamic";

export default async function CustomerLogin({
  searchParams,
}: {
  searchParams: any;
}) {
  const already = await verifyToken(cookies().get(CUSTOMER_COOKIE)?.value);
  if (already && already.scope === "customer") redirect("/customer");

  const error = searchParams?.error;
  const next = searchParams?.next || "";

  return <CustomerLoginClient initialError={error} next={next} />;
}
