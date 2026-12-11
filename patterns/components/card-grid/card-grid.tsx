import Link from "next/link";
import "./card-grid.css";

export type CardGridItem = { title: string; text: string; href?: string; linkLabel?: string };

export function CardGrid({ items }: { items: readonly CardGridItem[] }) {
  return (
    <ul className="pat-cards">
      {items.map((item) => (
        <li className="pat-card" key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          {item.href ? (
            <Link className="pat-card__link" href={item.href}>
              {item.linkLabel ?? "En savoir plus"}
              <span className="visually-hidden"> : {item.title}</span>
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}