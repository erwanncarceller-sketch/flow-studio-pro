import Link from "next/link";
import "./navigation-editorial.css";

export type NavigationEditorialLink = { href: string; label: string };

type NavigationEditorialProps = {
  brand: string;
  links: readonly NavigationEditorialLink[];
  /** Chemin courant ; le lien correspondant reçoit aria-current="page". */
  currentPath?: string;
  label?: string;
};

export function NavigationEditorial({ brand, links, currentPath, label = "Navigation principale" }: NavigationEditorialProps) {
  return (
    <header className="pat-nav">
      <Link className="pat-nav__brand" href="/">
        {brand}
      </Link>
      <nav aria-label={label}>
        <ul className="pat-nav__list">
          {links.map((link) => (
            <li key={link.href}>
              <Link className="pat-nav__link" href={link.href} aria-current={link.href === currentPath ? "page" : undefined}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}