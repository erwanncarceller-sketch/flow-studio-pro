import "./faq-accordion.css";

export type FaqItem = { question: string; answer: string };

/** Accordéon natif details/summary : clavier et lecteurs d'écran sans JavaScript. */
export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="pat-faq">
      {items.map((item) => (
        <details className="pat-faq__item" key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}