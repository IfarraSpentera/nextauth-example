/**
 * app/(shop)/cart/page.tsx — Shopping Cart Page (PROTECTED)
 * =============================================================================
 *
 * This page is PROTECTED — requires authentication.
 * Protection is handled by middleware.ts (primary) and by auth() check here.
 *
 * DOUBLE PROTECTION PATTERN:
 * ---------------------------
 * 1. middleware.ts: Intercepts the request BEFORE the page renders.
 *    If not logged in → redirects to /login. (Fast, edge-level)
 *
 * 2. auth() check in the page: Defense in depth.
 *    If somehow the middleware is bypassed, the page still protects itself.
 *
 * This page is a SERVER COMPONENT that renders the cart layout,
 * but the interactive cart (add/remove/checkout) is in CartView (client).
 *
 * =============================================================================
 */

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import CartView from "./CartView";

export default async function CartPage() {
  /**
   * Server-side session check.
   * `auth()` reads the JWT cookie and returns the session.
   *
   * Even though middleware already protects this route, checking here gives:
   *  1. Type-safe access to session data
   *  2. Ability to pass user data to child components
   *  3. An extra security layer
   */
  const session = await auth();

  if (!session) {
    // redirect() throws a special Next.js error — don't try/catch it
    redirect("/login?callbackUrl=/cart");
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
        {/*
          Accessing session data in a Server Component:
          session.user.name is available because we set it in the session callback in auth.ts
        */}
        <p className="text-gray-500 text-sm">
          Logged in as <strong>{session.user?.email}</strong>
        </p>
      </div>

      {/*
        CartView is a Client Component — manages cart state from CartContext.
        We pass userId so the checkout Server Action knows who's ordering.
      */}
      <CartView userId={session.user?.id ?? ""} userName={session.user?.name ?? ""} />
    </div>
  );
}
