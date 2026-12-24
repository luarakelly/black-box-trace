import { Header, Stack, Text } from "@luarakelly/intrinsic-ui";

/**
 * Top of a listing page (projects, blog): a big title ending in an accent dot and one line under it,
 * styled like the About page's hero.
 */
export function PageIntro({ title, lead }: { title: string; lead: string }) {
  return (
    <Header className="page-intro py-7">
      <Stack gap="4" className="page-intro-copy">
        <Text as="h1" className="page-title">
          {title}
          <span className="text-accent">.</span>
        </Text>
        <Text className="text-body home-lead tape">{lead}</Text>
      </Stack>
    </Header>
  );
}
