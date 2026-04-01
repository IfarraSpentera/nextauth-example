/**
 * app/page.tsx — Root Page (Redirect)
 * =============================================================================
 *
 * The root URL "/" redirects to "/shop".
 *
 * We use Next.js's `redirect()` function from a Server Component.
 * This results in an HTTP 307 redirect — the browser goes straight to /shop.
 *
 * WHY NOT JUST MAKE THE HOMEPAGE THE SHOP?
 * -----------------------------------------
 * Having "/" redirect to "/shop" is a common pattern because:
 *  - It makes the URL structure cleaner (/shop vs / for the shop)
 *  - Allows for a future landing page at "/"
 *  - The (shop) route group layout applies to /shop but not to /
 *
 * =============================================================================
 */

import { redirect } from "next/navigation";

export default function RootPage() {
  redirect("/shop");
}
