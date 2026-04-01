/**
 * components/Navbar.tsx — Navigation Bar with Auth State
 * =============================================================================
 *
 * This is a CLIENT COMPONENT because it:
 *  1. Uses `useSession()` hook (requires client-side React context)
 *  2. Uses `useCart()` hook for cart item count (client-side state)
 *  3. Handles click events (logout button)
 *
 * READING SESSION IN CLIENT COMPONENTS:
 * ---------------------------------------
 * `useSession()` returns:
 *  {
 *    data: Session | null,   ← the session object (null if not logged in)
 *    status: "loading" | "authenticated" | "unauthenticated"
 *  }
 *
 * The `status` field helps show loading states while the session is fetching.
 *
 * ALTERNATIVE: Reading session in Server Components
 * -------------------------------------------------
 * In a Server Component, use `auth()` instead:
 *   const session = await auth()
 *
 * This is more efficient (no client-side fetch needed) but requires the
 * component to be a server component.
 *
 * =============================================================================
 */

"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { logoutAction } from "@/app/actions/auth";

export default function Navbar() {
  /**
   * useSession() — reads the current session on the client.
   *
   * - `data` is null if the user is not logged in
   * - `status` is "loading" while the session is being fetched
   *
   * We use `status` to avoid showing a "flash" of the unauthenticated
   * navbar while the session loads.
   */
  const { data: session, status } = useSession();
  const { itemCount } = useCart();

  const isLoading = status === "loading";
  const isLoggedIn = status === "authenticated";

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link
            href="/shop"
            className="flex items-center gap-2 font-bold text-xl text-indigo-600"
          >
            <span className="text-2xl">🛍️</span>
            <span>NextShop</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/shop" className="hover:text-indigo-600 transition-colors">
              Shop
            </Link>
            {/* Only show these links when logged in */}
            {isLoggedIn && (
              <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">
                Dashboard
              </Link>
            )}
          </div>

          {/* Right Side: Cart + Auth */}
          <div className="flex items-center gap-3">

            {/* Cart Icon — shown to everyone, but clicking requires login */}
            <Link
              href={isLoggedIn ? "/cart" : "/login?callbackUrl=/cart"}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Shopping Cart"
            >
              <span className="text-xl">🛒</span>
              {/* Cart item count badge */}
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>

            {/* Auth Section */}
            {isLoading ? (
              // Loading skeleton while session is being fetched
              <div className="w-24 h-8 bg-gray-200 rounded animate-pulse" />
            ) : isLoggedIn ? (
              // Logged in: show user name + sign out button
              <div className="flex items-center gap-3">
                <span className="hidden sm:block text-sm text-gray-700">
                  Hi, <strong>{session?.user?.name?.split(" ")[0]}</strong>
                </span>
                {/* Sign Out uses a Server Action via form */}
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-gray-700"
                  >
                    Sign Out
                  </button>
                </form>
              </div>
            ) : (
              // Not logged in: show login/register links
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-gray-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-sm px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
