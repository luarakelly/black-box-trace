import { Image, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../lib/site";

/**
 * Last section of the home page (and of /portfolio): the title in the room over my photo on a shelf on one half,
 * the contact form on the other, stacked when they don't fit side by side, so all of it fits in one screen. `form` is an interactive island,
 * passed from the .astro page as a named slot.
 */
export function ConnectSection({ form }: { form?: React.ReactNode }) {
  return (
    <Section id="contact" className="connect" aria-labelledby="lets-connect">
      <Stack direction="row" wrap="wrap" gap="7" align="stretch">
        <div className="connect-photo">
          <Stack gap="2" className="connect-title">
            <Text as="h2" id="lets-connect" className="section-heading">Let's Connect</Text>
            <Text as="p" className="tape text-sm">Open to work</Text>
          </Stack>
          <span className="connect-pic">
            <Image src="/about/luara.webp" alt={`${SITE.owner}, smiling`} width={509} height={601} loading="lazy" className="connect-me" />
            <span className="shelf" aria-hidden="true" />
          </span>
        </div>
        <div className="connect-form">{form}</div>
      </Stack>
    </Section>
  );
}
