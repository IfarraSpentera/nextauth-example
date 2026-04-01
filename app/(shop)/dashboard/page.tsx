/**
 * app/(shop)/dashboard/page.tsx — User Dashboard (PROTECTED)
 * =============================================================================
 *
 * PROTECTED SERVER COMPONENT — demonstrates reading session + DB in one shot.
 *
 * This page shows:
 *  1. How to read the full session in a Server Component
 *  2. How to use the session's user ID to fetch DB data
 *  3. Role-based UI (admin badge shown only to admins)
 *
 * FLOW:
 *  1. Middleware checks auth cookie → redirects to /login if missing
 *  2. This page calls auth() → gets session with { id, name, email, role }
 *  3. We use session.user.id to query orders from SQLite
 *  4. Render everything server-side (no loading spinner needed!)
 *
 * =============================================================================
 */

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getOrdersByUserId } from "@/lib/db";
import { formatPrice } from "@/lib/products";

export default async function DashboardPage() {
  /**
   * `auth()` — reads the current session.
   * This is a server-only call. It reads the JWT cookie, verifies the
   * signature, and returns the decoded session data.
   *
   * Returns null if not logged in.
   */
  const session = await auth();

  // Server-side redirect if somehow middleware didn't catch it
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  /**
   * Use the user's ID (from the session) to fetch their orders.
   * This demonstrates fetching user-specific data in a Server Component.
   *
   * No API route needed — direct DB access from the server component!
   */
  const orders = getOrdersByUserId(parseInt(session.user.id));

  /**
   * session.user contains the fields we set in the session callback in auth.ts:
   *  - session.user.id    (string — we set this from token.id)
   *  - session.user.name  (string)
   *  - session.user.email (string)
   *  - session.user.role  (string — custom field we added)
   */
  const userRole = (session.user as { role?: string }).role ?? "user";
  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            {/* Avatar placeholder */}
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-2xl">
              {session.user?.name?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {session.user?.name}
              </h1>
              <p className="text-gray-500 text-sm">{session.user?.email}</p>
              {/* User ID — from the JWT session */}
              <p className="text-xs text-gray-400 mt-0.5">
                User ID: {session.user?.id}
              </p>
            </div>
          </div>

          {/*
            ROLE-BASED UI:
            The role is stored in the JWT token (set in auth.ts jwt callback).
            We read it from session.user.role here.
          */}
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              userRole === "admin"
                ? "bg-purple-100 text-purple-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {userRole === "admin" ? "👑 Admin" : "👤 User"}
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
            <p className="text-xs text-gray-500">Orders</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {formatPrice(totalSpent)}
            </p>
            <p className="text-xs text-gray-500">Total Spent</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-indigo-600">Active</p>
            <p className="text-xs text-gray-500">Account Status</p>
          </div>
        </div>
      </div>

      {/* Session data explorer — great for learning! */}
      <div className="bg-gray-900 rounded-2xl p-5 mb-6 font-mono text-sm">
        <p className="text-gray-400 text-xs mb-3 uppercase tracking-wide">
          Session data (what auth() returns):
        </p>
        <pre className="text-green-400 overflow-auto">
          {JSON.stringify(
            {
              user: {
                id: session.user?.id,
                name: session.user?.name,
                email: session.user?.email,
                role: userRole,
              },
              expires: session.expires,
            },
            null,
            2
          )}
        </pre>
      </div>

      {/* Order history */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Order History</h2>
        </div>

        {orders.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-400 mb-3">No orders yet.</p>
            <a
              href="/shop"
              className="text-sm text-indigo-600 hover:underline"
            >
              Start shopping →
            </a>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {orders.map((order) => {
              // Parse the JSON items back to an array
              const items = JSON.parse(order.items) as {
                productName: string;
                quantity: number;
                price: number;
              }[];

              return (
                <div key={order.id} className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-medium text-gray-900">
                        Order #{order.id}
                      </span>
                      <span className="ml-3 text-xs text-gray-400">
                        {new Date(order.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900">
                        {formatPrice(order.total)}
                      </span>
                      <span
                        className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                          order.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <ul className="text-sm text-gray-500 space-y-0.5">
                    {items.map((item, i) => (
                      <li key={i}>
                        {item.quantity}× {item.productName} — {formatPrice(item.price)}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
