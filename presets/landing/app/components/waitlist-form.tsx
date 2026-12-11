"use client";

import { FormEvent, useState } from "react";
import { SITE } from "@/content/site";
import "./waitlist-form.css";

type FieldError = { field: "email" | "consent"; message: string } | null;

// Inscription sans service tiers : la messagerie du visiteur s'ouvre avec la demande préremplie, comme le formulaire du gabarit.
// Brancher un service d'e-mailing demande une décision (prestataire, RGPD, double opt-in) et une validation côté serveur.
export function WaitlistForm() {
  const [error, setError] = useState<FieldError>(null);
  const [notice, setNotice] = useState("");

  function fail(form: HTMLFormElement, field: "email" | "consent", message: string) {
    setNotice("");
    setError({ field, message });
    form.querySelector<HTMLInputElement>(`input[name=${field}]`)?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = form.querySelector<HTMLInputElement>("input[name=email]");
    const consent = form.querySelector<HTMLInputElement>("input[name=consent]");
    if (!email?.value.trim() || !email.validity.valid) return fail(form, "email", "Indiquez une adresse e-mail valide, par exemple prenom@domaine.fr.");
    if (!consent?.checked) return fail(form, "consent", "Cochez la case d’accord pour être prévenu du lancement.");
    const name = String(new FormData(form).get("name") ?? "").trim() || "Non renseigné";
    const body = ["Bonjour,", "", "Je souhaite être prévenu du lancement.", "", `Nom : ${name}`, `E-mail : ${email.value.trim()}`, ""].join("\n");
    setError(null);
    setNotice("Votre messagerie s’ouvre avec votre inscription préremplie. Envoyez le message pour confirmer.");
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Inscription à la liste d’attente")}&body=${encodeURIComponent(body)}`;
  }

  const invalid = (field: "email" | "consent") => (error?.field === field ? { "aria-invalid": true, "aria-describedby": "waitlist-error" } : {});

  return (
    <form className="waitlist" onSubmit={handleSubmit} noValidate>
      <p className="waitlist__note">Les champs marqués d’un astérisque (*) sont obligatoires.</p>
      <label>
        Nom ou prénom
        <input name="name" autoComplete="name" />
      </label>
      <label>
        E-mail<span aria-hidden="true"> *</span>
        <input name="email" type="email" autoComplete="email" required {...invalid("email")} />
      </label>
      <label className="waitlist__consent">
        <input name="consent" type="checkbox" required {...invalid("consent")} />
        <span>
          J’accepte d’être contacté à cette adresse au sujet du lancement.<span aria-hidden="true"> *</span>
        </span>
      </label>
      <p className="waitlist__note">
        Votre adresse sert uniquement à vous prévenir du lancement. Voir la <a href="/confidentialite">politique de confidentialité</a>.
      </p>
      <button className="button" type="submit">
        Rejoindre la liste d’attente
      </button>
      <p id="waitlist-error" className="waitlist__error" role="alert">
        {error?.message}
      </p>
      <p className="waitlist__notice" role="status">
        {notice}
      </p>
    </form>
  );
}
