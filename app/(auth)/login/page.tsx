/**
 * app/(auth)/login/page.tsx — Login Page
 * =============================================================================
 *
 * This page is a SERVER COMPONENT (no "use client" directive).
 * The form submission is handled by a Server Action (loginAction).
 *
 * WHY SERVER COMPONENT FOR A FORM?
 * ---------------------------------
 * Next.js Server Actions allow forms to work without any client-side JS:
 *  - The form's `action` prop points to a Server Action function
 *  - On submit, the browser POSTs the form data to Next.js
 *  - The Server Action runs on the server and handles the logic
 *
 * For the interactive error display, we wrap the form in a Client Component.
 *
 * SEARCHPARAMS:
 * -------------
 * The `searchParams` prop contains URL query parameters.
 * We read `callbackUrl` (set by middleware when redirecting from a protected
 * page) and `error` (set by NextAuth if there's an auth error).
 *
 * =============================================================================
 */

import LoginForm from "./LoginForm";

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
    registered?: string;
  }>;
};

/**
 * LoginPage (Server Component)
 * ----------------------------
 * Reads URL params and passes them to the client LoginForm.
 * Using `async` allows us to await the searchParams Promise (Next.js 15+).
 */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl ?? "/shop";
  const registered = params.registered === "true";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
      <p className="text-gray-500 text-sm mb-6">Sign in to your account</p>

      {/* Show success message after registration */}
      {registered && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          ✅ Account created! Please sign in.
        </div>
      )}

      {/*
        LoginForm is a Client Component so it can manage form state
        (error messages, loading state) interactively.
        We pass callbackUrl down as a prop.
      */}
      <LoginForm callbackUrl={callbackUrl} />

      {/* Demo credentials hint */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Demo Credentials
        </p>
        <div className="space-y-1 text-sm text-gray-600">
          <p>
            <strong>Admin:</strong> admin@demo.com / admin123
          </p>
          <p>
            <strong>User:</strong> user@demo.com / user123
          </p>
        </div>
      </div>

      {/* Register link */}
      <p className="mt-6 text-center text-sm text-gray-500">
        Don&apos;t have an account?{" "}
        <a
          href="/register"
          className="font-medium text-indigo-600 hover:text-indigo-500"
        >
          Create one
        </a>
      </p>
    </div>
  );
}
