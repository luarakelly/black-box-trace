import { ArrowRight, ArrowUpRight, Bot, Boxes, FileText, LayoutGrid, ListChecks, ScanLine, UtensilsCrossed } from "lucide-react";

import { Card, Collection, List, Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";

export type HomeProject = {
  title: string;
  description: string;
  tag: string;
  href: string;
  /** true for a GitHub link instead of a project page */
  external?: boolean;
  icon: "twin" | "layout" | "restaurant";
};

const PROJECT_ICONS = { twin: ScanLine, layout: LayoutGrid, restaurant: UtensilsCrossed };

function SectionTitle({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <Stack direction="row" align="center" justify="space-between" gap="3">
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
  const Icon = PROJECT_ICONS[project.icon];
  return (
    <Card className="project-card h-full">
      <div className="project-preview" aria-hidden="true">
        <Icon size={44} strokeWidth={1.25} />
      </div>
      <Stack gap="2" className="p-4 grow">
        <Text className="tag-badge">{project.tag}</Text>
        <Text as="h3" className="text-md font-semibold">{project.title}</Text>
        <Text className="text-sm text-muted leading-relaxed grow">{project.description}</Text>
        <a
          href={project.href}
          className="arrow-link text-sm pt-2"
          {...(project.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {project.external ? "View on GitHub" : "Read more"}
          {project.external ? <ArrowUpRight size={14} aria-hidden="true" /> : <ArrowRight size={14} aria-hidden="true" />}
          <span className="sr-only">: {project.title}</span>
        </a>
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

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * Featured projects and the latest articles side by side. Each column has a flex basis, so they
 * sit next to each other when both fit and stack when they don't.
 */
export function WorkAndWriting({ projects, posts }: { projects: HomeProject[]; posts: PostSummary[] }) {
  return (
    <Stack direction="row" gap="7" className="px-4 py-7" align="flex-start">
      <Section aria-labelledby="featured-projects" gap="5" style={{ flex: "2 1 34rem", minWidth: 0 }}>
        <SectionTitle id="featured-projects" title="Featured Projects" href="/projects" linkLabel="View all projects" />
        <Collection minColumnWidth="min(100%, 14rem)" gap="4">
          {projects.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </Collection>
      </Section>

      <Section aria-labelledby="latest-articles" gap="5" style={{ flex: "1 1 22rem", minWidth: 0 }}>
        <SectionTitle id="latest-articles" title="Latest Articles" href="/blog" linkLabel="View all articles" />
        <List gap="0">
          {posts.map((post) => {
            const Icon = articleIcon(post.tags);
            return (
              <li key={post.slug} className="article-row">
                <a href={`/blog/${post.slug}`} className="article-link">
                  <Stack direction="row" gap="4" align="center" wrap="nowrap" className="py-4">
                    <span className="icon-tile" aria-hidden="true">
                      <Icon size={26} strokeWidth={1.4} />
                    </span>
                    <Stack gap="1" className="min-w-0">
                      <Text className="text-xs text-muted font-mono">
                        <time dateTime={post.date}>{formatDate(post.date)}</time> • {post.readTime} min read
                      </Text>
                      <Text as="h3" className="text-md font-semibold article-title">{post.title}</Text>
                      <Text className="text-sm text-muted">{post.description}</Text>
                    </Stack>
                  </Stack>
                </a>
              </li>
            );
          })}
        </List>
      </Section>
    </Stack>
  );
}

