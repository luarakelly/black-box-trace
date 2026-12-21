import { Header, Stack, Text } from "@luarakelly/intrinsic-ui";

/**
 * Top of a listing page (projects, blog): a big title ending in an accent dot and one line under it,
 * styled like the About page's hero.
 */
export function PageIntro({ title, lead }: { title: string; lead: string }) {
  return (
    <Header className="page-intro py-7">
      <Stack gap="4" className="about-hero-copy">
        <Text as="h1" className="about-title">
          {title}
          <span className="text-accent">.</span>
        </Text>
        <Text className="text-body home-lead text-muted leading-relaxed max-w-lg">{lead}</Text>
      </Stack>
    </Header>
  );
}
