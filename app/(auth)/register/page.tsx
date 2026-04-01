/**
 * app/(auth)/register/page.tsx — Registration Page
 * =============================================================================
 *
 * Same Server Component + Client Component pattern as the login page.
 *
 * This page handles new user registration. After successful registration:
 *  - The user is automatically signed in (via Server Action)
 *  - Redirected to /shop
 *
 * =============================================================================
 */

import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Create account</h1>
      <p className="text-gray-500 text-sm mb-6">
        Join NextShop to start shopping
      </p>

      <RegisterForm />

      {/* Login link */}
      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <a
          href="/login"
          className="font-medium text-indigo-600 hover:text-indigo-500"
        >
          Sign in
        </a>
      </p>
    </div>
  );
}
