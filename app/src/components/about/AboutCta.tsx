import { ArrowRight } from "lucide-react";

import { Button, Stack, Text } from "@luarakelly/intrinsic-ui";

/** Closing card of the About page: start a conversation (the home page's contact form) or see the projects. */
export function AboutCta() {
  return (
    <section className="about-cta" aria-labelledby="about-cta">
      <Stack gap="3" align="center" className="about-cta-card">
        <Text as="h2" id="about-cta" className="about-cta-title">Have a project in mind or want to collaborate?</Text>
        <Text className="text-sm text-muted">Usually replies within 24h.</Text>
        <Stack direction="row" gap="3" wrap="wrap" justify="center" className="pt-2">
          <Button as="a" href="/#contact" className="btn-accent gap-2 px-5 rounded-md">
            Start a Conversation <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <Button as="a" href="/projects" className="btn-ghost px-5 rounded-md">
            Explore Projects
          </Button>
        </Stack>
      </Stack>
    </section>
  );
}
