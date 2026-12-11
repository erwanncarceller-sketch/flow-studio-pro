import { BUSINESS } from "@/content/site";
import "./opening-hours.css";

const formatTime = (time: string) => time.replace(":", " h ");

// Tableau des horaires : un en-tête de ligne par jour, lisible au lecteur d'écran.
export function OpeningHours({ caption = "Horaires d’ouverture" }: { caption?: string }) {
  return (
    <table className="opening-hours">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Jour</th>
          <th scope="col">Horaires</th>
        </tr>
      </thead>
      <tbody>
        {BUSINESS.hours.map(({ day, slots }) => (
          <tr key={day}>
            <th scope="row">{day}</th>
            <td>
              {slots.length === 0
                ? "Fermé"
                : slots.map(([opens, closes], index) => (
                    <span className="opening-hours__slot" key={opens}>
                      {index > 0 ? ", " : null}
                      <time dateTime={opens}>{formatTime(opens)}</time> à <time dateTime={closes}>{formatTime(closes)}</time>
                    </span>
                  ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}