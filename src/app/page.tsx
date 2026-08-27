import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, ADMIN_COOKIE, CUSTOMER_COOKIE } from "@/lib/auth";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const c = await cookies();
  const cust = await verifyToken(c.get(CUSTOMER_COOKIE)?.value);
  const admin = await verifyToken(c.get(ADMIN_COOKIE)?.value);
  if (cust && cust.scope === "customer") redirect("/customer");
  if (admin && admin.scope === "admin") redirect("/admin");
  return <HomeClient />;
}
