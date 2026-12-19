import { Hero, Stack, Text } from "@luarakelly/intrinsic-ui";

/**
 * Top of the About page: who I am on the left, the same photo scene as the home page on the right.
 * Hero is an auto-fit grid, so the two columns stack by themselves on narrow screens.
 * `scene` is the 3D island (AboutScene), passed from the .astro page as a named slot.
 */
export function AboutHero({ scene }: { scene?: React.ReactNode }) {
  return (
    <Hero minColumnWidth="min(100%, 22rem)" gap="7" className="about-hero py-7">
      <Stack gap="5" className="about-hero-copy">
        <p className="about-kicker">02 / About me · Available for work</p>
        <Text as="h1" className="about-title">
          From Lab to <span className="nowrap">Systems</span>
        </Text>
        <Text className="text-body home-lead text-muted leading-relaxed max-w-lg">
          I help teams build fast full-stack web apps, internal tools, and local AI prototypes. Former lab
          technician and biology teacher turning complex problems into simple, maintainable software.
        </Text>
        <p className="status-pill">
          <span className="status-dot" aria-hidden="true" />
          Open for freelance &amp; collaborations · Helsinki
        </p>
      </Stack>

      <figure className="about-hero-media">
        <div className="about-scene-frame">{scene}</div>
        <figcaption className="about-hero-caption">Based in Helsinki · Building in Public</figcaption>
      </figure>
    </Hero>
  );
}
