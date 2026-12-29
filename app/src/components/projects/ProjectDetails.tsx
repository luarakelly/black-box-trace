import { useState, type ReactNode } from "react";

import { ArrowRight, Check, CirclePlay, Code2, Play, SquareArrowOutUpRight, X } from "lucide-react";

import { Button, Image, List, Stack, Text } from "@luarakelly/intrinsic-ui";

import { GithubIcon } from "../shell/icons";
import type { ProjectCardInfo } from "../shell/project-card/ProjectCard";
import { youtubeEmbedUrl } from "../../lib/video";
import { tr } from "../../lib/i18n";

export const PROJECT_DETAILS_TITLE_ID = "project-details-title";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

type Props = {
  project: ProjectCardInfo;
  /** how many published articles belong to the project */
  relatedCount: number;
  /** start the demo video at once (the card's play button was pressed) */
  autoPlay?: boolean;
  onClose: () => void;
  liveLabel?: string;
  /** what a client can do with it, on the services page */
  action?: ReactNode;
};

/**
 * One project in the big window, the same one on the projects page and for the examples on the services page. At the left (on a phone, on top) is the picture, or the
 * demo video in its place once play is pressed (a YouTube player, loaded only then), with the tech and the links under it; at the right what the project gives, my part
 * and its story. On a wide screen the whole story is open, so nobody has to press to see why it is built like this; on a phone it opens part by part.
 */
export function ProjectDetails({ project, relatedCount, autoPlay = false, onClose, liveLabel = tr("Live project"), action }: Props) {
  const embed = project.video ? youtubeEmbedUrl(project.video) : undefined;
  const [playing, setPlaying] = useState(autoPlay && !!embed);
  // the window opens only after a press, so the browser is always there to ask
  const [roomy] = useState(() => window.matchMedia("(min-width: 60rem)").matches);

  return (
    <div className="pd">
      <div className={["project-preview", playing ? "is-playing" : ""].join(" ")}>
        {playing && embed ? (
          <iframe
            src={embed}
            title={tr("{name} demo video", { name: project.title })}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : project.image ? (
          <Image src={project.image} alt={project.imageAlt ?? ""} width={960} height={480} objectFit="cover" style={{ width: "100%", height: "100%" }} />
        ) : (
          <span className="project-preview-placeholder" aria-hidden="true">
            <Code2 size={48} strokeWidth={1.25} />
          </span>
        )}
        {embed && !playing && (
          <button type="button" className="project-play" onClick={() => setPlaying(true)} aria-label={tr("Play the {name} demo video", { name: project.title })}>
            <Play size={30} aria-hidden="true" />
          </button>
        )}
        {!playing && project.badges && project.badges.length > 0 && (
          <List direction="row" className="card-badges" aria-label={tr("Status")}>
            {project.badges.map((b) => (
              <li key={b.label} className={`card-badge is-${b.tone}`}>{b.label}</li>
            ))}
          </List>
        )}
      </div>

      <Stack gap="4" className="pd-text">
        <Stack direction="row" align="start" justify="space-between" gap="3" wrap="nowrap">
          <Text as="h2" id={PROJECT_DETAILS_TITLE_ID} className="pd-title">{project.title}</Text>
          {/* the modal focuses this when it opens, not the video player: a focused player takes the keyboard,
              and Escape would no longer close the modal. React's autoFocus doesn't set the attribute the
              dialog looks for, so it is set directly. */}
          <button
            ref={(el) => el?.setAttribute("autofocus", "")}
            type="button"
            onClick={onClose}
            className="button icon-action"
            aria-label={tr("Close")}
            title={tr("Close")}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </Stack>

        <Text className="project-value">{project.value}</Text>
        <Text className="project-context">{project.context}</Text>
        {project.result && <Text className="project-result"><Check size={18} strokeWidth={2.5} aria-hidden="true" /><span><span className="sr-only">{tr("Result")}: </span>{project.result}</span></Text>}
        {project.story && project.story.length > 0 ? (
          <div className="project-story">
            {project.story.map(({ title, text }, i) => (
              <details key={title} open={roomy || i === 0}>
                <summary>{title}</summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        ) : (
          project.description && <Text className="text-body text-muted leading-relaxed">{project.description}</Text>
        )}
        {action}
      </Stack>

      <Stack gap="4" className="pd-more">
        {/* the story stays short: the long process lives in the articles */}
        {project.relatedHref && relatedCount > 0 && (
          <Button as="a" href={project.relatedHref} className="arrow-link project-articles">
            {relatedCount === 1 ? tr("The whole process, in the article") : tr("The whole process, in {n} articles", { n: relatedCount })}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        )}

        {project.stack.length > 0 && (
          <List direction="row" className="tech-chips" aria-label={tr("Technologies")}>
            {project.stack.map((t) => <li key={t}>{t}</li>)}
          </List>
        )}

        {(project.live || project.video || project.github) && (
          <Stack direction="row" align="center" wrap="wrap" gap="5" className="project-foot pt-4">
            {project.live && (
              <Button as="a" href={project.live} {...external} className="arrow-link text-sm gap-2">
                <SquareArrowOutUpRight size={16} aria-hidden="true" /> {liveLabel}
              </Button>
            )}
            {/* a video YouTube can't embed stays a link */}
            {project.video && !embed && (
              <Button as="a" href={project.video} {...external} className="arrow-link text-sm gap-2">
                <CirclePlay size={16} aria-hidden="true" /> {tr("Demo video")}
              </Button>
            )}
            {project.github && (
              <Button as="a" href={project.github} {...external} className="arrow-link text-sm gap-2">
                <GithubIcon size={16} /> GitHub
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </div>
  );
}
