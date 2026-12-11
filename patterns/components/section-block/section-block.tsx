import type { ReactNode } from "react";
import "./section-block.css";

type SectionBlockProps = {
  id: string;
  title: string;
  eyebrow?: string;
  intro?: string;
  tone?: "default" | "surface";
  children: ReactNode;
};

export function SectionBlock({ id, title, eyebrow, intro, tone = "default", children }: SectionBlockProps) {
  return (
    <section className={`pat-section pat-section--${tone}`} id={id} aria-labelledby={`${id}-title`}>
      <header className="pat-section__header">
        {eyebrow ? <p className="pat-section__eyebrow">{eyebrow}</p> : null}
        <h2 id={`${id}-title`}>{title}</h2>
        {intro ? <p className="pat-section__intro">{intro}</p> : null}
      </header>
      {children}
    </section>
  );
}