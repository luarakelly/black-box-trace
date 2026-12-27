import { CalendarCheck, CalendarDays } from "lucide-react";

import { Card, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SHOWCASE } from "../../lib/services";
import { CaseCard } from "../services/CaseCard";

/** The freelance showcase: my client work on cards hung on the wall, then a banner to the services, like the one
 * to install the app (global.css .banner). */
export function Showcase() {
  return (
    <Section id="showcase" className="showcase" aria-labelledby="showcase-title">
      <Text as="h2" id="showcase-title" className="section-heading">Freelance showcase</Text>
      <ul className="showcase-cards">
        {SHOWCASE.map((c) => <CaseCard key={c.id} item={c} ctaHref="/services#prices" />)}
      </ul>
      <div data-reveal>
        <Card as="aside" direction="row" wrap="wrap" align="center" gap="5" className="banner" aria-labelledby="services-banner">
          <span className="banner-icon" aria-hidden="true">
            <CalendarCheck size={34} strokeWidth={1.6} />
          </span>
          <Stack gap="2" className="banner-copy">
            <Text as="h2" id="services-banner" className="banner-title">Want something else?</Text>
            <Text className="text-body text-sm text-muted leading-relaxed">Select the ideal service for you</Text>
          </Stack>
          <Stack gap="2" className="banner-action">
            <a className="btn-accent banner-btn" href="/services">
              <CalendarDays size={16} aria-hidden="true" /> Book a service
            </a>
          </Stack>
        </Card>
      </div>
    </Section>
  );
}
