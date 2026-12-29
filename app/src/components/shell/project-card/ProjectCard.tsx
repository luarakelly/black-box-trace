import { ArrowRight, Check, Code2, Play, SquareArrowOutUpRight } from "lucide-react";

import { Button, Card, Image, List, Stack, Text } from "@luarakelly/intrinsic-ui";

import { GithubIcon } from "../icons";
import { tr } from "../../../lib/i18n";

export type ProjectCardInfo = {
  title: string;
  /** what it gives the person who uses it: the card's main line */
  value: string;
  /** where it was made, the team and my part */
  context: string;
  /** what came of it, in one line */
  result?: string;
  /** what it is, and its story: only in the details */
  description?: string;
  story?: { title: string; text: string }[];
  /** where "Related articles" goes (the blog, filtered to this project); without it the link is left out */
  relatedHref?: string;
  /** opens the project's details: a click handler (the projects page's modal) or a link to it (the home page) */
  onOpen?: () => void;
  openHref?: string;
  /** preview image under public/, 2:1; without one the card shows a placeholder */
  image?: string;
  imageAlt?: string;
  /** the main technologies first: the card shows three and how many more there are */
  stack: string[];
  /** the live project and the source, as icons, and a demo video, as a play button on the image;
      each shows only when its link exists */
  live?: string;
  video?: string;
  github?: string;
  /** small labels on the image's corner, e.g. "In progress" */
  badges?: { label: string; tone: "progress" | "shipped" }[];
};

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * A project as a card: preview image, name, what it gives, the team and my part, tech chips, and a footer with
 * "Related articles" and icon links. Used for the featured projects on the home page and on the projects page.
 * The title opens the project's details, and covers the whole card so a click anywhere opens them; the
 * footer's links sit above it.
 * The name keeps to one line; the tech chips stay on one line and scroll
 * sideways when they don't fit.
 * `openLabel`, in a pile where a click on the card shows the next one: only this button opens the details, in the place of
 * "Related articles" (which the details have too).
 */
export function ProjectCard({ project, openLabel }: { project: ProjectCardInfo; openLabel?: string }) {
  const title = project.onOpen && !openLabel ? (
    <button type="button" className="project-open" onClick={project.onOpen}>{project.title}</button>
  ) : project.openHref ? (
    <a className="project-open" href={project.openHref}>{project.title}</a>
  ) : (
    project.title
  );
  return (
    <Card className="project-card h-full">
      <span className="pin" aria-hidden="true" />
      <div className="project-preview">
        {project.image ? (
          <Image src={project.image} alt={project.imageAlt ?? ""} width={960} height={480} loading={openLabel ? "eager" : "lazy"} objectFit="cover" style={{ width: "100%", height: "100%" }} />
        ) : (
          <span className="project-preview-placeholder" aria-hidden="true">
            <Code2 size={40} strokeWidth={1.25} />
          </span>
        )}
        {/* a demo video: a play button in the middle of the image opens the details and plays it */}
        {project.video && project.openHref && (
          <a className="project-play" href={`${project.openHref}&play=1`} aria-label={tr("Play the {name} demo video", { name: project.title })}>
            <Play size={26} aria-hidden="true" />
          </a>
        )}
        {/* status badges sit on the corner of the image */}
        {project.badges && project.badges.length > 0 && (
          <List direction="row" className="card-badges" aria-label={tr("Status")}>
            {project.badges.map((b) => (
              <li key={b.label} className={`card-badge is-${b.tone}`}>{b.label}</li>
            ))}
          </List>
        )}
      </div>
      <Stack gap="3" className="px-4 pt-4 grow">
        <Text as="h3" className="project-name clamp-1" title={project.title}>{title}</Text>
        <Text className="project-value">{project.value}</Text>
        <Text className="project-context">{project.context}</Text>
        {project.result && <Text className="project-result"><Check size={18} strokeWidth={2.5} aria-hidden="true" /><span><span className="sr-only">{tr("Result")}: </span>{project.result}</span></Text>}
        {project.stack.length > 0 && (
          <List direction="row" className="tech-chips" aria-label={tr("Technologies")}>
            {project.stack.slice(0, 3).map((t) => (
              <li key={t}>{t}</li>
            ))}
            {project.stack.length > 3 && <li>+{project.stack.length - 3}</li>}
          </List>
        )}
      </Stack>
      <Stack direction="row" align="center" justify="space-between" gap="3" className="project-foot px-4 py-3">
        {openLabel && project.onOpen ? (
          <button type="button" className="pile-link" onClick={project.onOpen}>
            {openLabel} <ArrowRight size={16} aria-hidden="true" /><span className="sr-only">: {project.title}</span>
          </button>
        ) : project.relatedHref && (
          <Button as="a" href={project.relatedHref} className="arrow-link text-sm">
            {tr("Related articles")} <ArrowRight size={14} aria-hidden="true" />
            <span className="sr-only">: {project.title}</span>
          </Button>
        )}
        <Stack direction="row" align="center" gap="1" className="project-links">
          {project.live && (
            <Button as="a" href={project.live} {...external} className="icon-action" aria-label={`${project.title}: ${tr("Live project")}`} title={tr("Live project")}>
              <SquareArrowOutUpRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          )}
          {project.github && (
            <Button as="a" href={project.github} {...external} className="icon-action" aria-label={`${project.title}: ${tr("GitHub repository")}`} title={tr("GitHub repository")}>
              <GithubIcon size={20} />
            </Button>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}
