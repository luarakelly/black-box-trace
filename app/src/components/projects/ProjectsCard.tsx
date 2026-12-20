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
};

/** only these states get a badge; planning and paused projects show none */
const STATUS_BADGE: Record<string, ProjectCardInfo["badges"]> = {
  active: [{ label: "In progress", tone: "progress" }],
  "in-progress": [{ label: "In progress", tone: "progress" }],
  completed: [{ label: "Shipped", tone: "shipped" }],
};

/** A project on the projects page, as the same card as the featured projects on the home page. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  const badges = [
    ...(STATUS_BADGE[project.status] ?? []),
    ...(project.featured ? [{ label: "Featured", tone: "featured" as const }] : []),
  ];
  return (
    <Card
      project={{
        title: project.title,
        description: project.description,
        href: `/projects/${project.slug}`,
        image: project.cover,
        imageAlt: `${project.title} preview`,
        stack: project.stack,
        live: project.demo,
        github: project.github,
        badges,
      }}
    />
  );
}
