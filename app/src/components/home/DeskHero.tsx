import { Section, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../lib/site";

/**
 * The hero: my desk in 3D. It is a page of its own (src/pages/desk.astro), shown here in a frame, so its
 * keyboard, Esc key and full-window layers stay apart from the site's. It stops drawing once it is scrolled
 * out of view. The strap under it stays in sight, so it is clear the page goes on.
 */
export function DeskHero() {
  return (
    <Section className="desk-hero" aria-label="My desk">
      <Text as="h1" className="sr-only">
        {SITE.name}: by {SITE.owner}
      </Text>
      <iframe
        src="/desk"
        title={`${SITE.owner}'s desk in 3D: explore it freely or take the quick tour`}
        allow="microphone; autoplay; fullscreen; encrypted-media; picture-in-picture"
      />
    </Section>
  );
}
