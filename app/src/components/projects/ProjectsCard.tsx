import { ArrowRight, ArrowUpRight, Code2 } from "lucide-react";

import { Card, Stack, Text } from "@luarakelly/intrinsic-ui";

export type ProjectCardData = {
  slug: string;
  title: string;
  description: string;
  status: string;
  stack: string[];
  startedAt: string;
  /** steps of the project that have a published post, out of all its steps */
  stepsDone: number;
  stepsTotal: number;
  /** ISO date of the newest post about the project */
  lastUpdate?: string;
  cover?: string;
  github?: string;
  demo?: string;
};

const STATUS_LABEL: Record<string, string> = {
  active: "In progress",
  "in-progress": "In progress",
  planning: "Planning",
  completed: "Shipped",
  paused: "Paused",
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="project-meta-row">
      <dt>
        <span className="text-accent" aria-hidden="true">&gt;_ </span>
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * A project on the projects page: its image, what it is, and where it stands. The three parts
 * have flex bases, so they sit in one row on wide screens and stack on narrow ones.
 */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  const status = STATUS_LABEL[project.status] ?? project.status;
  const progress = project.stepsTotal > 0 ? Math.round((project.stepsDone / project.stepsTotal) * 100) : 0;
  // a shipped project shows no progress bar: it is done whatever its write-ups say
  const showProgress = project.stepsTotal > 0 && project.status !== "completed";
  return (
    <Card className="project-card project-row">
      <Stack direction="row" gap="0" align="stretch">
        <a href={`/projects/${project.slug}`} className="project-row-media" tabIndex={-1} aria-hidden="true">
          {project.cover ? (
            <img src={project.cover} alt="" width={960} height={480} loading="lazy" decoding="async" />
          ) : (
            <span className="project-row-placeholder">
              <Code2 size={40} strokeWidth={1.25} />
            </span>
          )}
        </a>

        <Stack gap="3" className="project-row-body p-5">
          <Text className={`status-badge status-${project.status}`}>{status}</Text>
          <Text as="h3" className="text-lg font-semibold">
            <a href={`/projects/${project.slug}`} className="project-row-title">{project.title}</a>
          </Text>
          <Text className="text-sm text-muted leading-relaxed">{project.description}</Text>
          <ul className="tech-chips" aria-label="Technologies">
            {project.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Stack>

        <Stack gap="5" className="project-row-meta p-5">
          <dl className="project-meta">
            <MetaRow label="Started">
              <time dateTime={project.startedAt}>{formatDate(project.startedAt)}</time>
            </MetaRow>
            {showProgress && (
              <MetaRow label="Progress">
                <span className="progress-line">
                  <span
                    className="progress-track"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${project.title} progress`}
                  >
                    <span className="progress-fill" style={{ width: `${progress}%` }} />
                  </span>
                  {project.stepsDone}/{project.stepsTotal}
                </span>
              </MetaRow>
            )}
            {project.lastUpdate && (
              <MetaRow label="Updated">
                <time dateTime={project.lastUpdate}>{formatDate(project.lastUpdate)}</time>
              </MetaRow>
            )}
          </dl>
          <Stack direction="row" gap="4">
            <a href={`/projects/${project.slug}`} className="arrow-link text-sm">
              View project <ArrowRight size={14} aria-hidden="true" />
              <span className="sr-only">: {project.title}</span>
            </a>
            {project.github && (
              <a href={project.github} className="arrow-link text-sm" target="_blank" rel="noopener noreferrer">
                GitHub <ArrowUpRight size={14} aria-hidden="true" />
                <span className="sr-only">: {project.title}</span>
              </a>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
