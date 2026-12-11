"use client";

import { FormEvent, useRef, useState } from "react";
import { SITE } from "@/content/site";

const projectTypes = [
  "Site vitrine",
  "Portfolio",
  "Vente en ligne",
  "Réservation ou prise de rendez-vous",
  "Refonte d’un site existant",
  "Autre besoin"
] as const;

const labelFor = {
  name: "Nom et prénom",
  email: "E-mail",
  phone: "Téléphone",
  situation: "Votre situation",
  activity: "Votre activité ou projet",
  objective: "Ce que le site doit permettre",
  deadline: "Date souhaitée",
  budget: "Budget indicatif",
  identity: "Identité visuelle",
  inspirations: "Références et précisions"
} as const;

function value(formData: FormData, key: keyof typeof labelFor) {
  return String(formData.get(key) ?? "").trim() || "Non renseigné";
}

export function ProjectInquiryForm() {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const needsGroup = useRef<HTMLDivElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const needs = formData.getAll("needs").map(String);

    if (needs.length === 0) {
      setNotice("");
      setError("Choisissez au moins un besoin pour que nous puissions préparer le premier échange.");
      needsGroup.current?.querySelector("input")?.focus();
      return;
    }

    const details = Object.entries(labelFor).map(([key, label]) => `${label} : ${value(formData, key as keyof typeof labelFor)}`);
    const body = [
      "Bonjour,",
      "",
      "Voici les premières informations sur mon projet :",
      "",
      ...details.slice(0, 5),
      `Type de site ou besoin : ${needs.join(", ")}`,
      ...details.slice(5),
      "",
      "Je pourrai transmettre logo, charte, photos et liens de référence après ce premier échange.",
      ""
    ].join("\n");
    const subject = `Demande de projet — ${value(formData, "name")}`;

    setError("");
    setNotice("Votre messagerie s’ouvre avec votre demande préremplie. Vous pourrez la relire avant de l’envoyer.");
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="project-inquiry" onSubmit={handleSubmit}>
      <p className="project-inquiry__intro">Quelques réponses suffisent pour préparer un premier échange utile. Les éléments de marque et contenus détaillés seront demandés ensuite.</p>
      <p className="project-inquiry__required-note">Les champs marqués d’un astérisque (*) sont obligatoires.</p>

      <fieldset>
        <legend>Vous</legend>
        <div className="project-inquiry__grid">
          <label>
            {labelFor.name}<span aria-hidden="true"> *</span>
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            {labelFor.email}<span aria-hidden="true"> *</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            {labelFor.phone}
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
          <label>
            {labelFor.situation}
            <select name="situation" defaultValue="">
              <option value="">À préciser</option>
              <option>Indépendant·e ou entreprise</option>
              <option>Association ou collectif</option>
              <option>Projet personnel</option>
              <option>Projet en création</option>
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Votre projet</legend>
        <label>
          {labelFor.activity}<span aria-hidden="true"> *</span>
          <textarea name="activity" required rows={3} placeholder="Décrivez en quelques mots ce que vous proposez et à qui." />
        </label>
        <div className="project-inquiry__choices" role="group" aria-labelledby="needs-label" aria-describedby={error ? "needs-error" : undefined} ref={needsGroup}>
          <span id="needs-label">De quoi avez-vous besoin ?<span aria-hidden="true"> *</span><span className="sr-only"> (obligatoire, choisir au moins une option)</span></span>
          <div>
            {projectTypes.map((projectType) => (
              <label className="project-inquiry__choice" key={projectType}>
                <input name="needs" type="checkbox" value={projectType} />
                {projectType}
              </label>
            ))}
          </div>
        </div>
        <div className="project-inquiry__grid">
          <label>
            {labelFor.objective}<span aria-hidden="true"> *</span>
            <select name="objective" defaultValue="" required>
              <option value="" disabled>Choisir un objectif</option>
              <option>Présenter mon activité</option>
              <option>Recevoir des demandes de contact</option>
              <option>Vendre en ligne</option>
              <option>Prendre des réservations ou rendez-vous</option>
              <option>Clarifier ou moderniser mon image</option>
            </select>
          </label>
          <label>
            {labelFor.deadline}
            <select name="deadline" defaultValue="">
              <option value="">À définir</option>
              <option>Dans le mois</option>
              <option>Dans les 2 à 3 mois</option>
              <option>Dans les 6 mois</option>
              <option>Pas de date fixe</option>
            </select>
          </label>
          <label>
            {labelFor.budget}
            <select name="budget" defaultValue="">
              <option value="">Je préfère en parler</option>
              <option>Moins de 1 500 €</option>
              <option>1 500 à 3 000 €</option>
              <option>3 000 à 6 000 €</option>
              <option>Plus de 6 000 €</option>
            </select>
          </label>
          <label>
            {labelFor.identity}
            <select name="identity" defaultValue="">
              <option value="">À préciser</option>
              <option>J’ai un logo et une charte</option>
              <option>J’ai quelques éléments visuels</option>
              <option>Mon identité est à créer ou à revoir</option>
            </select>
          </label>
        </div>
        <label>
          {labelFor.inspirations}<span aria-hidden="true"> *</span>
          <textarea name="inspirations" required rows={4} placeholder="Ajoutez des sites, réseaux ou mots-clés qui vous ressemblent, et ce qui vous plaît." />
        </label>
      </fieldset>

      <label className="project-inquiry__consent">
        <input name="privacy" type="checkbox" required />
        J’accepte que ces informations soient utilisées uniquement pour répondre à ma demande. <a href="/confidentialite">Voir la politique de confidentialité</a>.
      </label>

      {error ? <p className="project-inquiry__message project-inquiry__message--error" id="needs-error" role="alert">{error}</p> : null}
      {notice ? <p className="project-inquiry__message" role="status">{notice}</p> : null}
      <button className="button" type="submit">Préparer ma demande</button>
      <p className="project-inquiry__hint">N’envoyez jamais de mot de passe. Les accès seront demandés plus tard, par invitation sécurisée si nécessaire.</p>
    </form>
  );
}
