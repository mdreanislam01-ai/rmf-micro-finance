import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";
import AdminLoginClient from "./AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: any;
}) {
  const already = await verifyToken(cookies().get(ADMIN_COOKIE)?.value);
  if (already && already.scope === "admin") redirect("/admin");

  const error = searchParams?.error;
  const next = searchParams?.next || "";

  return <AdminLoginClient initialError={error} next={next} />;
}
