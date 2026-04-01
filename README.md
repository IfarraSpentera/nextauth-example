# NextShop — NextAuth.js v5 + SQLite Demo

A fully-commented fake e-commerce app demonstrating **NextAuth.js v5 (beta)**
with **SQLite** for user storage, built on **Next.js 16** (App Router).

---

## What This Demo Covers

| Concept | Where to look |
|---|---|
| NextAuth v5 configuration | `auth.ts` |
| SQLite database setup | `lib/db.ts` |
| Route protection (middleware) | `middleware.ts` |
| API route handler | `app/api/auth/[...nextauth]/route.ts` |
| Server Actions for login/register | `app/actions/auth.ts` |
| Reading session (server) | `app/(shop)/dashboard/page.tsx` |
| Reading session (client) | `components/Navbar.tsx` |
| `useActionState` form pattern | `app/(auth)/login/LoginForm.tsx` |
| Role-based UI | `app/(shop)/dashboard/page.tsx` |
| Server + Client Component split | Every page in `app/(shop)/` |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Open http://localhost:3000
```

The SQLite database (`database.db`) is created automatically on first run with
two demo accounts:

| Email | Password | Role |
|---|---|---|
| admin@demo.com | admin123 | admin |
| user@demo.com | user123 | user |

---

## Project Structure

```
nextauth/
│
├── auth.ts                          ← NextAuth v5 configuration (READ THIS FIRST)
├── middleware.ts                    ← Route protection (runs before every request)
├── .env.local                       ← Environment variables (AUTH_SECRET, etc.)
│
├── lib/
│   ├── db.ts                        ← SQLite database: schema, queries, seeding
│   └── products.ts                  ← Fake product data for the e-commerce demo
│
├── app/
│   ├── layout.tsx                   ← Root layout: wraps app with AuthProvider + CartProvider
│   ├── page.tsx                     ← Root page: redirects to /shop
│   │
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts         ← NextAuth HTTP handler (GET + POST)
│   │
│   ├── actions/
│   │   └── auth.ts                  ← Server Actions: login, register, logout, place order
│   │
│   ├── (auth)/                      ← Route group: auth pages (no navbar)
│   │   ├── layout.tsx               ← Centered card layout for login/register
│   │   ├── login/
│   │   │   ├── page.tsx             ← Login page (Server Component)
│   │   │   └── LoginForm.tsx        ← Login form (Client Component, useActionState)
│   │   └── register/
│   │       ├── page.tsx             ← Register page (Server Component)
│   │       └── RegisterForm.tsx     ← Register form (Client Component)
│   │
│   └── (shop)/                      ← Route group: shop pages (with navbar)
│       ├── layout.tsx               ← Shop layout with Navbar
│       ├── shop/
│       │   ├── page.tsx             ← Product listing (PUBLIC, Server Component)
│       │   └── products/[id]/
│       │       ├── page.tsx         ← Product detail (PUBLIC, Server Component)
│       │       └── AddToCartButton.tsx ← Add to cart (Client Component)
│       ├── cart/
│       │   ├── page.tsx             ← Cart page (PROTECTED, Server Component)
│       │   └── CartView.tsx         ← Cart UI (Client Component)
│       └── dashboard/
│           └── page.tsx             ← User dashboard (PROTECTED, Server Component)
│
└── components/
    ├── AuthProvider.tsx             ← Wraps app with NextAuth SessionProvider
    ├── Navbar.tsx                   ← Navigation (Client Component, useSession)
    ├── ProductCard.tsx              ← Product card (Client Component, useCart)
    └── CartContext.tsx              ← Cart state management (React Context)
```

---

## Authentication Flow

### Login Flow

```
User fills login form
        │
        ▼
LoginForm.tsx (Client)
  useActionState → loginAction (Server Action)
        │
        ▼
app/actions/auth.ts → loginAction()
  signIn("credentials", { email, password })
        │
        ▼
auth.ts → authorize()
  1. getUserByEmail(email)       ← query SQLite
  2. bcrypt.compare(password, hash)
  3. return user object (without password)
        │
        ▼
auth.ts → jwt() callback
  Adds user.id + user.role to JWT token
        │
        ▼
NextAuth creates encrypted session cookie
        │
        ▼
redirect("/shop")
```

### Session Reading (Server Component)

```typescript
// In any Server Component or Server Action:
const session = await auth()

// session is:
// null               → user is not logged in
// { user: { id, name, email, role }, expires } → logged in
```

### Session Reading (Client Component)

```typescript
// In any Client Component:
"use client"
import { useSession } from "next-auth/react"

const { data: session, status } = useSession()

// status: "loading" | "authenticated" | "unauthenticated"
// session: Session | null
```

### Route Protection (Middleware)

```
Request to /dashboard
        │
        ▼
middleware.ts runs (Edge Runtime, before page)
  auth(request) → reads JWT cookie
        │
    ┌───┴───┐
    │       │
  No JWT  Has JWT
    │       │
    ▼       ▼
