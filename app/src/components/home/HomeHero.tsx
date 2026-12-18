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
      <Stack gap="5" className="home-copy">
        <Text className="font-mono text-sm text-accent">An engineering journal</Text>

        <Text as="h1" className="home-title">
          <span className="nowrap">Black Box Trace:</span>
          <br />
          <span className="text-accent">The Lab.</span>
        </Text>

        <Text className="text-body home-lead leading-relaxed max-w-lg">
          Technology is full of black boxes. This is where I investigate them through hands-on experiments,
          real-world applications, and the stories and history behind the technologies shaping our world. I
          document what I build, what I discover, and everything I learn along the way.
        </Text>

        <Text className="text-body home-lead text-muted leading-relaxed max-w-lg">
          I&apos;m Luara Silva, a Brazilian software engineer based in Finland. I enjoy taking things apart,
          figuring out how they work, and discovering what can be built with them.
        </Text>

        <Stack direction="row" gap="3" className="pt-2">
          <Button as="a" href="/projects" className="btn-accent font-mono gap-2 px-5 rounded-md">
            Explore my projects <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <Button as="a" href="/blog" className="btn-outline-accent font-mono gap-2 px-5 rounded-md">
            Read the journal <ArrowDown size={16} aria-hidden="true" />
          </Button>
        </Stack>
      </Stack>

      <div className="home-stage">{scene}</div>
    </Hero>
  );
}
