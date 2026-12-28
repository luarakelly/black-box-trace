import { Section, Text } from "@luarakelly/intrinsic-ui";

import { SHOWCASE } from "../../lib/services";
import { CaseCard } from "../services/CaseCard";

/** The freelance showcase: my client work on cards hung on the wall, then a strip to the services. */
export function Showcase() {
  return (
    <Section id="showcase" className="showcase" aria-labelledby="showcase-title">
      <Text as="h2" id="showcase-title" className="section-heading">Freelance showcase</Text>
      <ul className="showcase-cards">
        {SHOWCASE.map((c) => <CaseCard key={c.id} item={c} ctaHref="/services#prices" />)}
      </ul>
      <aside className="cta-strip" aria-label="Services" data-reveal>
        <h2>Want something else? Select the ideal service for you</h2>
        <a className="btn-accent" href="/services">Book a service</a>
      </aside>
    </Section>
  );
}