Redirect  Allow
to /login  through
```

---

## Key Concepts Explained

### NextAuth v5 vs v4

NextAuth v5 (Auth.js) has a simpler setup:

| v4 | v5 |
|---|---|
| `pages/api/auth/[...nextauth].ts` | `app/api/auth/[...nextauth]/route.ts` |
| `getServerSession(authOptions)` | `auth()` |
| Separate `authOptions` object | Single `auth.ts` config |
| `import { getSession } from "next-auth/react"` | `import { useSession } from "next-auth/react"` (same) |

### JWT vs Database Sessions

This demo uses **JWT sessions** (default):

```
┌─────────────┐     ┌──────────────────────────────────┐
│   Browser   │     │            Cookie                │
│             │────▶│  next-auth.session-token         │
│             │     │  (encrypted JWT with user data)  │
└─────────────┘     └──────────────────────────────────┘
```

**Advantages:** No database needed for sessions. Fast (just cookie decryption).

**Disadvantages:** Can't revoke individual sessions (must wait for expiry).
Session data can become stale if user data changes.

For database sessions, add an adapter (e.g., `@auth/drizzle-adapter`) and
change `strategy: "database"` in `auth.ts`.

### Credentials Provider

The Credentials provider is the most flexible but requires the most setup.
It's best for custom auth systems where you control the user database.

```typescript
// auth.ts — simplified
Credentials({
  async authorize(credentials) {
    const user = getUserByEmail(credentials.email)
    if (!user) return null

    const valid = await bcrypt.compare(credentials.password, user.password)
    if (!valid) return null

    return { id: user.id, email: user.email, role: user.role }
    // ↑ This becomes the JWT payload
  }
})
```

### Custom Session Fields

By default, `session.user` only has `{ name, email, image }`.

To add custom fields (like `id` and `role`):

1. **Add them in the `jwt` callback** (token → JWT cookie):
```typescript
async jwt({ token, user }) {
  if (user) {
    token.id = user.id     // copy to token on sign-in
    token.role = user.role
  }
  return token
}
```

2. **Copy them in the `session` callback** (token → session object):
```typescript
async session({ session, token }) {
  session.user.id = token.id
  session.user.role = token.role
  return session
}
```

### Server Actions + Forms

Next.js 15+ Server Actions with `useActionState`:

```typescript
// Server Action (runs on server)
"use server"
export async function loginAction(formData: FormData) {
  // runs on server — can access DB, env vars, etc.
  const email = formData.get("email")
  // ...
  return { error: "Invalid credentials" }  // or redirect()
}

// Client Component (runs in browser)
"use client"
import { useActionState } from "react"

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, {})

  return (
    <form action={formAction}>
      {state.error && <p>{state.error}</p>}
      <input name="email" />
      <button disabled={isPending}>
        {isPending ? "Loading..." : "Login"}
      </button>
    </form>
  )
}
```

---

## Database Schema

```sql
-- Users table
CREATE TABLE users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  email      TEXT    UNIQUE NOT NULL,
  password   TEXT    NOT NULL,     -- bcrypt hash
  role       TEXT    NOT NULL DEFAULT 'user',
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Orders table
CREATE TABLE orders (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id),
  total      REAL    NOT NULL,
  status     TEXT    NOT NULL DEFAULT 'pending',
  items      TEXT    NOT NULL,     -- JSON array of cart items
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
```

---

## Security Notes

1. **Password hashing**: All passwords are hashed with bcrypt (cost=10-12)
   before storing. The plain-text password never touches the database.

2. **JWT signing**: The session cookie is signed and encrypted with `AUTH_SECRET`.
   Change this secret before deploying.

3. **CSRF protection**: Server Actions have built-in CSRF protection.
   NextAuth API routes also include CSRF tokens.

4. **Timing-safe comparison**: `bcrypt.compare()` is timing-safe — it won't
   leak information about which character is wrong.

5. **No password in session**: The `authorize()` function returns the user
   object without the `password` field. It never enters the JWT.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `AUTH_SECRET` | Yes | Secret for signing JWT tokens (min 32 chars) |
| `DATABASE_URL` | No | Path to SQLite file (default: `./database.db`) |

---

## Extending This Demo

### Add Google OAuth

```typescript
// auth.ts
import Google from "next-auth/providers/google"

providers: [
  Google({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  }),
  // ... existing Credentials provider
]
```

### Add an Adapter (Database Sessions)

```bash
npm install @auth/drizzle-adapter drizzle-orm
```

```typescript
// auth.ts
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/lib/drizzle-db"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  session: { strategy: "database" },  // change from "jwt"
  // ...
})
```

### Add Magic Links

```typescript
// auth.ts
import Resend from "next-auth/providers/resend"

providers: [
  Resend({ apiKey: process.env.RESEND_KEY }),
]
```

---

## Learn More

- [NextAuth.js v5 Docs](https://authjs.dev/getting-started/installation?framework=next.js)
- [Next.js App Router Docs](https://nextjs.org/docs/app)
- [bcryptjs on npm](https://www.npmjs.com/package/bcryptjs)
- [better-sqlite3 Docs](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md)
