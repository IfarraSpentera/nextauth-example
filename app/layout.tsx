/**
 * app/layout.tsx — Root Layout
 * =============================================================================
 *
 * This is the TOP-LEVEL layout that wraps every page in the application.
 * It runs on EVERY request (both server and client navigations).
 *
 * KEY PROVIDERS SET UP HERE:
 * ---------------------------
 *
 * 1. AuthProvider (next-auth/react SessionProvider)
 *    Needed for useSession() hook to work in Client Components.
 *    Wraps the entire app so any component can read auth state.
 *
 * 2. CartProvider
 *    Provides cart state (items, addItem, etc.) to all components.
 *    Cart is stored in localStorage and React context.
 *
 * SERVER COMPONENT NOTE:
 * ----------------------
 * This layout is a Server Component. It cannot use hooks or browser APIs.
 * Providers that use context (AuthProvider, CartProvider) are Client Components,
 * so they create a "client boundary" — their children can be server OR client.
 *
 * =============================================================================
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import { CartProvider } from "@/components/CartContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NextShop — NextAuth.js Demo",
  description: "A fake e-commerce app demonstrating NextAuth.js v5 with SQLite",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50">
        {/*
          AuthProvider wraps the app with NextAuth's SessionProvider.
          MUST be a client component (handles React context).
          MUST wrap the entire app so useSession() works anywhere.
        */}
        <AuthProvider>
          {/*
            CartProvider manages the shopping cart state.
            Also a client component using React context + localStorage.
          */}
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
