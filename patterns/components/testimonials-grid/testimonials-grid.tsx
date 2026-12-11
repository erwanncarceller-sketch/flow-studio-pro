import "./testimonials-grid.css";

export type Testimonial = { quote: string; author: string; role?: string };

export function TestimonialsGrid({ items }: { items: readonly Testimonial[] }) {
  return (
    <ul className="pat-testimonials">
      {items.map((item) => (
        <li key={item.author}>
          <figure className="pat-testimonial">
            <blockquote>
              <p>{item.quote}</p>
            </blockquote>
            <figcaption>
              <strong>{item.author}</strong>
              {item.role ? <span>{item.role}</span> : null}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}