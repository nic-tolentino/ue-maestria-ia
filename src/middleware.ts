import { NextRequest, NextResponse } from "next/server";
import {
  SITE_SESSION_COOKIE,
  sanitizeNextPath,
  verifyIcsFeedToken,
  verifySiteSessionToken,
} from "@/lib/site-auth";

const PUBLIC_PATHS = new Set([
  "/login",
  "/api/auth/login",
  "/api/auth/logout",
]);

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    // If already authenticated on /login, bounce straight back to the portal
    if (pathname === "/login") {
      const sessionCookie = request.cookies.get(SITE_SESSION_COOKIE)?.value;
      if (await verifySiteSessionToken(sessionCookie)) {
        const target = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
        return NextResponse.redirect(new URL(target, request.url));
      }
    }
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(SITE_SESSION_COOKIE)?.value;
  const hasValidSession = await verifySiteSessionToken(sessionCookie);
  if (hasValidSession) {
    return NextResponse.next();
  }

  // Allow calendar subscriptions with a valid HMAC feed token
  if (pathname === "/api/calendar.ics") {
    const token = request.nextUrl.searchParams.get("token");
    if (await verifyIcsFeedToken(token)) {
      return NextResponse.next();
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  const fullTarget = `${pathname}${search}`;
  if (fullTarget && fullTarget !== "/") {
    loginUrl.searchParams.set("next", fullTarget);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_vercel|icon\\.svg|favicon\\.ico|robots\\.txt).*)",
  ],
};
