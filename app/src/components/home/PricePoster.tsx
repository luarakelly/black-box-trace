import { Layers } from "lucide-react";

import { EXTRAS, PACKAGES, eur } from "../../lib/services";

const [BASIC, FULL] = PACKAGES;
const FROM = Math.min(...EXTRAS.filter((e) => !e.included).map((e) => e.price));

const ROWS = [
  { name: BASIC.name, price: eur(BASIC.price), fee: `care ${eur(BASIC.fee)} / month`, notes: ["Tailored design", "1 to 5 pages", "External form or booking", "Online at your address"] },
  { name: "Full-stack web app", price: eur(FULL.price), fee: `care ${eur(FULL.fee)} / month`, notes: ["All of Basic website", "Server and database", "Up to 10 pages", "1 extra included"] },
  { name: "Additional services", price: eur(FROM), from: true, notes: ["Booking and ordering", "Cart and payments", "Chatbot, 3D animation", "Internal apps"] },
];

/**
 * The price poster, as it hangs over the desk, on the hero's laptop screen. Drawn here rather than a picture so
 * it always says the services page's prices (lib/services.ts). Sized in units of the screen (.hero-screen).
 */
export function PricePoster() {
  return (
    <div className="poster" aria-hidden="true">
      <p className="poster-head">
        <span>Have an</span> <span>idea?</span> <em>Let’s</em> <em>build it.</em>
      </p>
      <ul>
        {ROWS.map((r, i) => (
          <li key={r.name}>
            <Layers className="poster-icon" data-n={i} aria-hidden="true" />
            <span className="poster-name">{r.name}</span>
            <span className="poster-price">
              {r.from && <small>from </small>}
              {r.price}
            </span>
            <span className="poster-notes">{r.notes.map((n) => <span key={n}>{n}</span>)}</span>
            {r.fee && <span className="poster-fee">{r.fee}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
