import Image from "next/image";
import type { ReactNode } from "react";
import { ButtonLink } from "./buttons-core";
import "./hero-split.css";

type HeroSplitProps = {
  eyebrow?: string;
  title: string;
  lead: string;
  primaryAction: { href: string; label: string };
  secondaryAction?: { href: string; label: string };
  image?: { src: string; alt: string; width: number; height: number };
  children?: ReactNode;
};

export function HeroSplit({ eyebrow, title, lead, primaryAction, secondaryAction, image, children }: HeroSplitProps) {
  return (
    <section className="pat-hero" aria-labelledby="pat-hero-title">
      <div className="pat-hero__text">
        {eyebrow ? <p className="pat-hero__eyebrow">{eyebrow}</p> : null}
        <h1 id="pat-hero-title">{title}</h1>
        <p className="pat-hero__lead">{lead}</p>
        <div className="pat-hero__actions">
          <ButtonLink href={primaryAction.href}>{primaryAction.label}</ButtonLink>
          {secondaryAction ? (
            <ButtonLink href={secondaryAction.href} variant="secondary">
              {secondaryAction.label}
            </ButtonLink>
          ) : null}
        </div>
        {children}
      </div>
      {image ? (
        <Image className="pat-hero__image" src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized priority />
      ) : null}
    </section>
  );
}