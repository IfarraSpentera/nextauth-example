/**
 * app/(auth)/layout.tsx — Authentication Layout
 * =============================================================================
 *
 * ROUTE GROUPS: (auth)
 * --------------------
 * The `(auth)` folder name wrapped in parentheses is a Next.js "Route Group".
 *
 * Route groups:
 *  - DON'T affect the URL path (the folder name is invisible in URLs)
 *  - DO allow you to apply a different layout to a set of pages
 *  - Are great for organizing related pages (login, register, forgot-password)
 *
 * Result:
 *   app/(auth)/login/page.tsx   → accessible at /login (not /(auth)/login)
 *   app/(auth)/register/page.tsx → accessible at /register
 *
 * This layout gives auth pages a centered, card-style design without the
 * navbar — since we don't need navigation while on the login screen.
 *
 * =============================================================================
 */

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
      {/* Auth card wrapper */}
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <a href="/shop" className="inline-flex items-center gap-2 text-2xl font-bold text-indigo-600">
            <span className="text-3xl">🛍️</span>
            <span>NextShop</span>
          </a>
          <p className="mt-2 text-sm text-gray-500">
            NextAuth.js v5 + SQLite Demo
          </p>
        </div>

        {/* Page content (login/register form) */}
        {children}
      </div>
    </div>
  );
}
