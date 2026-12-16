import { ArrowRight, ArrowUpRight, Bot, Boxes, CalendarDays, FileText, Lightbulb, ListChecks } from "lucide-react";

import { Card, Collection, List, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";

export type HomeProject = {
  title: string;
  description: string;
  tag: string;
  href: string;
  /** true for a GitHub link instead of a project page */
  external?: boolean;
  /** preview image under public/, 2:1 */
  image: string;
  imageAlt: string;
  /** a few main technologies, shown as chips */
  stack: string[];
  /** ISO date the project started */
  date: string;
};

function SectionTitle({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <Stack direction="row" align="center" justify="space-between" gap="3" wrap="nowrap">
      <Text as="h2" id={id} className="section-heading">
        <span className="text-accent" aria-hidden="true">— </span>
        {title}
      </Text>
      <a href={href} className="arrow-link text-sm">
        {linkLabel} <ArrowRight size={14} aria-hidden="true" />
      </a>
    </Stack>
  );
}

function ProjectCard({ project }: { project: HomeProject }) {
  const linkProps = project.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Card className="project-card h-full">
      <div className="project-preview">
        <img src={project.image} alt={project.imageAlt} width={960} height={480} loading="lazy" decoding="async" />
        <Text className="tag-badge project-tag">{project.tag}</Text>
      </div>
      <Stack gap="3" className="px-4 pt-4 pb-3 grow">
        <Text as="h3" className="text-md font-semibold">{project.title}</Text>
        <Text className="text-sm text-muted leading-relaxed grow">{project.description}</Text>
        <ul className="tech-chips" aria-label="Technologies">
          {project.stack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Stack>
      <Stack direction="row" align="center" justify="space-between" gap="2" className="project-foot px-4 py-3">
        <a href={project.href} className="arrow-link text-sm" {...linkProps}>
          {project.external ? "View on GitHub" : "View case study"}
          {project.external ? <ArrowUpRight size={14} aria-hidden="true" /> : <ArrowRight size={14} aria-hidden="true" />}
          <span className="sr-only">: {project.title}</span>
        </a>
        <Text className="text-xs text-muted font-mono project-date">
          <CalendarDays size={13} aria-hidden="true" />
          <time dateTime={project.date}>{formatMonth(project.date)}</time>
        </Text>
      </Stack>
    </Card>
  );
}

function articleIcon(tags: string[]) {
  if (tags.includes("ai") || tags.includes("llm")) return Bot;
  if (tags.includes("ui-sdk")) return Boxes;
  if (tags.includes("process")) return ListChecks;
  return FileText;
}

const formatMonth = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * Featured projects and the latest articles side by side. Each column has a flex basis, so they
 * sit next to each other when both fit and stack when they don't.
 */
export function WorkAndWriting({ projects, posts }: { projects: HomeProject[]; posts: PostSummary[] }) {
  return (
    <Stack direction="row" gap="7" className="px-4 py-7" align="flex-start">
      <Section aria-labelledby="featured-projects" gap="5" style={{ flex: "3 1 38rem", minWidth: 0 }}>
        <SectionTitle id="featured-projects" title="Featured Projects" href="/projects" linkLabel="View all projects" />
        <Collection minColumnWidth="min(100%, 15rem)" gap="4">
          {projects.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </Collection>
      </Section>

      <Section aria-labelledby="latest-articles" gap="5" style={{ flex: "1 1 18rem", minWidth: 0 }} className="articles-col">
        <SectionTitle id="latest-articles" title="Latest Articles" href="/blog" linkLabel="View all" />
        <List gap="0">
          {posts.map((post) => {
            const Icon = articleIcon(post.tags);
            return (
              <li key={post.slug} className="article-row">
                <a href={`/blog/${post.slug}`} className="article-link">
                  <Stack direction="row" gap="3" align="center" wrap="nowrap" className="py-3">
                    <span className="icon-tile" aria-hidden="true">
                      <Icon size={18} strokeWidth={1.5} />
                    </span>
                    <Stack gap="0" className="min-w-0">
                      <Text className="text-xs text-muted font-mono">
                        <time dateTime={post.date}>{formatDate(post.date)}</time> • {post.readTime} min
                      </Text>
                      <Text as="h3" className="text-sm font-semibold article-title">{post.title}</Text>
                    </Stack>
                  </Stack>
                </a>
              </li>
            );
          })}
        </List>
        <Stack direction="row" gap="3" wrap="nowrap" className="impact-note p-4">
          <Lightbulb className="text-accent no-shrink" size={20} strokeWidth={1.6} aria-hidden="true" />
          <Stack gap="1">
            <Text className="text-sm font-semibold">Building in public</Text>
            <Text className="text-xs text-muted leading-relaxed">
              Every project here is written up as it happens: the decisions, the dead ends and what I learned.
            </Text>
          </Stack>
        </Stack>
      </Section>
    </Stack>
  );
}

