import { ContactDetails } from "@/app/components/contact-details";
import { OpeningHours } from "@/app/components/opening-hours";
import { SectionBlock } from "@/app/components/patterns/section-block";
import { SiteHeader } from "@/app/components/site-header";
import { pageMetadata } from "@/content/pages";
import { BUSINESS } from "@/content/site";

export const metadata = pageMetadata("/horaires");

export default function HoursPage() {
  return (
    <>
      <SiteHeader current="/horaires" />
      <main id="contenu" tabIndex={-1} className="shell">
        <div className="section-heading section">
          <p className="eyebrow">Horaires et accès</p>
          <h1>Horaires et accès</h1>
          <p className="lead">Vérifiez les horaires avant de vous déplacer : les fermetures exceptionnelles sont indiquées ci-dessous.</p>
        </div>
        <SectionBlock id="horaires" title="Horaires d’ouverture">
          <OpeningHours caption="Horaires de la semaine" />
          <p>{BUSINESS.hoursNote}</p>
        </SectionBlock>
        <SectionBlock id="acces" title="Adresse et accès">
          <ContactDetails />
          <p>{BUSINESS.access}</p>
        </SectionBlock>
      </main>
    </>
  );
}