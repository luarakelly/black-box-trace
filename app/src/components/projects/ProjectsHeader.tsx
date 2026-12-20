import { Stack, Text } from "@luarakelly/intrinsic-ui";

/** Top of the projects page: a title and a short line, styled like the About page's hero. */
export function ProjectsHeader() {
  return (
    <header className="projects-header py-7">
      <Stack gap="4" className="about-hero-copy">
        <Text as="h1" className="about-title">
          Things I build.
          <br />
          Systems I <span className="text-accent">ship.</span>
        </Text>
        <Text className="text-body home-lead text-muted leading-relaxed max-w-lg">
          A collection of projects I'm working on, have shipped, or am experimenting with. Backend,
          infrastructure, and tools that solve real problems.
        </Text>
      </Stack>
    </header>
  );
}
