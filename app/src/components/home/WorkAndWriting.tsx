import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Collection, List, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";
import { ProjectCard, type ProjectCardInfo } from "../shell/project-card/ProjectCard";

/** a featured project on the home page */
export type HomeProject = ProjectCardInfo;

function SectionTitle({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    // the link sits on its own row under the heading, aligned left
    <Stack gap="2">
      <Text as="h2" id={id} className="section-heading">
        {title}
      </Text>
      <a href={href} className="arrow-link text-sm section-link">
        {linkLabel} <ArrowRight size={14} aria-hidden="true" />
      </a>
    </Stack>
  );
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * Featured projects and the latest articles side by side. Each column has a flex basis, so they
 * sit next to each other when both fit and stack when they don't.
 */
export function WorkAndWriting({ projects, posts }: { projects: HomeProject[]; posts: PostSummary[] }) {
  return (
    <Stack direction="row" gap="7" className="py-7" align="flex-start">
      <Section aria-labelledby="featured-projects" gap="5" style={{ flex: "3 1 36rem", minWidth: 0 }}>
        <SectionTitle id="featured-projects" title="Featured Projects" href="/projects" linkLabel="View all projects" />
        <Collection minColumnWidth="min(100%, 16rem)" gap="5">
          {projects.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </Collection>
      </Section>

      <Section aria-labelledby="latest-articles" gap="5" style={{ flex: "2 1 20rem", minWidth: 0 }} className="articles-col">
        <SectionTitle id="latest-articles" title="Latest Articles" href="/blog" linkLabel="View all articles" />
        <List gap="0" className="article-list">
          {posts.map((post) => (
            <li key={post.slug} className="article-row">
              <a href={`/blog/${post.slug}`} className="article-link">
                <Stack direction="row" gap="4" wrap="nowrap" className="py-4">
                  <Stack gap="1" className="article-when font-mono text-xs no-shrink">
                    <time dateTime={post.date} className="text-accent">{formatDate(post.date)}</time>
                    <span className="text-muted">{post.readTime} min read</span>
                  </Stack>
                  <Text as="h3" className="font-mono text-sm article-title min-w-0 grow">{post.title}</Text>
                  <ArrowUpRight className="text-accent no-shrink" size={18} aria-hidden="true" />
                </Stack>
              </a>
            </li>
          ))}
        </List>
      </Section>
    </Stack>
  );
}
