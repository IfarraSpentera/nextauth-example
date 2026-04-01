/**
 * auth.ts — NextAuth v5 Configuration (ROOT LEVEL)
 * =============================================================================
 *
 * This is THE most important file in the auth system. It lives at the project
 * root and exports everything the rest of the app needs for authentication.
 *
 * HOW NEXTAUTH v5 WORKS (High-level):
 * ------------------------------------
 *
 *  1. PROVIDERS — Define how users authenticate.
 *     - Credentials: username/password (our case)
 *     - OAuth: Google, GitHub, etc.
 *     - Magic Links: passwordless email
 *
 *  2. CALLBACKS — Customize what data goes into the session/JWT.
 *     - jwt()    → runs when JWT is created or updated
 *     - session() → runs when session is read by client
 *
 *  3. SESSION STRATEGY:
 *     - "jwt" (default): session stored in an encrypted cookie (no DB needed)
 *     - "database": session stored in a DB table (requires adapter)
 *
 *     We use "jwt" here — simpler and works without an adapter.
 *
 * EXPORTS FROM THIS FILE:
 * -----------------------
 *  handlers  → { GET, POST } route handlers for app/api/auth/[...nextauth]/route.ts
 *  signIn    → server-side sign-in function (call from Server Actions)
 *  signOut   → server-side sign-out function
 *  auth      → reads the current session (Server Components, API routes, middleware)
 *
 * =============================================================================
 */

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getUserByEmail } from "@/lib/db";

// ---------------------------------------------------------------------------
// NextAuth Configuration
// ---------------------------------------------------------------------------

export const { handlers, signIn, signOut, auth } = NextAuth({
  /**
   * PROVIDERS
   * ---------
   * A provider defines one authentication method. You can have multiple.
   *
   * `Credentials` is the most flexible provider — you control the login
   * logic entirely through the `authorize()` callback.
   */
  providers: [
    Credentials({
      /**
       * `name` is displayed on the default NextAuth sign-in page.
       * Since we have a custom login page, this mostly affects the UI fallback.
       */
      name: "Credentials",

      /**
       * `credentials` defines the fields shown on the built-in sign-in form.
       * We use a custom form, but this config is still required for TypeScript
       * type safety in the `authorize` callback.
       */
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "you@example.com",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      /**
       * authorize(credentials)
       * -----------------------
       * This is the heart of credentials authentication.
       *
       * Called when a user submits the login form.
       * Must return a user object if credentials are valid, or null if invalid.
       *
       * The returned object becomes the JWT payload (after going through the
       * `jwt` callback below).
       *
       * SECURITY NOTES:
       *  - Never return the password in the user object
       *  - Use bcrypt.compare() — timing-safe password comparison
       *  - Return null (not throw) for invalid credentials to avoid leaking info
       */
      async authorize(credentials) {
        // Basic validation — ensure both fields were provided
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        // Look up the user in our SQLite database
        const user = getUserByEmail(email);

        // If no user found with that email, return null
        // (NextAuth will show an error to the user)
        if (!user) {
          return null;
        }

        /**
         * bcrypt.compare() safely compares the plain-text password the user
         * entered against the hashed password stored in the database.
         *
         * WHY NOT user.password === password?
         * Because bcrypt hashes are one-way — you can't reverse them.
         * bcrypt.compare() re-hashes the input and checks if it matches.
         *
         * This also protects against timing attacks (comparing character by
         * character would leak info about how many characters match).
         */
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
          return null;
        }

        /**
         * Return the user object that will be stored in the JWT.
         * IMPORTANT: Do NOT include the password here!
         *
         * The `id` must be a string — NextAuth's User type requires string IDs.
         */
        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role, // custom field — needs to be passed through callbacks
        };
      },
    }),
  ],

  /**
   * CALLBACKS
   * ---------
   * Callbacks let you customize the JWT and session objects.
   * They run in this order:
   *
   *   1. authorize() returns user → jwt() callback runs
   *   2. jwt() returns token → session() callback runs (when session is read)
   *
   * Without these callbacks, custom fields like `role` would be lost
   * because NextAuth only persists a minimal default user shape.
   */
  callbacks: {
    /**
     * jwt({ token, user })
     * ---------------------
     * Runs whenever a JWT is created (on sign-in) or updated.
     *
     * `user` is only available on the FIRST call (sign-in).
     * On subsequent calls (session refresh), `user` is undefined.
     *
     * This is where we ADD our custom fields to the token so they
     * persist across requests.
     */
    async jwt({ token, user }) {
      if (user) {
        // First sign-in: copy custom fields from user object to token
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "user";
      }
      return token;
    },

    /**
     * session({ session, token })
     * ----------------------------
     * Runs whenever the session is read (via `auth()` or `useSession()`).
     *
     * The `session` object is what gets returned to your components.
     * By default it only has { user: { name, email, image }, expires }.
     *
     * We copy our custom fields from the JWT `token` into `session.user`
     * so components can access `session.user.id` and `session.user.role`.
     */
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },

  /**
   * PAGES
   * -----
   * Override the default NextAuth UI pages with our custom pages.
   * If you don't specify these, NextAuth shows its own basic pages at:
   *   /api/auth/signin
   *   /api/auth/error
   */
  pages: {
    signIn: "/login",   // Our custom login page
    error: "/login",    // Redirect auth errors to login page
  },

  /**
   * SESSION
   * -------
   * `strategy: "jwt"` means sessions are stored in encrypted cookies.
   * No database table needed for sessions — great for demos!
   *
   * `maxAge` is how long (in seconds) the session cookie lasts.
   * 30 days = 30 * 24 * 60 * 60 = 2,592,000 seconds
   */
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
});
