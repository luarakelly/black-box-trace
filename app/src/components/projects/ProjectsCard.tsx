import { ProjectCard as Card, type ProjectCardInfo } from "../shell/project-card/ProjectCard";

export type ProjectCardData = {
  slug: string;
  title: string;
  description: string;
  status: string;
  stack: string[];
  featured?: boolean;
  cover?: string;
  github?: string;
  demo?: string;
  video?: string;
  /** how many published articles belong to the project */
  relatedCount: number;
};

/** only these states get a badge; planning and paused projects show none */
const STATUS_BADGE: Record<string, ProjectCardInfo["badges"]> = {
  active: [{ label: "In progress", tone: "progress" }],
  "in-progress": [{ label: "In progress", tone: "progress" }],
  completed: [{ label: "Shipped", tone: "shipped" }],
};

/** The badges on a project's picture: its state, and whether it is featured. */
export function projectBadges(status: string, featured?: boolean): NonNullable<ProjectCardInfo["badges"]> {
  return [...(STATUS_BADGE[status] ?? []), ...(featured ? [{ label: "Featured", tone: "featured" as const }] : [])];
}

/** The card's and the modal's information for a project. */
export function toCardInfo(project: ProjectCardData, onOpen?: () => void, onPlay?: () => void): ProjectCardInfo {
  const badges = projectBadges(project.status, project.featured);
  return {
    title: project.title,
    description: project.description,
    relatedHref: project.relatedCount > 0 ? `/blog?project=${project.slug}` : undefined,
    onOpen,
    onPlay,
    image: project.cover,
    imageAlt: `${project.title} preview`,
    stack: project.stack,
    live: project.demo,
    video: project.video,
    github: project.github,
    badges,
  };
}

/** A project on the projects page, as the same card as the featured projects on the home page. */
export function ProjectCard({ project, onOpen, onPlay }: { project: ProjectCardData; onOpen: () => void; onPlay: () => void }) {
  return <Card project={toCardInfo(project, onOpen, onPlay)} />;
}
