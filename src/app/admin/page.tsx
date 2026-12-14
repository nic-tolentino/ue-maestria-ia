import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { SITE_SESSION_COOKIE, verifySiteSessionToken } from "@/lib/site-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin · Moderation Dashboard · UE Master's in AI",
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SITE_SESSION_COOKIE)?.value;
  if (!(await verifySiteSessionToken(sessionToken))) {
    redirect("/login?next=/admin");
  }
  return <AdminDashboard />;
}
