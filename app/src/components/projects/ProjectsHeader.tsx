import { Stack, Text } from "@luarakelly/intrinsic-ui";

/** Top of the projects page: the title and one line, styled like the About page's hero. */
export function ProjectsHeader() {
  return (
    <header className="projects-header py-7">
      <Stack gap="4" className="about-hero-copy">
        <Text as="h1" className="about-title">
          Projects &amp; Experiments<span className="text-accent">.</span>
        </Text>
        <Text className="text-body home-lead text-muted leading-relaxed max-w-lg">
          A collection of software projects, local AI experiments, and full-stack systems.
        </Text>
      </Stack>
    </header>
  );
}
