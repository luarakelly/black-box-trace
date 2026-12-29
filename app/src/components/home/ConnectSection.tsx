import { Image, Section, Stack } from "@luarakelly/intrinsic-ui";

import { SectionTitle } from "./WorkAndWriting";
import { link, tr } from "../../lib/i18n";

/**
 * Last section of the portfolio, the first page, in two halves, stacked when they don't fit side by side: "About me",
 * my painted portrait in its frame and the way to the About page; and "Let's Connect", the contact form.  Links to #contact arrive at the form. `form` is an interactive island, passed from the .astro page as a
 * named slot.
 */
export function ConnectSection({ form }: { form?: React.ReactNode }) {
  return (
    <div className="connect">
      <Stack direction="row" wrap="wrap" gap="7" align="stretch">
        <Section className="connect-photo" aria-labelledby="about-me">
          <SectionTitle id="about-me" title={tr("About me")} href={link("/about")} label={tr("Know more about me")} />
          <a className="connect-pic" href={link("/about")} tabIndex={-1}>
            <Image src="/about/luara-wide.webp" alt={tr("Painted portrait of Luara Silva, smiling")} width={1486} height={948} loading="lazy" className="connect-me framed" />
          </a>
        </Section>
        <Section id="contact" className="connect-side" aria-labelledby="lets-connect">
          <SectionTitle id="lets-connect" title={tr("Let's Connect")} label={tr("Open to work")} />
          <div className="connect-form">{form}</div>
        </Section>
      </Stack>
    </div>
  );
}
