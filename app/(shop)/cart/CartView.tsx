/**
 * app/(shop)/cart/CartView.tsx — Cart UI (Client Component)
 * =============================================================================
 *
 * Handles the interactive cart UI: updating quantities, removing items,
 * and placing orders.
 *
 * The `placeOrderAction` is a Server Action called from a Client Component.
 * This demonstrates an important Next.js pattern: calling Server Actions
 * from Client Components without a form (using a button click handler).
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { useCart } from "@/components/CartContext";
import { placeOrderAction } from "@/app/actions/auth";
import { formatPrice } from "@/lib/products";

type CartViewProps = {
  userId: string;
  userName: string;
};

export default function CartView({ userName }: CartViewProps) {
  const { items, itemCount, total, updateQuantity, removeItem, clearCart } = useCart();
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<number | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  async function handleCheckout() {
    if (items.length === 0) return;

    setIsOrdering(true);
    setOrderError(null);

    /**
     * Calling a Server Action from a Client Component:
     * ------------------------------------------------
     * Server Actions can be called directly as async functions in event handlers.
     * The function runs on the server — the client sends a POST request automatically.
     *
     * This is different from a form submission — we call it programmatically
     * and handle the result directly.
     */
    const result = await placeOrderAction(
      items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
      })),
      total
    );

    setIsOrdering(false);

    if ("error" in result) {
      setOrderError(result.error ?? "Unknown error");
    } else {
      setOrderSuccess(result.orderId);
      clearCart(); // Clear the cart after successful order
    }
  }

  // --- Order success state ---
  if (orderSuccess) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Order Placed!</h2>
        <p className="text-gray-500 mb-1">
          Thanks, <strong>{userName}</strong>! Your order #{orderSuccess} is confirmed.
        </p>
        <p className="text-sm text-gray-400 mb-6">
          You can track your order in the dashboard.
        </p>
        <div className="flex gap-3 justify-center">
          <a
            href="/shop"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors text-sm"
          >
            Continue Shopping
          </a>
          <a
            href="/dashboard"
            className="px-4 py-2 bg-white text-gray-700 rounded-lg font-medium border border-gray-200 hover:bg-gray-50 transition-colors text-sm"
          >
            View Dashboard
          </a>
        </div>
      </div>
    );
  }

  // --- Empty cart state ---
  if (itemCount === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some products to get started!</p>
        <a
          href="/shop"
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          Browse Products
        </a>
      </div>
    );
  }

  // --- Cart with items ---
  return (
    <div className="grid md:grid-cols-3 gap-6">
      {/* Cart items list */}
      <div className="md:col-span-2 space-y-3">
        {items.map((item) => (
          <div
            key={item.product.id}
            className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 items-center"
          >
            {/* Product image */}
            <div className="text-3xl w-12 h-12 flex items-center justify-center bg-indigo-50 rounded-lg flex-shrink-0">
              {item.product.image}
            </div>

            {/* Product info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 truncate">
                {item.product.name}
              </h3>
              <p className="text-sm text-gray-500">{item.product.category}</p>
              <p className="text-sm font-semibold text-indigo-600">
                {formatPrice(item.product.price)}
              </p>
            </div>

            {/* Quantity controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 flex items-center justify-center text-sm font-bold transition-colors"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50 flex items-center justify-center text-sm font-bold transition-colors"
              >
                +
              </button>
            </div>

            {/* Subtotal + Remove */}
            <div className="text-right flex-shrink-0">
              <p className="font-semibold text-gray-900 text-sm">
                {formatPrice(item.product.price * item.quantity)}
              </p>
              <button
                onClick={() => removeItem(item.product.id)}
                className="text-xs text-red-400 hover:text-red-600 mt-0.5 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 h-fit">
        <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>

        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <div className="flex justify-between">
            <span>Items ({itemCount})</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span className="text-green-600">Free</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 text-base border-t pt-2 mt-2">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        {orderError && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg mb-3">
            {orderError}
          </p>
        )}

        <button
          onClick={handleCheckout}
          disabled={isOrdering}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        >
          {isOrdering ? "Placing Order..." : "Place Order"}
        </button>

        <button
          onClick={clearCart}
          className="w-full mt-2 py-2 text-sm text-gray-500 hover:text-red-500 transition-colors"
        >
          Clear cart
        </button>
      </div>
    </div>
  );
}
