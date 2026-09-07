import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/server/session";

/** Every (app) route is behind auth — checked here, server-side, before the
 * page renders, rather than trusting a client-side redirect. */
const PROTECTED_PREFIXES = ["/dashboard", "/campaigns", "/email", "/sms", "/whatsapp", "/audience", "/automations", "/settings", "/forms", "/templates", "/analytics", "/deliverability"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/campaigns/:path*", "/email/:path*", "/sms/:path*", "/whatsapp/:path*", "/audience/:path*", "/automations/:path*", "/settings/:path*", "/forms/:path*", "/templates/:path*", "/analytics/:path*", "/deliverability/:path*"],
};
