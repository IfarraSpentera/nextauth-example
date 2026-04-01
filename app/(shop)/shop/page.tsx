/**
 * app/(shop)/shop/page.tsx — Product Listing Page (PUBLIC)
 * =============================================================================
 *
 * This is a SERVER COMPONENT — publicly accessible, no authentication required.
 *
 * SERVER COMPONENT BENEFITS for this page:
 *  - Product data is rendered at request time on the server (no client JS needed)
 *  - Faster initial page load (no loading spinner for products)
 *  - Better SEO (content is in the HTML response)
 *
 * AUTH IN SERVER COMPONENTS:
 * ---------------------------
 * We optionally read the session with `auth()` to personalize the greeting.
 * But the page works fine even without a session (it's public).
 *
 * `auth()` is the server-side session reader from our auth.ts.
 * Unlike `useSession()` (client), it's a simple async function call.
 *
 * =============================================================================
 */

import { auth } from "@/auth";
import { PRODUCTS, CATEGORIES } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

type ShopPageProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  /**
   * Read the current session — SERVER SIDE.
   * This is zero-cost: reads directly from the JWT cookie, no network call.
   *
   * session is null if not logged in, or { user: { id, name, email, role } }
   */
  const session = await auth();
  const params = await searchParams;
  const activeCategory = params.category ?? "All";

  // Filter products by category
  const filteredProducts =
    activeCategory === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {session
            ? `Welcome back, ${session.user?.name?.split(" ")[0]}! 👋`
            : "Welcome to NextShop 🛍️"}
        </h1>
        <p className="mt-2 text-gray-500">
          {session
            ? "Here's what's new in our store today."
            : "Browse our collection. Sign in to add items to your cart."}
        </p>
      </div>

      {/* Category filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {["All", ...CATEGORIES].map((category) => (
          <a
            key={category}
            href={category === "All" ? "/shop" : `/shop?category=${encodeURIComponent(category)}`}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === category
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
            }`}
          >
            {category}
          </a>
        ))}
      </div>

      {/* Product grid */}
      {filteredProducts.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No products in this category.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            // ProductCard is a Client Component — handles cart interaction
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Auth prompt for non-logged-in users */}
      {!session && (
        <div className="mt-12 p-6 bg-indigo-50 border border-indigo-100 rounded-2xl text-center">
          <p className="text-lg font-semibold text-indigo-900 mb-2">
            Ready to shop?
          </p>
          <p className="text-indigo-700 mb-4">
            Sign in or create an account to add items to your cart and checkout.
          </p>
          <div className="flex items-center justify-center gap-3">
            <a
              href="/login"
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Sign In
            </a>
            <a
              href="/register"
              className="px-6 py-2 bg-white text-indigo-600 rounded-lg font-medium border border-indigo-200 hover:bg-indigo-50 transition-colors"
            >
              Create Account
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
