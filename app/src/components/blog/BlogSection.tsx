import { useEffect, useMemo, useRef, useState } from "react";

import { ArrowRight } from "lucide-react";

import type { PostSummary } from "../../lib/content";
import { formatDate } from "../../lib/content-utils";
import { JournalCard } from "../home/JournalCard";
import { HeroStack } from "../shell/hero-stack/HeroStack";
import { ListingBar, ListingEmpty, ListingHead } from "../shell/listing-bar/ListingBar";

type Props = {
  posts: PostSummary[];
  /** projects that have posts: the project filter's choices */
  projects?: { value: string; label: string }[];
};

/** how many of the latest articles the hero's pile holds */
const HERO_COUNT = 3;

/**
 * The journal: the latest articles as a pile of torn pages on the pegboard, then a bar to search the articles and
 * filter them by project and topic, and the list. With no search or filter the list shows the older articles; with
 * one it shows every article that matches, the latest ones too.
 * The project filter lives in the URL (?project=<slug>), so a project's "Related articles" link opens the journal
 * already filtered, and the filtered list can be shared.
 */
export function BlogSection({ posts, projects = [] }: Props) {
  const hero = posts.slice(0, HERO_COUNT);

  const [query, setQuery] = useState("");
  const [project, setProject] = useState("");
  const [topic, setTopic] = useState("");
  const topics = useMemo(
    () => [...new Set(posts.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b)).map((t) => ({ value: t, label: t })),
    [posts],
  );
  const filtering = query.trim() !== "" || project !== "" || topic !== "";
  const shown = useMemo(() => {
    if (!filtering) return posts.slice(HERO_COUNT);
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (!project || p.project === project) &&
        (!topic || p.tags.includes(topic)) &&
        (!q || [p.title, p.description, ...p.tags].some((s) => s.toLowerCase().includes(q))),
    );
  }, [posts, filtering, query, project, topic]);
  const reset = () => {
    setQuery("");
    setProject("");
    setTopic("");
  };

  const urlRead = useRef(false);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("project");
    if (slug && projects.some((p) => p.value === slug)) setProject(slug);
    urlRead.current = true;
  }, [projects]);
  useEffect(() => {
    if (!urlRead.current) return;
    const url = new URL(window.location.href);
    if (project) url.searchParams.set("project", project);
    else url.searchParams.delete("project");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [project]);

  return (
    <>
      <HeroStack
        variant="article"
        label="The latest articles"
        legend
        legendTitle="Latest Articles"
        items={hero.map((p) => ({ id: p.slug, label: p.title }))}
        intro={
          <h1 className="ph-title">
            Writing &amp; Insights<span className="ph-dot">.</span>
          </h1>
        }
        renderCard={(i) => {
          const p = hero[i];
          return (
            <article className="hs-article">
              <span className="hs-pin" aria-hidden="true" />
              <div className="hs-kicker">
                <span>{p.part ? `Part ${p.part}` : (p.tags[0]?.replaceAll("-", " ") ?? "The Journal")}</span> · <time dateTime={p.date}>{formatDate(p.date)}</time>
              </div>
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              <div className="hs-foot">
                <a href={`/blog/${p.slug}`}>
                  Read the article <ArrowRight size={16} aria-hidden="true" />
                  <span className="sr-only">: {p.title}</span>
                </a>
                <span>{p.readTime} min</span>
              </div>
            </article>
          );
        }}
      />

      <div className="home-body">
        <section className="page-shell listing" aria-labelledby="articles-list">
          <ListingBar
            search={{ value: query, onChange: setQuery, label: "Search articles" }}
            selects={[
              ...(projects.length > 0 ? [{ label: "Project", allLabel: "All projects", value: project, options: projects, onChange: setProject }] : []),
              { label: "Topic", allLabel: "All topics", value: topic, options: topics, onChange: setTopic },
            ]}
          />
          <ListingHead id="articles-list" title={filtering ? "Found" : "More articles"} count={shown.length} noun="article" />
          {shown.length > 0 ? (
            <ul className="jcards listing-grid">
              {shown.map((post) => (
                <JournalCard key={post.slug} post={post} details />
              ))}
            </ul>
          ) : filtering ? (
            <ListingEmpty onReset={reset} resetLabel="Show all articles" />
          ) : null}
        </section>
      </div>
    </>
  );
}
