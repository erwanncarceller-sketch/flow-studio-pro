import Link from "next/link";
import { CartLink } from "@/app/components/cart/cart-link";
import { SiteSearch } from "@/app/components/shop/site-search";
import { PAGES } from "@/content/pages";
import { SITE } from "@/content/site";
import "@/app/components/shop/shop.css";

// Remplace l'en-tête commun des presets : même navigation (PAGES), avec la recherche et le panier.
const links = PAGES.filter((page) => page.nav).map((page) => ({ href: page.route, label: page.label }));

export function SiteHeader({ current }: { current: string }) {
  return (
    <header className="shop-header">
      <div className="shop-header__inner shell">
        <Link className="shop-header__brand" href="/">{SITE.name}</Link>
        <nav className="shop-header__nav" aria-label="Navigation principale">
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={current === link.href ? "page" : undefined}
                  data-active={current === link.href || current.startsWith(`${link.href}/`) || undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SiteSearch />
        <CartLink current={current} />
      </div>
    </header>
  );
}
