import { ArrowRight, Code2, Play, SquareArrowOutUpRight } from "lucide-react";

import { Button, Card, Image, List, Stack, Text } from "@luarakelly/intrinsic-ui";

import { GithubIcon } from "../icons";

export type ProjectCardInfo = {
  title: string;
  description: string;
  /** where "Related articles" goes (the blog, filtered to this project); without it the link is left out */
  relatedHref?: string;
  /** opens the project's details: a click handler (the projects page's modal) or a link to it (the home page) */
  onOpen?: () => void;
  openHref?: string;
  /** opens the details and starts the demo video: the play button on the image (only when `video` exists) */
  onPlay?: () => void;
  /** preview image under public/, 2:1; without one the card shows a placeholder */
  image?: string;
  imageAlt?: string;
  /** a few main technologies, shown as chips */
  stack: string[];
  /** the live project and the source, as icons, and a demo video, as a play button on the image;
      each shows only when its link exists */
  live?: string;
  video?: string;
  github?: string;
  /** small labels on the image's top-left corner, e.g. "In progress", "Featured" */
  badges?: { label: string; tone: "progress" | "shipped" | "featured" }[];
  /** a label on the image's bottom-right corner, like a sticker: where it was made, or "In progress" */
  tag?: string;
};

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * A project as a card: preview image, title, a two-line description, tech chips, and a footer with
 * icon links and "Related articles". Used for the featured projects on the home page and on the projects page.
 * The title opens the project's details, and covers the whole card so a click anywhere opens them; the
 * footer's links sit above it.
 * The title keeps to one line and the description to two; the tech chips stay on one line and scroll
 * sideways when they don't fit. `compact` (the home page) leaves the description out and puts "Related articles"
 * first in the footer, the icons after it.
 */
export function ProjectCard({ project, compact = false }: { project: ProjectCardInfo; compact?: boolean }) {
  const title = project.onOpen ? (
    <button type="button" className="project-open" onClick={project.onOpen}>{project.title}</button>
  ) : project.openHref ? (
    <a className="project-open" href={project.openHref}>{project.title}</a>
  ) : (
    project.title
  );
  const links = (
    <Stack direction="row" align="center" gap="1" className="project-links">
      {project.live && (
        <Button as="a" href={project.live} {...external} className="icon-action" aria-label={`${project.title}: live project`} title="Live project">
          <SquareArrowOutUpRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      )}
      {project.github && (
        <Button as="a" href={project.github} {...external} className="icon-action" aria-label={`${project.title}: GitHub repository`} title="GitHub repository">
          <GithubIcon size={20} />
        </Button>
      )}
    </Stack>
  );
  const related = project.relatedHref && (
    <Button as="a" href={project.relatedHref} className="arrow-link text-sm">
      Related articles <ArrowRight size={14} aria-hidden="true" />
      <span className="sr-only">: {project.title}</span>
    </Button>
  );
  return (
    <Card className={`project-card h-full${compact ? " is-compact" : ""}`}>
      {/* the hook it hangs from on the pegboard */}
      <span className="peg-hook" aria-hidden="true" />
      <div className="project-preview">
        {project.image ? (
          <Image src={project.image} alt={project.imageAlt ?? ""} width={960} height={480} objectFit="cover" style={{ width: "100%", height: "100%" }} />
        ) : (
          <span className="project-preview-placeholder" aria-hidden="true">
            <Code2 size={40} strokeWidth={1.25} />
          </span>
        )}
        {/* a demo video: a play button in the middle of the image opens the details and plays it */}
        {project.video && project.onPlay && (
          <button type="button" className="project-play" onClick={project.onPlay} aria-label={`Play the ${project.title} demo video`}>
            <Play size={26} aria-hidden="true" />
          </button>
        )}
        {project.video && !project.onPlay && project.openHref && (
          <a className="project-play" href={`${project.openHref}&play=1`} aria-label={`Play the ${project.title} demo video`}>
            <Play size={26} aria-hidden="true" />
          </a>
        )}
        {project.tag && <span className="card-tag">{project.tag}</span>}
        {/* status badges sit on the image, in its top-left corner */}
        {project.badges && project.badges.length > 0 && (
          <List direction="row" className="card-badges" aria-label="Status">
            {project.badges.map((b) => (
              <li key={b.label} className={`card-badge is-${b.tone}`}>{b.label}</li>
            ))}
          </List>
        )}
      </div>
      <Stack gap="3" className="px-4 pt-4 grow">
        <Text as="h3" className="font-mono text-lg font-medium clamp-1" title={project.title}>{title}</Text>
        {!compact && <Text className="text-body text-sm text-muted leading-relaxed clamp-2">{project.description}</Text>}
        <List direction="row" className="tech-chips" aria-label="Technologies">
          {project.stack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </List>
      </Stack>
      <Stack direction="row" align="center" justify="space-between" gap="3" className="project-foot px-3 py-2">
        {compact ? <>{related}{links}</> : <>{links}{related}</>}
      </Stack>
    </Card>
  );
}
