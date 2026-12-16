import { ArrowDown, ArrowRight } from "lucide-react";

import { Button, Hero, Stack, Text } from "@luarakelly/intrinsic-ui";

/**
 * Copy on the left, the 3D scene on the right. Hero is an auto-fit grid: the two columns
 * stack by themselves when there is no room for both (no breakpoint).
 * `scene` is the 3D island, passed from the .astro page as a named slot.
 */
export function HomeHero({ scene }: { scene?: React.ReactNode }) {
  return (
    <Hero minColumnWidth="min(100%, 24rem)" gap="7" className="home-hero py-7">
      <Stack gap="5">
        <Text className="font-mono text-sm text-accent">
          &gt; building in public<span className="caret">_</span>
        </Text>

        <Text as="h1" className="home-title">
          Black Box Trace:
          <br />
          <span className="text-accent">The Lab.</span>
        </Text>

        <Text className="home-tagline font-semibold">Engineering software for a smarter industry.</Text>

        <Text className="home-lead text-muted leading-relaxed max-w-lg">
          I&apos;m Luara Silva, an ICT student at Metropolia UAS, specialising in software engineering.
          I build reliable full-stack systems and explore the intersection of software and industry.
        </Text>

        <Stack direction="row" gap="3" className="pt-2">
          <Button as="a" href="/projects" className="btn-accent gap-2 px-5 rounded-md">
            Explore my projects <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <Button as="a" href="/blog" className="btn-outline-accent gap-2 px-5 rounded-md">
            Read the journal <ArrowDown size={16} aria-hidden="true" />
          </Button>
        </Stack>
      </Stack>

      <div className="home-stage">{scene}</div>
    </Hero>
  );
}
