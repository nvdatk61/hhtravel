import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/server/auth/auth";

/**
 * Better Auth refreshes a signed-in session (sliding expiry, and the 60s session-data cookie
 * cache) by writing a new Set-Cookie. `getCurrentUser` calls it from React Server Components
 * (every /admin and /employee layout), but Next.js does not let a Server Component write
 * cookies, so that refresh was silently dropped: the session cookie kept the expiry it got at
 * login and never slid forward, so an active user could be signed out mid-session once it
 * passed. Proxy always runs on the Node.js runtime and, unlike a Server Component, can write
 * cookies, so it re-runs the session check here and forwards whatever Set-Cookie Better Auth
 * produced. This only refreshes cookies; `requireRole` in each layout stays the sole authority
 * for who is let in.
 */
export async function proxy(request: NextRequest) {
  const { headers } = await auth.api.getSession({
    headers: request.headers,
    returnHeaders: true,
  });

  const response = NextResponse.next();
  for (const cookie of headers.getSetCookie()) {
    response.headers.append("set-cookie", cookie);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/employee/:path*"],
};
