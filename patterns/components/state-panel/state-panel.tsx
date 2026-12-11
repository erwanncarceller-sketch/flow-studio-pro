import type { ReactNode } from "react";
import { ButtonLink } from "./buttons-core";
import "./state-panel.css";

type StatePanelProps = {
  kind: "empty" | "error";
  title: string;
  message: string;
  action?: { href: string; label: string };
  children?: ReactNode;
};

/** État vide (role="status") ou erreur (role="alert"). Présentation seule : le contenu vient de la page. */
export function StatePanel({ kind, title, message, action, children }: StatePanelProps) {
  return (
    <section className={`pat-state pat-state--${kind}`} role={kind === "error" ? "alert" : "status"}>
      <h2>{title}</h2>
      <p>{message}</p>
      {action ? <ButtonLink href={action.href}>{action.label}</ButtonLink> : null}
      {children}
    </section>
  );
}