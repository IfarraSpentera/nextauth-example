/**
 * lib/products.ts — Fake Product Data
 * =============================================================================
 *
 * In a real e-commerce app, products would be fetched from a database.
 * For this demo, we use static data to keep the focus on authentication.
 *
 * The auth concepts demonstrated here:
 *  - Public routes: /shop — anyone can browse products
 *  - Protected routes: /cart, /dashboard — requires login
 *  - Role-based: /admin — only 'admin' role can access
 *
 * =============================================================================
 */

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string; // emoji used as placeholder image
  stock: number;
  rating: number;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

/**
 * PRODUCTS — 12 fake products across 4 categories
 */
export const PRODUCTS: Product[] = [
  // Electronics
  {
    id: 1,
    name: "Wireless Headphones",
    description: "Premium noise-cancelling headphones with 30-hour battery life and crystal-clear audio.",
    price: 149.99,
    category: "Electronics",
    image: "🎧",
    stock: 42,
    rating: 4.8,
  },
  {
    id: 2,
    name: "Smart Watch",
    description: "Track your fitness, receive notifications, and more with this sleek smartwatch.",
    price: 249.99,
    category: "Electronics",
    image: "⌚",
    stock: 28,
    rating: 4.6,
  },
  {
    id: 3,
    name: "Mechanical Keyboard",
    description: "Tactile RGB mechanical keyboard with Cherry MX switches for the ultimate typing experience.",
    price: 89.99,
    category: "Electronics",
    image: "⌨️",
    stock: 55,
    rating: 4.7,
  },
  // Clothing
  {
    id: 4,
    name: "Casual Hoodie",
    description: "Comfortable cotton-blend hoodie perfect for any occasion. Available in multiple colors.",
    price: 39.99,
    category: "Clothing",
    image: "👕",
    stock: 120,
    rating: 4.5,
  },
  {
    id: 5,
    name: "Running Sneakers",
    description: "Lightweight, breathable running shoes with superior cushioning for long distances.",
    price: 79.99,
    category: "Clothing",
    image: "👟",
    stock: 64,
    rating: 4.4,
  },
  {
    id: 6,
    name: "Denim Jacket",
    description: "Classic denim jacket with a modern fit. A wardrobe essential.",
    price: 59.99,
    category: "Clothing",
    image: "🧥",
    stock: 33,
    rating: 4.3,
  },
  // Books
  {
    id: 7,
    name: "Clean Code",
    description: "Robert C. Martin's timeless guide to writing readable, maintainable software.",
    price: 34.99,
    category: "Books",
    image: "📚",
    stock: 87,
    rating: 4.9,
  },
  {
    id: 8,
    name: "The Pragmatic Programmer",
    description: "From journeyman to master — essential reading for every software developer.",
    price: 29.99,
    category: "Books",
    image: "📖",
    stock: 62,
    rating: 4.8,
  },
  {
    id: 9,
    name: "Design Patterns",
    description: "The Gang of Four classic on reusable object-oriented software design patterns.",
    price: 44.99,
    category: "Books",
    image: "📘",
    stock: 41,
    rating: 4.6,
  },
  // Home & Kitchen
  {
    id: 10,
    name: "Coffee Maker",
    description: "Programmable 12-cup coffee maker with a built-in grinder and thermal carafe.",
    price: 119.99,
    category: "Home & Kitchen",
    image: "☕",
    stock: 19,
    rating: 4.7,
  },
  {
    id: 11,
    name: "Desk Lamp",
    description: "LED desk lamp with adjustable color temperature and brightness. USB charging port included.",
    price: 45.99,
    category: "Home & Kitchen",
    image: "💡",
    stock: 73,
    rating: 4.5,
  },
  {
    id: 12,
    name: "Plant Pot Set",
    description: "Set of 3 minimalist ceramic plant pots in graduated sizes. Perfect for succulents.",
    price: 24.99,
    category: "Home & Kitchen",
    image: "🪴",
    stock: 95,
    rating: 4.4,
  },
];

/** Get all unique categories */
export const CATEGORIES = [...new Set(PRODUCTS.map((p) => p.category))];

/** Get a single product by ID */
export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

/** Get products filtered by category */
export function getProductsByCategory(category: string): Product[] {
  return PRODUCTS.filter((p) => p.category === category);
}

/** Format price as currency string */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}
