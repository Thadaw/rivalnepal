import { useLocation } from "react-router-dom";
import { usePageTitle } from "@/shared/hooks/usePageTitle";
import { BRAND } from "@/shared/lib/brand";

const brand = `${BRAND.name}${BRAND.mark}`;

const TITLES: Record<string, string> = {
  "/": `${brand} — Luxury Men's Streetwear`,
  "/shop": `Shop — ${brand}`,
  "/categories": `Categories — ${brand}`,
  "/cart": `Cart — ${brand}`,
  "/wishlist": `Wishlist — ${brand}`,
  "/checkout": `Checkout — ${brand}`,
  "/login": `Sign in — ${brand}`,
  "/signup": `Create account — ${brand}`,
  "/account": `Account — ${brand}`,
  "/track": `Track order — ${brand}`,
  "/story": `Our story — ${brand}`,
  "/lookbook": `Lookbook — ${brand}`,
};

/** Routes that set their own document.title once their data loads. */
const SELF_MANAGED = ["/product/", "/policies/", "/order/"];

export function PageTitle() {
  const { pathname } = useLocation();
  const selfManaged = SELF_MANAGED.some((prefix) => pathname.startsWith(prefix));
  usePageTitle(selfManaged ? undefined : (TITLES[pathname] ?? `${brand} — Luxury Men's Streetwear`));
  return null;
}
