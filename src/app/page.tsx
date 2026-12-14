import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CalendarApp } from "@/components/CalendarApp";
import { getStorageMode, listComments } from "@/lib/comments-store";
import {
  SITE_SESSION_COOKIE,
  createIcsFeedToken,
  verifySiteSessionToken,
} from "@/lib/site-auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SITE_SESSION_COOKIE)?.value;
  if (!(await verifySiteSessionToken(sessionToken))) {
    redirect("/login");
  }

  const [initialComments, storageMode, icsToken] = await Promise.all([
    listComments(),
    Promise.resolve(getStorageMode()),
    createIcsFeedToken(),
  ]);
  return (
    <CalendarApp
      initialComments={initialComments}
      storageMode={storageMode}
      icsToken={icsToken ?? undefined}
    />
  );
}
