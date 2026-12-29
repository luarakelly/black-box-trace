import { ArrowRight } from "lucide-react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";
import { ProjectCard, type ProjectCardInfo } from "../shell/project-card/ProjectCard";
import { Clipping } from "./Clipping";
import { link, tr } from "../../lib/i18n";

/** a featured project on the home page */
export type HomeProject = ProjectCardInfo;

/** a section's title, and on the other end of the line the way to all of it, or a few words */
export function SectionTitle({ id, title, href, label }: { id: string; title: string; href?: string; label: string }) {
  return (
    <div className="section-line">
      <Text as="h2" id={id} className="section-heading">{title}</Text>
      {href ? (
        <a href={href} className="pill">{label} <ArrowRight size={15} aria-hidden="true" /></a>
      ) : (
        <span className="pill">{label}</span>
      )}
    </div>
  );
}

/** Featured projects, three cards pinned up, and under them the latest articles, three newspapers in a row. */
export function WorkAndWriting({ projects, posts }: { projects: HomeProject[]; posts: PostSummary[] }) {
  return (
    <>
      <Section className="pf-section" aria-labelledby="featured-projects">
        <SectionTitle id="featured-projects" title={tr("Featured Projects")} href={link("/projects")} label={tr("View all projects")} />
        <div className="cards-2 cards-3">
          {projects.map((p) => <ProjectCard key={p.title} project={p} />)}
        </div>
      </Section>
      <Section className="pf-section" aria-labelledby="latest-articles">
        <SectionTitle id="latest-articles" title={tr("Latest Articles")} href={link("/blog")} label={tr("View all articles")} />
        <ul className="clippings">
          {posts.map((post) => <Clipping key={post.slug} post={post} folded />)}
        </ul>
      </Section>
    </>
  );
}
