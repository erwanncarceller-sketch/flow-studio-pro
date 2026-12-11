import Link from "next/link";
import "./footer-columns.css";

export type FooterColumn = { title: string; links: readonly { href: string; label: string }[] };

type FooterColumnsProps = {
  brand: string;
  tagline?: string;
  columns: readonly FooterColumn[];
  legal?: string;
};

export function FooterColumns({ brand, tagline, columns, legal }: FooterColumnsProps) {
  return (
    <footer className="pat-footer">
      <div className="pat-footer__brand">
        <p className="pat-footer__name">{brand}</p>
        {tagline ? <p>{tagline}</p> : null}
      </div>
      {columns.map((column) => (
        <nav key={column.title} aria-label={column.title}>
          <h2 className="pat-footer__title">{column.title}</h2>
          <ul>
            {column.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
      {legal ? <p className="pat-footer__legal">{legal}</p> : null}
    </footer>
  );
}