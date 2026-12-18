import { ArrowRight } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

/**
 * Last row of the home page: who I am (the About scene, a short text and a link) and a contact form.
 * `scene` and `form` are interactive islands, passed from the .astro page as named slots.
 */
export function AboutStrip({ scene, form }: { scene?: React.ReactNode; form?: React.ReactNode }) {
  return (
    <Collection id="contact" minColumnWidth="min(100%, 22rem)" gap="0" className="about-strip mt-7" aria-label="About me and contact">
      <Stack gap="3" className="about-block py-6 h-full">
        <Text as="h2" className="home-h2">About Me</Text>
        {scene}
        <Text className="text-body text-sm text-muted leading-relaxed">
          Before software I was a laboratory technician and a biology teacher. Experiments are still how I
          learn, and that is how Black Box Trace was born. These days I divide my time between coding, climbing
          and sewing.
        </Text>
        <a href="/about" className="arrow-link">
          Learn more <ArrowRight size={16} aria-hidden="true" />
        </a>
      </Stack>

      <Stack gap="3" className="about-block py-6 h-full">
        <Text as="h2" className="home-h2">Let's Connect</Text>
        {form}
      </Stack>
    </Collection>
  );
}
