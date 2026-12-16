import { ArrowRight, ArrowUpRight, CalendarDays, CirclePlay, SquareArrowOutUpRight } from "lucide-react";

import { Card, Collection, List, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";
import { GithubIcon } from "../shell/icons";

export type HomeProject = {
  title: string;
  description: string;
  /** where "Explore project" goes */
  href: string;
  /** preview image under public/, 2:1 */
  image: string;
  imageAlt: string;
  /** a few main technologies, shown as chips */
  stack: string[];
  /** shown next to the calendar icon, e.g. "Ongoing" or "Jan 2026" */
  when: string;
  /** the live project, a demo video and the source; each icon shows only when the link exists */
  live?: string;
  video?: string;
  github?: string;
};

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

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function ProjectCard({ project }: { project: HomeProject }) {
  const isExternal = /^https?:/.test(project.href);
  return (
    <Card className="project-card h-full">
      <div className="project-preview">
        <img src={project.image} alt={project.imageAlt} width={960} height={480} loading="lazy" decoding="async" />
      </div>
      <Stack gap="3" className="px-4 pt-4 grow">
        <Text as="h3" className="text-lg font-semibold">{project.title}</Text>
        <Text className="text-sm text-muted leading-relaxed grow">{project.description}</Text>
        <ul className="tech-chips" aria-label="Technologies">
          {project.stack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Stack>
      <Stack direction="row" align="center" justify="space-between" gap="3" className="px-4 pt-4">
        <Stack direction="row" align="center" gap="1" className="project-links">
          {project.live && (
            <a href={project.live} {...external} className="icon-action" aria-label={`${project.title}: live project`} title="Live project">
              <SquareArrowOutUpRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
          {project.video && (
            <a href={project.video} {...external} className="icon-action" aria-label={`${project.title}: demo video`} title="Demo video">
              <CirclePlay size={20} strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
          {project.github && (
            <a href={project.github} {...external} className="icon-action" aria-label={`${project.title}: GitHub repository`} title="GitHub repository">
              <GithubIcon size={20} />
            </a>
          )}
        </Stack>
        <a href={project.href} className="arrow-link text-sm" {...(isExternal ? external : {})}>
          Explore project <ArrowRight size={14} aria-hidden="true" />
          <span className="sr-only">: {project.title}</span>
        </a>
      </Stack>
      <Text className="text-xs text-muted font-mono project-date px-4 pt-3 pb-4">
        <CalendarDays size={13} aria-hidden="true" />
        {project.when}
      </Text>
    </Card>
  );
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

// "dev-tools" -> "Dev Tools"; short tags are acronyms: "ai" -> "AI", "llm" -> "LLM"
const tagLabel = (tag: string) =>
  tag.length <= 3 ? tag.toUpperCase() : tag.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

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
                  <Stack gap="2" className="min-w-0 grow">
                    <Text as="h3" className="text-sm font-semibold article-title">{post.title}</Text>
                    {post.tags[0] && <Text className="article-tag">{tagLabel(post.tags[0])}</Text>}
                  </Stack>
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
