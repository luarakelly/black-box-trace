import { ArrowRight } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

/**
 * Last row of the home page: who I am (the About scene, a short text and a link) and a contact form.
 * `scene` and `form` are interactive islands, passed from the .astro page as named slots. The section
 * titles are for screen readers only: the scene and the form speak for themselves.
 */
export function AboutStrip({ scene, form }: { scene?: React.ReactNode; form?: React.ReactNode }) {
  return (
    <Collection id="contact" minColumnWidth="min(100%, 22rem)" gap="0" className="about-strip mt-7" aria-label="About me and contact">
      <Stack gap="3" className="about-block py-6 h-full">
        <h2 className="sr-only">About me</h2>
        {scene}
        <Text className="text-body text-sm text-muted leading-relaxed">
          Before software I was a laboratory technician and a biology teacher. Experiments are still how I
          learn: I try an idea, write down what happened and keep what holds up.
        </Text>
        <a href="/about" className="arrow-link">
          Learn more <ArrowRight size={16} aria-hidden="true" />
        </a>
      </Stack>

      <Stack gap="3" className="about-block py-6 h-full">
        <h2 className="sr-only">Contact</h2>
        <Text className="text-body text-sm text-muted leading-relaxed">
          Open to work, collaborations and conversations about AI, software and industry.
        </Text>
        {form}
      </Stack>
    </Collection>
  );
}
