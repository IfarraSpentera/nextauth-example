/**
 * lib/strapi.ts — Strapi API Client
 * =============================================================================
 *
 * This module handles all communication with the Strapi headless CMS.
 * It is used by lib/cms.ts when the CMS environment variable is set to
 * "strapi".
 *
 * STRAPI REST API BASICS
 * ----------------------
 * Strapi automatically exposes a REST API for every content type you create.
 * The base URL is configured in STRAPI_URL (default: http://localhost:1337).
 *
 *   GET /api/products                    → list all products
 *   GET /api/products?populate=category  → list with category relation
 *   GET /api/products?filters[id][$eq]=1 → filter by numeric id
 *   GET /api/categories                  → list all categories
 *
 * AUTHENTICATION
 * --------------
 * Strapi supports multiple auth methods for API access:
 *
 *   1. Public routes (no auth) — simplest for read-only public data.
 *      Enable in: Strapi Admin → Settings → Roles → Public → check "find" & "findOne"
 *
 *   2. API Tokens — recommended for production.
 *      Generate in: Strapi Admin → Settings → API Tokens → Create new token
 *      Set STRAPI_API_TOKEN in .env.local.  If the env var is absent, we fall
 *      back to unauthenticated requests (only works if routes are public).
 *
 * STRAPI v5 RESPONSE FORMAT
 * -------------------------
 * In Strapi v5, attributes are directly on the data object (no nested
 * `attributes` wrapper like in Strapi v4):
 *
 *   {
 *     "data": [
 *       {
 *         "id": 1,
 *         "documentId": "abc123",   ← stable string ID (used in REST URLs)
 *         "name": "Wireless Headphones",
 *         "price": 149.99,
 *         "category": {             ← populated relation (when ?populate=category)
 *           "id": 1,
 *           "documentId": "def456",
 *           "name": "Electronics"
 *         }
 *       }
 *     ],
 *     "meta": {
 *       "pagination": { "page": 1, "pageSize": 25, "pageCount": 1, "total": 12 }
 *     }
 *   }
 *
 * =============================================================================
 */

import type { Product } from './products';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * Base URL of the Strapi server.
 * Must NOT have a trailing slash.
 */
const STRAPI_URL = (process.env.STRAPI_URL ?? 'http://localhost:1337').replace(/\/$/, '');

/**
 * Optional Bearer token for authenticated API access.
 * If not set, requests are sent without Authorization headers,
 * which only works when routes are set to "Public" in Strapi admin.
 */
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

// ---------------------------------------------------------------------------
// Strapi v5 response types
// ---------------------------------------------------------------------------

/** Shape of a single product object returned by the Strapi REST API. */
type StrapiProduct = {
  id: number;
  documentId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  rating: number;
  /** Populated when ?populate=category is included in the request. */
  category?: {
    id: number;
    documentId: string;
    name: string;
    slug: string;
  } | null;
};

/** Shape of a single category object returned by the Strapi REST API. */
type StrapiCategory = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
};

/** Wrapper for list responses (data array + pagination meta). */
type StrapiListResponse<T> = {
  data: T[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
};

// ---------------------------------------------------------------------------
// HTTP helper
// ---------------------------------------------------------------------------

/**
 * Thin wrapper around fetch() that:
 *   - Prepends the Strapi base URL
 *   - Injects the Authorization header when STRAPI_API_TOKEN is set
 *   - Throws a descriptive error on non-2xx responses
 *
 * Next.js extends fetch() with caching options.  By default, server-side
 * fetches are NOT cached (equivalent to { cache: 'no-store' }).
 * To cache: pass { next: { revalidate: 60 } } as the third argument.
 */
async function strapiGet<T>(
  path: string,
  params: Record<string, string> = {},
  fetchOptions: RequestInit = {}
): Promise<T> {
  // Build query string from params object
  const qs = new URLSearchParams(params).toString();
  const url = `${STRAPI_URL}${path}${qs ? `?${qs}` : ''}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Attach Bearer token if one is configured
  if (STRAPI_API_TOKEN) {
    headers['Authorization'] = `Bearer ${STRAPI_API_TOKEN}`;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: { ...headers, ...(fetchOptions.headers ?? {}) },
  });

  if (!response.ok) {
    // Surface a useful error instead of a cryptic JSON parse failure
    throw new Error(
      `Strapi API error: ${response.status} ${response.statusText} — ${url}`
    );
  }

  return response.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Mapping helpers
// ---------------------------------------------------------------------------

/**
 * Convert a Strapi product object to the Product type used by the Next.js app.
 * This normalisation means the rest of the app is completely decoupled from
 * Strapi's response shape.
 */
function mapStrapiProduct(item: StrapiProduct): Product {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    // Fall back to 'Uncategorized' if the relation was not populated
    category: item.category?.name ?? 'Uncategorized',
    image: item.image,
    stock: item.stock,
    rating: item.rating,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetch all products from Strapi, optionally filtered by category name.
 *
 * We request pageSize=100 to get all products in a single request (the demo
 * only has 12).  For larger catalogues, implement pagination.
 *
 * @param category — optional category name to filter by (e.g. "Electronics")
 */
export async function fetchStrapiProducts(category?: string): Promise<Product[]> {
  // Base query params: populate the category relation and raise page size
  const params: Record<string, string> = {
    'populate': 'category',
    'pagination[pageSize]': '100',
  };

  // Add a category filter when one is requested
  if (category && category !== 'All') {
    // Filter by the category's name field through the relation
    params['filters[category][name][$eq]'] = category;
  }

  const response = await strapiGet<StrapiListResponse<StrapiProduct>>(
    '/api/products',
    params,
    // ISR: revalidate every 60 seconds so product updates appear quickly.
    // Change to { cache: 'no-store' } to always fetch fresh data.
    { next: { revalidate: 60 } }
  );

  return response.data.map(mapStrapiProduct);
}

/**
 * Fetch a single product by its numeric database ID.
 *
 * We cannot use /api/products/:documentId directly with a numeric ID, so we
 * filter using the `id` field.  Strapi's auto-increment IDs are stable as long
 * as data is not re-seeded.
 *
 * @param id — numeric product ID (same as used in the /shop/products/[id] URL)
 */
export async function fetchStrapiProductById(id: number): Promise<Product | undefined> {
  const response = await strapiGet<StrapiListResponse<StrapiProduct>>(
    '/api/products',
    {
      'populate': 'category',
      'filters[id][$eq]': String(id),
      'pagination[pageSize]': '1',
    },
    { next: { revalidate: 60 } }
  );

  const item = response.data[0];
  return item ? mapStrapiProduct(item) : undefined;
}

/**
 * Fetch all unique category names from Strapi.
 *
 * Returns a plain string array so it matches the CATEGORIES constant from
 * lib/products.ts (the local data fallback).
 */
export async function fetchStrapiCategories(): Promise<string[]> {
  const response = await strapiGet<StrapiListResponse<StrapiCategory>>(
    '/api/categories',
    { 'pagination[pageSize]': '100' },
    { next: { revalidate: 300 } } // categories change rarely — cache 5 min
  );

  return response.data.map((c) => c.name);
}
