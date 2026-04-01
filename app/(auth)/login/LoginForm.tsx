/**
 * app/(auth)/login/LoginForm.tsx — Login Form (Client Component)
 * =============================================================================
 *
 * WHY IS THIS A CLIENT COMPONENT?
 * --------------------------------
 * We need client-side interactivity for:
 *  1. Showing loading state while the Server Action is pending
 *  2. Displaying error messages returned from the Server Action
 *  3. useFormStatus / useActionState hooks (React 19 / Next.js 15 hooks)
 *
 * PATTERN: Server Component page → Client Component form
 * -------------------------------------------------------
 * This is the recommended Next.js pattern for forms:
 *  - The parent page is a Server Component (can access searchParams, etc.)
 *  - The form itself is a Client Component (handles interactive state)
 *  - The form submission logic stays in a Server Action (runs on server)
 *
 * HOOKS USED:
 * -----------
 * useActionState(action, initialState):
 *   - React 19 hook that wraps a Server Action
 *   - Returns [state, formAction, isPending]
 *   - `state` is the return value of the last Server Action call
 *   - `formAction` is the wrapped action to pass to <form action={...}>
 *   - `isPending` is true while the action is running
 *
 * =============================================================================
 */

"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";

type LoginFormProps = {
  callbackUrl: string;
};

/**
 * The initial state of the form — no errors yet.
 * This matches the shape that loginAction() returns.
 */
const initialState: { error?: string } = {};

export default function LoginForm({ callbackUrl }: LoginFormProps) {
  /**
   * useActionState wraps our Server Action.
   *
   * React 19 signature: action(prevState, formData) → newState
   *
   * Parameters:
   *   1. The Server Action to call (loginAction)
   *   2. The initial state (no error)
   *
   * Returns:
   *   [state, formAction, isPending]
   *
   *   - state: the last return value from loginAction
   *   - formAction: pass this as the form's `action` prop
   *   - isPending: true while the action is executing
   *
   * When the form is submitted:
   *   1. formAction is called with the FormData
   *   2. isPending becomes true
   *   3. loginAction runs on the server (receives prevState + formData)
   *   4. state is updated with the return value
   *   5. isPending becomes false
   */
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {/*
        Hidden field: pass callbackUrl to the Server Action.
        The Server Action reads it from formData to redirect after login.
      */}
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {/* Error message from the server */}
      {state?.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {state.error}
        </div>
      )}

      {/* Email field */}
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
        />
      </div>

      {/* Password field */}
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
        />
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-2.5 px-4 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
      >
        {isPending ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Signing in...
          </span>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
