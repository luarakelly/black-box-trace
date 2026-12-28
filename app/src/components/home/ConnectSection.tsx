import { ArrowRight } from "lucide-react";

import { Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../lib/site";

/**
 * Last section of the home page: About me (my portrait in its frame, and a way to the about page) on one half,
 * Let's Connect with the contact form on the other, stacked when they don't fit side by side. `form` is an
 * interactive island, passed from the .astro page as a named slot.
 */
export function ConnectSection({ form }: { form?: React.ReactNode }) {
  return (
    <Section id="contact" className="connect" aria-labelledby="lets-connect">
      <Stack direction="row" wrap="wrap" gap="7" align="stretch">
        <div className="connect-photo">
          <Stack gap="2" className="connect-title">
            <Text as="h2" id="about-me" className="section-heading">About me</Text>
            <a className="tape text-sm section-link" href="/about">
              Know more about me <ArrowRight size={14} aria-hidden="true" />
            </a>
          </Stack>
          <figure className="portrait-frame connect-frame">
            <img src="/about/portrait.webp" alt={`A painted portrait of ${SITE.owner}, smiling`} width={760} height={882} loading="lazy" />
          </figure>
        </div>
        <div className="connect-form">
          <Stack gap="2" className="connect-title">
            <Text as="h2" id="lets-connect" className="section-heading">Let's Connect</Text>
            <Text as="p" className="tape text-sm">Open to work</Text>
          </Stack>
          {form}
        </div>
      </Stack>
    </Section>
  );
}
