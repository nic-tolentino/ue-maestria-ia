import type { Metadata } from "next";
import { SiteLoginForm } from "@/components/SiteLoginForm";
import { getSitePasswordConfig, sanitizeNextPath } from "@/lib/site-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acceso · Máster en IA · Portal (UE)",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const config = getSitePasswordConfig();
  const nextPath = sanitizeNextPath(params.next);

  return (
    <SiteLoginForm
      nextPath={nextPath}
      isConfigured={config.configured}
      isDevFallback={config.isDevFallback}
    />
  );
}
