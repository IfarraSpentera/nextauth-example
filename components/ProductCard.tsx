/**
 * components/ProductCard.tsx — Product Display Card
 * =============================================================================
 *
 * This is a CLIENT COMPONENT because it:
 *  - Handles click events (Add to Cart button)
 *  - Uses the useCart() hook
 *  - Uses useSession() to check if user is logged in before adding to cart
 *
 * AUTH IN CLIENT COMPONENTS:
 * ---------------------------
 * We use `useSession()` to check if the user is logged in.
 * If not logged in and they try to add to cart, we redirect to /login.
 *
 * This is a "soft" protection — the real protection is in middleware.ts
 * (which blocks /cart if not logged in). This is just UX improvement.
 *
 * =============================================================================
 */

"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { useCart } from "@/components/CartContext";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { data: session } = useSession();
  const { addItem } = useCart();
  const router = useRouter();

  function handleAddToCart() {
    if (!session) {
      // Redirect to login with callbackUrl back to the shop
      router.push("/login?callbackUrl=/shop");
      return;
    }
    addItem(product);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      {/* Product Image (emoji placeholder) */}
      <Link href={`/shop/products/${product.id}`}>
        <div className="h-40 bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center text-6xl cursor-pointer hover:scale-105 transition-transform">
          {product.image}
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category badge */}
        <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full w-fit">
          {product.category}
        </span>

        {/* Name */}
        <Link href={`/shop/products/${product.id}`}>
          <h3 className="mt-2 font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-1 text-sm text-gray-500 line-clamp-2 flex-1">
          {product.description} 
        </p>

        {/* Rating */}
        <div className="mt-2 flex items-center gap-1 text-sm">
          <span className="text-yellow-400">★</span>
          <span className="text-gray-700 font-medium">{product.rating}</span>
          <span className="text-gray-400">({product.stock} in stock)</span>
        </div>

        {/* Price + Add to Cart */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          <button
            onClick={handleAddToCart}
            className="text-sm px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 active:scale-95 transition-all font-medium"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
