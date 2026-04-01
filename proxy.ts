/**
 * proxy.ts — Route Protection Proxy (Next.js 16+)
 * =============================================================================
 *
 * In Next.js 16, the `middleware` file convention was renamed to `proxy`.
 * Key difference: proxy runs on the Node.js runtime (NOT Edge Runtime).
 *
 * WHY THIS MATTERS:
 * -----------------
 * - Edge Runtime (old middleware): limited to Web APIs only, no Node.js built-ins
 * - Node.js runtime (proxy): full Node.js + native modules like better-sqlite3
 *
 * This means our SQLite-based auth checks work perfectly here without any
 * special splitting of auth config.
 *
 * HOW IT WORKS:
 * -------------
 *  1. A request comes in for /dashboard
 *  2. The proxy runs first (before the page renders)
 *  3. We call `auth()` to read the session from the JWT cookie
 *  4. If no session → redirect to /login
 *  5. If session exists → allow the request through
 *
 * WHY PROXY?
 * ----------
 * You could protect routes inside each page component using:
 *   const session = await auth()
 *   if (!session) redirect('/login')
 *
 * But proxy is better because:
 *  - Runs ONCE before any page code executes (no flashing of protected content)
 *  - Centralized — one place to manage all route protection rules
 *  - Efficient — short-circuits the request before any rendering
 *
 * ROUTE MATCHING:
 * ---------------
 * The `config.matcher` controls WHICH paths run this proxy.
 * Only listed paths are intercepted — public paths like /login are not matched.
 *
 * =============================================================================
 */

import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Define which routes require authentication.
 * Any path matching these patterns will be protected.
 */
const PROTECTED_ROUTES = [
  "/dashboard",
  "/cart",
  "/orders",
];

/**
 * Define routes that are only accessible when NOT logged in.
 * Logged-in users visiting /login will be redirected to /shop.
 */
const AUTH_ROUTES = ["/login", "/register"];

/**
 * proxy(request)
 * ---------------
 * The named export `proxy` is the Next.js 16 convention.
 * (Default export also works, but named `proxy` is preferred.)
 *
 * We call `auth()` to check the current session from the JWT cookie.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read the current session — works because proxy runs on Node.js
  const session = await auth();
  const isLoggedIn = !!session;

  // Check if the current path is a protected route
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Check if the current path is an auth-only route (login/register)
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  /**
   * RULE 1: Protected routes require authentication.
   * If not logged in, redirect to /login with the original URL as a
   * `callbackUrl` parameter so we can redirect back after login.
   */
  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  /**
   * RULE 2: Logged-in users shouldn't visit login/register.
   * Redirect them to the shop instead.
   */
  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL("/shop", request.url));
  }

  // For all other routes, proceed normally
  return NextResponse.next();
}

/**
 * config.matcher
 * --------------
 * Tells Next.js which paths to run this proxy on.
 *
 * The pattern below matches all paths EXCEPT:
 *  - _next/static  (Next.js static files)
 *  - _next/image   (Next.js image optimization)
 *  - favicon.ico   (browser favicon request)
 *  - api/auth      (NextAuth's own API routes — must not be blocked!)
 *  - Files with extensions (images, fonts, etc.)
 */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
