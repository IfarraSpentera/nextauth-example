/**
 * app/(shop)/layout.tsx — Shop Layout
 * =============================================================================
 *
 * This layout applies to all routes inside the (shop) route group:
 *  - /shop               (product listing)
 *  - /shop/products/[id] (product detail)
 *  - /cart               (shopping cart — protected)
 *  - /dashboard          (user dashboard — protected)
 *
 * It adds the Navbar to all these pages.
 *
 * Note: This is a SERVER COMPONENT. The Navbar inside is a Client Component
 * because it uses useSession() — Next.js handles this boundary automatically.
 *
 * =============================================================================
 */

import Navbar from "@/components/Navbar";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar is a client component — renders auth state dynamically */}
      <Navbar />
      <main>{children}</main>
    </div>
  );
}
