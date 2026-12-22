import { useState } from "react";

import { ArrowRight, CirclePlay, Code2, Play, SquareArrowOutUpRight, X } from "lucide-react";

import { Button, Image, List, Stack, Text } from "@luarakelly/intrinsic-ui";

import { GithubIcon } from "../shell/icons";
import type { ProjectCardInfo } from "../shell/project-card/ProjectCard";
import { youtubeEmbedUrl } from "../../lib/video";

export const PROJECT_DETAILS_TITLE_ID = "project-details-title";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

type Props = {
  project: ProjectCardInfo;
  /** how many published articles belong to the project */
  relatedCount: number;
  /** start the demo video at once (the card's play button was pressed) */
  autoPlay?: boolean;
  onClose: () => void;
};

/**
 * One project, in the projects page's modal: the card's information at full size. The media spot holds the
 * preview image, or the demo video in its place once play is pressed (a YouTube player, loaded only then),
 * then the whole description, the tech, the links and the related articles.
 */
export function ProjectDetails({ project, relatedCount, autoPlay = false, onClose }: Props) {
  const embed = project.video ? youtubeEmbedUrl(project.video) : undefined;
  const [playing, setPlaying] = useState(autoPlay && !!embed);

  return (
    <Stack gap="0">
      <div className={["project-preview", playing ? "is-playing" : ""].join(" ")}>
        {playing && embed ? (
          <iframe
            src={embed}
            title={`${project.title} demo video`}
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
          <button type="button" className="project-play" onClick={() => setPlaying(true)} aria-label={`Play the ${project.title} demo video`}>
            <Play size={30} aria-hidden="true" />
          </button>
        )}
        {!playing && project.badges && project.badges.length > 0 && (
          <List direction="row" className="card-badges" aria-label="Status">
            {project.badges.map((b) => (
              <li key={b.label} className={`card-badge is-${b.tone}`}>{b.label}</li>
            ))}
          </List>
        )}
      </div>

      <Stack gap="4" className="p-6">
        <Stack direction="row" align="start" justify="space-between" gap="3" wrap="nowrap">
          <Text as="h2" id={PROJECT_DETAILS_TITLE_ID} className="font-mono text-2xl font-medium">{project.title}</Text>
          {/* the modal focuses this when it opens, not the video player: a focused player takes the keyboard,
              and Escape would no longer close the modal. React's autoFocus doesn't set the attribute the
              dialog looks for, so it is set directly. */}
          <button
            ref={(el) => el?.setAttribute("autofocus", "")}
            type="button"
            onClick={onClose}
            className="button icon-action"
            aria-label="Close"
            title="Close"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </Stack>

        <Text className="text-body text-muted leading-relaxed">{project.description}</Text>

        <List direction="row" className="tech-chips" aria-label="Technologies">
          {project.stack.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </List>

        <Stack direction="row" align="center" justify="space-between" wrap="wrap" gap="3" className="project-foot pt-4">
          <Stack direction="row" align="center" wrap="wrap" gap="5">
            {project.live && (
              <Button as="a" href={project.live} {...external} className="arrow-link text-sm gap-2">
                <SquareArrowOutUpRight size={16} aria-hidden="true" /> Live project
              </Button>
            )}
            {/* a video YouTube can't embed stays a link */}
            {project.video && !embed && (
              <Button as="a" href={project.video} {...external} className="arrow-link text-sm gap-2">
                <CirclePlay size={16} aria-hidden="true" /> Demo video
              </Button>
            )}
            {project.github && (
              <Button as="a" href={project.github} {...external} className="arrow-link text-sm gap-2">
                <GithubIcon size={16} /> GitHub
              </Button>
            )}
          </Stack>
          {project.relatedHref && relatedCount > 0 && (
            <Button as="a" href={project.relatedHref} className="arrow-link text-sm">
              Related articles ({relatedCount}) <ArrowRight size={14} aria-hidden="true" />
            </Button>
          )}
        </Stack>
      </Stack>
    </Stack>
  );
}
