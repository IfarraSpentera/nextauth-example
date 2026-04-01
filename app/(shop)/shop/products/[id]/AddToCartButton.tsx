/**
 * app/(shop)/shop/products/[id]/AddToCartButton.tsx — Client Component
 * =============================================================================
 *
 * Isolated client component for the "Add to Cart" interaction.
 * The parent page is a Server Component, so we extract this interactive
 * part into its own Client Component.
 *
 * This demonstrates the "islands of interactivity" pattern:
 *  - Server Component renders the static product info
 *  - Client Component handles the cart button interaction
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { useCart } from "@/components/CartContext";
import type { Product } from "@/lib/products";

type AddToCartButtonProps = {
  product: Product;
};

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);

  const cartItem = items.find((item) => item.product.id === product.id);

  function handleAddToCart() {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleAddToCart}
        className={`w-full py-3 px-4 rounded-xl font-medium transition-all ${
          added
            ? "bg-green-600 text-white"
            : "bg-indigo-600 text-white hover:bg-indigo-700"
        }`}
      >
        {added ? "✓ Added to Cart!" : "Add to Cart"}
      </button>

      {cartItem && (
        <p className="text-xs text-center text-gray-500">
          {cartItem.quantity} in your cart —{" "}
          <a href="/cart" className="text-indigo-500 hover:underline">
            View cart
          </a>
        </p>
      )}
    </div>
  );
}
