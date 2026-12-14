import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  SITE_SESSION_COOKIE,
  SITE_SESSION_TTL_MS,
  createSiteSessionToken,
  verifySitePassword,
} from "@/lib/site-auth";

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(request, "site:login", 15, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  try {
    const payload = (await request.json().catch(() => ({}))) as {
      password?: string;
    };
    const auth = verifySitePassword(payload.password);

    if (!auth.configured) {
      return NextResponse.json(
        { error: "SITE_PASSWORD is not configured on this server." },
        { status: 503 },
      );
    }

    if (!auth.valid) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const token = await createSiteSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: "Could not create session" },
        { status: 500 },
      );
    }

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.nextUrl.protocol === "https:";
    const response = NextResponse.json({
      ok: true,
      isDevFallback: auth.isDevFallback,
    });
    response.cookies.set(SITE_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: Math.floor(SITE_SESSION_TTL_MS / 1000),
    });
    return response;
  } catch (err) {
    console.error("[POST /api/auth/login]", err);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 },
    );
  }
}
