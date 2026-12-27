import { ArrowRight } from "lucide-react";

import { Button, Collection, List, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";
import { ProjectCard, type ProjectCardInfo } from "../shell/project-card/ProjectCard";
import { ArticleClip } from "./ArticleClip";

/** a featured project on the home page */
export type HomeProject = ProjectCardInfo;

function SectionTitle({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    // the link sits on its own row under the heading, aligned left
    <Stack gap="2">
      <Text as="h2" id={id} className="section-heading">
        {title}
      </Text>
      <Button as="a" href={href} className="tape text-sm section-link">
        {linkLabel} <ArrowRight size={14} aria-hidden="true" />
      </Button>
    </Stack>
  );
}

/**
 * Featured projects, hung on the wall, and the latest articles, as newspaper clippings, side by side. Each column has a flex basis, so they
 * sit next to each other when both fit and stack when they don't. Together they fill a screen, centred on it.
 */
export function WorkAndWriting({ projects, posts }: { projects: HomeProject[]; posts: PostSummary[] }) {
  return (
    <div className="work-writing">
      <Stack direction="row" gap="7" className="py-7" align="flex-start">
        <Section aria-labelledby="featured-projects" gap="5" style={{ flex: "3 1 36rem", minWidth: 0 }}>
          <SectionTitle id="featured-projects" title="Featured Projects" href="/projects" linkLabel="View all projects" />
          <Collection minColumnWidth="min(100%, 16rem)" gap="5">
            {projects.map((p) => (
              <ProjectCard key={p.title} project={p} />
            ))}
          </Collection>
        </Section>

        <Section aria-labelledby="latest-articles" gap="5" style={{ flex: "2 1 20rem", minWidth: 0 }}>
          <SectionTitle id="latest-articles" title="Latest Articles" href="/blog" linkLabel="View all articles" />
          <List gap="5" className="clips">
            {posts.map((post) => (
              <ArticleClip key={post.slug} post={post} />
            ))}
          </List>
        </Section>
      </Stack>
    </div>
  );
}
