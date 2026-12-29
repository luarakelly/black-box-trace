import type { ProjectCardInfo } from "../shell/project-card/ProjectCard";
import { tr } from "../../lib/i18n";

export type ProjectCardData = {
  slug: string;
  title: string;
  description: string;
  value: string;
  context: string;
  result?: string;
  story: { title: string; text: string }[];
  status: string;
  stack: string[];
  featured?: boolean;
  cover?: string;
  github?: string;
  demo?: string;
  video?: string;
  /** how many published articles belong to the project */
  relatedCount: number;
  relatedHref?: string;
};

/** only these states get a badge; planning and paused projects show none */
const STATUS_BADGE: Record<string, NonNullable<ProjectCardInfo["badges"]>> = {
  active: [{ label: "In progress", tone: "progress" }],
  "in-progress": [{ label: "In progress", tone: "progress" }],
  completed: [{ label: "Shipped", tone: "shipped" }],
};

/** The card's and the modal's information for a project. */
export function toCardInfo(project: ProjectCardData, onOpen?: () => void): ProjectCardInfo {
  return {
    title: project.title,
    description: project.description,
    value: project.value,
    context: project.context,
    result: project.result,
    story: project.story,
    relatedHref: project.relatedHref,
    onOpen,
    image: project.cover,
    imageAlt: tr("{name} preview", { name: project.title }),
    stack: project.stack,
    live: project.demo,
    video: project.video,
    github: project.github,
    badges: STATUS_BADGE[project.status]?.map((b) => ({ ...b, label: tr(b.label) })),
  };
}
