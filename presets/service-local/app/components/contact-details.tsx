import { BUSINESS, SITE } from "@/content/site";
import "./contact-details.css";

// Coordonnées : liens tel: et mailto: actionnables au clavier ; le lien tel: n'apparaît qu'une fois le numéro renseigné.
export function ContactDetails() {
  const { phone, address } = BUSINESS;
  return (
    <dl className="contact-details">
      <dt>Téléphone</dt>
      <dd>{phone.tel ? <a href={`tel:${phone.tel}`}>{phone.display}</a> : phone.display}</dd>
      <dt>E-mail</dt>
      <dd>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </dd>
      <dt>Adresse</dt>
      <dd>
        <address>
          {address.street}
          <br />
          {address.postalCode} {address.city}
        </address>
      </dd>
    </dl>
  );
}