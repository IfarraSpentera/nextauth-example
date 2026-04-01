/**
 * app/(shop)/shop/products/[id]/page.tsx — Product Detail Page (PUBLIC)
 * =============================================================================
 *
 * DYNAMIC ROUTES: [id]
 * --------------------
 * The `[id]` folder creates a dynamic segment. Any URL matching
 * /shop/products/* will be handled by this page.
 *
 * Examples:
 *   /shop/products/1  → params.id = "1"
 *   /shop/products/7  → params.id = "7"
 *
 * The `params` prop contains the dynamic segment values.
 *
 * This is a SERVER COMPONENT — reads product data server-side.
 *
 * =============================================================================
 */

import { auth } from "@/auth";
import { getProductById, formatPrice } from "@/lib/products";
import AddToCartButton from "./AddToCartButton";
import { notFound } from "next/navigation";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = getProductById(parseInt(id));

  // 404 if product doesn't exist
  if (!product) {
    notFound();
  }

  // Check session for auth-aware UI (optional on public page)
  const session = await auth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <a
        href="/shop"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
      >
        ← Back to shop
      </a>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Product image */}
          <div className="h-72 md:h-auto bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center text-8xl p-8">
            {product.image}
          </div>

          {/* Product details */}
          <div className="p-8">
            {/* Category */}
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {product.category}
            </span>

            {/* Name */}
            <h1 className="mt-3 text-2xl font-bold text-gray-900">
              {product.name}
            </h1>

            {/* Rating & Stock */}
            <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <span className="text-yellow-400">★</span>
                <strong className="text-gray-700">{product.rating}</strong>
              </span>
              <span>{product.stock} in stock</span>
            </div>

            {/* Description */}
            <p className="mt-4 text-gray-600 leading-relaxed">
              {product.description}
            </p>

            {/* Price */}
            <div className="mt-6">
              <span className="text-3xl font-bold text-gray-900">
                {formatPrice(product.price)}
              </span>
            </div>

            {/* Add to Cart — Client Component */}
            <div className="mt-6">
              {session ? (
                // User is logged in: show the add to cart button
                <AddToCartButton product={product} />
              ) : (
                // User is not logged in: prompt to sign in
                <div className="space-y-3">
                  <a
                    href={`/login?callbackUrl=/shop/products/${product.id}`}
                    className="block w-full py-3 px-4 bg-indigo-600 text-white rounded-xl font-medium text-center hover:bg-indigo-700 transition-colors"
                  >
                    Sign in to Add to Cart
                  </a>
                  <p className="text-xs text-center text-gray-400">
                    or{" "}
                    <a href="/register" className="text-indigo-500 hover:underline">
                      create a free account
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
