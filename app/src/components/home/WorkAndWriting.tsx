import { ArrowRight } from "lucide-react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";
import { ProjectCard, type ProjectCardInfo } from "../shell/project-card/ProjectCard";
import { JournalCard } from "./JournalCard";

/** a featured project on the home page */
export type HomeProject = ProjectCardInfo;

/** a section's title, with a button to the whole list on the right */
export function SectionTitle({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <div className="section-head">
      <Text as="h2" id={id} className="section-heading">
        {title}
      </Text>
      <a href={href} className="section-btn">
        {linkLabel} <ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
}

/** Featured projects, hung on the wall in a row, then the latest articles, pinned pages of the journal in a row. */
export function WorkAndWriting({ projects, posts }: { projects: HomeProject[]; posts: PostSummary[] }) {
  return (
    <>
      <Section aria-labelledby="featured-projects" className="home-row">
        <SectionTitle id="featured-projects" title="Featured Projects" href="/projects" linkLabel="View all projects" />
        <ul className="home-projects">
          {projects.map((p) => (
            <li key={p.title}>
              <ProjectCard project={p} compact />
            </li>
          ))}
        </ul>
      </Section>
      <Section aria-labelledby="latest-articles" className="home-row">
        <SectionTitle id="latest-articles" title="Latest Articles" href="/blog" linkLabel="View all articles" />
        <ul className="jcards">
          {posts.map((post) => (
            <JournalCard key={post.slug} post={post} />
          ))}
        </ul>
      </Section>
    </>
  );
}
