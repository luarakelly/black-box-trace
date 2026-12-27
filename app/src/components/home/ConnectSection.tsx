import { ArrowRight } from "lucide-react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../lib/site";

/**
 * Last section of the home page: About me (my portrait in its frame, and a way to the about page) on one half,
 * Let's Connect with the contact form on the other, stacked when they don't fit side by side. `form` is an
 * interactive island, passed from the .astro page as a named slot.
 */
export function ConnectSection({ form }: { form?: React.ReactNode }) {
  return (
    <Section id="contact" className="connect" aria-labelledby="lets-connect">
      <div className="connect-photo">
        <div className="section-head">
          <Text as="h2" id="about-me" className="section-heading">About me</Text>
          <a className="section-btn" href="/about">
            Know more about me <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <figure className="portrait-frame connect-frame">
          <img src="/about/portrait-wide.webp" alt={`A painted portrait of ${SITE.owner}, smiling`} width={1000} height={635} loading="lazy" />
        </figure>
      </div>
      <div className="connect-form">
        <div className="section-head">
          <Text as="h2" id="lets-connect" className="section-heading">Let's Connect</Text>
          <Text as="p" className="section-pill">Open to work</Text>
        </div>
        {form}
      </div>
    </Section>
  );
}
