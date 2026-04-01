/**
 * components/AuthProvider.tsx — Session Context Provider
 * =============================================================================
 *
 * WHY DO WE NEED THIS?
 * --------------------
 * NextAuth's `useSession()` hook (for Client Components) requires a
 * `<SessionProvider>` wrapping the app. Without it, `useSession()` throws.
 *
 * The SessionProvider:
 *  - Fetches the session from /api/auth/session on mount
 *  - Caches it in React context
 *  - Makes it available to all child components via useSession()
 *  - Automatically refreshes the session when the tab regains focus
 *
 * WHY A SEPARATE WRAPPER?
 * -----------------------
 * Next.js App Router requires that only CLIENT COMPONENTS can use React
 * context and hooks. But our root layout (layout.tsx) is a Server Component
 * by default — it can't use "use client".
 *
 * Solution: Extract the provider into a separate "use client" component
 * and import it into the server layout. The server layout renders the wrapper
 * which in turn provides context to all client children.
 *
 * SERVER COMPONENT TREE:
 *   layout.tsx (server) → AuthProvider (client boundary) → children
 *
 * =============================================================================
 */

"use client";

// SessionProvider from next-auth/react is a Client Component
import { SessionProvider } from "next-auth/react";

type AuthProviderProps = {
  children: React.ReactNode;
};

/**
 * AuthProvider wraps the app with NextAuth's SessionProvider.
 *
 * `refetchInterval={0}` disables automatic background session polling.
 * `refetchOnWindowFocus={true}` re-fetches when the user returns to the tab.
 */
export default function AuthProvider({ children }: AuthProviderProps) {
  return (
    <SessionProvider
      refetchInterval={0}
      refetchOnWindowFocus={true}
    >
      {children}
    </SessionProvider>
  );
}
