/**
 * app/actions/auth.ts — Authentication Server Actions
 * =============================================================================
 *
 * WHAT ARE SERVER ACTIONS?
 * ------------------------
 * Server Actions are async functions that run exclusively on the server.
 * They're called from client components (or forms) but execute server-side.
 *
 * Benefits:
 *  - No need to create a separate API route for form submissions
 *  - Access to server-only resources (database, env vars, secrets)
 *  - Progressive enhancement (works without JavaScript!)
 *  - Automatic CSRF protection (Next.js handles this)
 *
 * "use server" directive
 * ----------------------
 * This directive at the top of the file marks ALL exports as Server Actions.
 * You can also put it inside individual functions.
 *
 * =============================================================================
 */

"use server";

import { signIn, signOut } from "@/auth";
import { createUser, getUserByEmail } from "@/lib/db";
import { createOrder, getOrdersByUserId } from "@/lib/db";
import { auth } from "@/auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

// ---------------------------------------------------------------------------
// SIGN IN ACTION
// ---------------------------------------------------------------------------

/**
 * loginAction(formData)
 * ---------------------
 * Called when the user submits the login form.
 * Uses NextAuth's `signIn()` function with the "credentials" provider.
 *
 * FLOW:
 *  1. Extract email/password from form data
 *  2. Call signIn("credentials", ...) which triggers authorize() in auth.ts
 *  3. If valid → session cookie is set → redirect to callbackUrl or /shop
 *  4. If invalid → return error message to display in the form
 *
 * Returns: { error: string } | void
 */
export async function loginAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const callbackUrl = (formData.get("callbackUrl") as string) || "/shop";

  // Basic validation
  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    /**
     * signIn("credentials", { ...fields, redirect: false })
     * ------------------------------------------------------
     * Calling signIn() from a Server Action with `redirect: false` means
     * NextAuth won't automatically redirect — we handle the redirect ourselves.
     *
     * This gives us control to:
     *  - Redirect to the callbackUrl stored in the URL
     *  - Show an error message if login fails
     */
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    // Successful sign-in — redirect to intended destination
    redirect(callbackUrl);
  } catch (error) {
    /**
     * NextAuth throws specific error types:
     *  - AuthError with type "CredentialsSignin" → invalid email/password
     *  - Other errors → unexpected failures
     *
     * We catch them here to return user-friendly messages.
     */
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password." };
        default:
          return { error: "Something went wrong. Please try again." };
      }
    }
    // Re-throw non-auth errors (e.g., redirect is implemented as a throw)
    throw error;
  }
}

// ---------------------------------------------------------------------------
// REGISTER ACTION
// ---------------------------------------------------------------------------

/**
 * registerAction(formData)
 * -------------------------
 * Creates a new user account and automatically signs them in.
 *
 * FLOW:
 *  1. Validate input (name, email, password)
 *  2. Check email is not already taken
 *  3. Hash password with bcrypt
 *  4. Insert user into database
 *  5. Automatically sign in the new user
 *  6. Redirect to /shop
 *
 * Returns: { error: string } | void
 */
export async function registerAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  // --- Input validation ---
  if (!name || !email || !password) {
    return { error: "All fields are required." };
  }

  if (name.trim().length < 2) {
    return { error: "Name must be at least 2 characters." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  // --- Check for duplicate email ---
  const existingUser = getUserByEmail(email);
  if (existingUser) {
    return { error: "An account with this email already exists." };
  }

  // --- Hash the password ---
  /**
   * NEVER store plain-text passwords!
   * bcrypt.hash() creates a one-way hash with a random salt.
   * The salt is embedded in the hash, so bcrypt.compare() can verify it later.
   *
   * Cost factor 12: ~300ms on a modern CPU — slow enough to deter brute force,
   * fast enough for a good user experience.
   */
  const hashedPassword = await bcrypt.hash(password, 12);

  // --- Create the user ---
  try {
    createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });
  } catch {
    return { error: "Failed to create account. Please try again." };
  }

  // --- Auto sign-in after registration ---
  try {
    await signIn("credentials", {
      email: email.toLowerCase().trim(),
      password,
      redirect: false,
    });

    redirect("/shop");
  } catch (error) {
    // If auto-login fails, redirect to login page instead
    if (error instanceof AuthError) {
      redirect("/login?registered=true");
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// SIGN OUT ACTION
// ---------------------------------------------------------------------------

/**
 * logoutAction()
 * ---------------
 * Signs the user out and clears their session cookie.
 * Called from client components (e.g., the Navbar "Sign Out" button).
 *
 * `signOut({ redirectTo: "/login" })` clears the session and redirects.
 */
export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

// ---------------------------------------------------------------------------
// PLACE ORDER ACTION (requires authentication)
// ---------------------------------------------------------------------------

/**
 * placeOrderAction(items, total)
 * --------------------------------
 * Creates a new order for the currently logged-in user.
 * Demonstrates accessing the session inside a Server Action.
 *
 * Returns: { success: true, orderId: number } | { error: string }
 */
export async function placeOrderAction(
  items: object[],
  total: number
) {
  // Get the current session to identify who is placing the order
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "You must be logged in to place an order." };
  }

  try {
    const order = createOrder({
      userId: parseInt(session.user.id),
      total,
      items,
    });

    return { success: true, orderId: order.id };
  } catch {
    return { error: "Failed to place order. Please try again." };
  }
}

// ---------------------------------------------------------------------------
// GET USER ORDERS ACTION (requires authentication)
// ---------------------------------------------------------------------------

/**
 * getUserOrdersAction()
 * ----------------------
 * Fetches orders for the current user.
 * Returns parsed orders with items as objects (not JSON strings).
 */
export async function getUserOrdersAction() {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Not authenticated." };
  }

  const orders = getOrdersByUserId(parseInt(session.user.id));

  // Parse the JSON items string back into objects
  return {
    orders: orders.map((order) => ({
      ...order,
      items: JSON.parse(order.items),
    })),
  };
}
