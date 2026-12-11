import { ButtonLink } from "./buttons-core";
import "./pricing-tiers.css";

export type PricingTier = {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: readonly string[];
  action: { href: string; label: string };
  highlighted?: boolean;
};

export function PricingTiers({ tiers }: { tiers: readonly PricingTier[] }) {
  return (
    <ul className="pat-pricing">
      {tiers.map((tier) => (
        <li className={tier.highlighted ? "pat-tier pat-tier--highlight" : "pat-tier"} key={tier.name}>
          <h3>{tier.name}</h3>
          <p className="pat-tier__price">
            {tier.price}
            {tier.period ? <span> {tier.period}</span> : null}
          </p>
          <p>{tier.description}</p>
          <ul className="pat-tier__features">
            {tier.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <ButtonLink href={tier.action.href} variant={tier.highlighted ? "primary" : "secondary"}>
            {tier.action.label}
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}