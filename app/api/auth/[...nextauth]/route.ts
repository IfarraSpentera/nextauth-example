/**
 * app/api/auth/[...nextauth]/route.ts — NextAuth API Route Handler
 * =============================================================================
 *
 * This file is the ENTRY POINT for all NextAuth HTTP requests.
 *
 * THE [...nextauth] CATCH-ALL ROUTE:
 * -----------------------------------
 * The `[...nextauth]` folder name is a "catch-all" dynamic route in Next.js.
 * It matches ANY path that starts with /api/auth/, including:
 *
 *   POST /api/auth/callback/credentials  ← login form submission
 *   GET  /api/auth/session               ← fetch current session
 *   POST /api/auth/signout               ← sign out
 *   GET  /api/auth/csrf                  ← CSRF token
 *   GET  /api/auth/providers             ← list configured providers
 *
 * HOW IT WORKS:
 * -------------
 * 1. NextAuth generates `handlers` (GET and POST functions) from our config
 * 2. We export them here so Next.js routes those HTTP requests to NextAuth
 * 3. NextAuth internally decides what to do based on the URL path
 *
 * This file intentionally has very little code — all the logic is in auth.ts.
 * This is the NextAuth v5 recommended pattern ("lazy" route initialization).
 *
 * IMPORTANT: Do NOT add any custom logic here. Put it in auth.ts instead.
 *
 * =============================================================================
 */

// Import the pre-built GET and POST handlers from our NextAuth config
import { handlers } from "@/auth";

// Export them as named exports that Next.js Route Handlers expect.
// Next.js App Router requires HTTP method names as exports.
export const { GET, POST } = handlers;
