import { useEffect, useRef } from "react";

import { Section, step, useHookCollection } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../lib/content";
import { Clipping, ClippingOnPile } from "../home/Clipping";
import { SectionTitle } from "../home/WorkAndWriting";
import { ListHero } from "../shell/ListHero";
import { Pile } from "../shell/Pile";
import { FilterBar, FilterMenu, SEARCH_FROM } from "../shell/filter-bar/FilterBar";
import { tr } from "../../lib/i18n";

type Props = {
  posts: PostSummary[];
  /** projects that have posts: the project filter's choices */
  projects?: { value: string; label: string }[];
};

const LATEST = 3;

/**
 * The journal, built like the projects page: the latest articles in a pile, under them all the others, on the home page's
 * papers with their description, and the same bar to search and filter them. While something is searched or
 * filtered, every match is shown together, the latest ones too.
 */
export function BlogSection({ posts, projects = [] }: Props) {
  const list = useHookCollection(posts, {
    project: step.filter({ key: "project", mode: "or" }),
    search: step.search({ keys: ["title", "description", "tags"] }),
    tags: step.filter({ key: "tags", mode: "or" }),
  });
  const { project, search, tags } = list;
  const activeProjects = project.active.join(",");
  const asked = [search.query, activeProjects, tags.active].join("|");

  const searching = search.query.trim() !== "" || project.hasActive || tags.hasActive;
  const found = searching ? list.results : posts.slice(LATEST);
  const clear = () => {
    search.setQuery("");
    project.clear();
    tags.clear();
  };

  // the project filter lives in the URL (?project=<slug>, several with commas between them), so a project's "Related articles" link opens
  // the journal already filtered, and the filtered list can be shared. Read once on load, then kept in step.
  const urlRead = useRef(false);
  const setProject = project.set;
  useEffect(() => {
    if (urlRead.current) return; // once: the hook's setter is a new function on every render
    const slugs = (new URLSearchParams(window.location.search).get("project") ?? "").split(",").filter((slug) => projects.some((p) => p.value === slug));
    if (slugs.length) setProject(slugs);
    urlRead.current = true;
  }, [projects, setProject]);
  useEffect(() => {
    if (!urlRead.current) return;
    const url = new URL(window.location.href);
    if (activeProjects) url.searchParams.set("project", activeProjects);
    else url.searchParams.delete("project");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [activeProjects]);

  return (
    <>
      <ListHero title={tr("Writing & Insights")}>
        <Pile heading={tr("Latest Articles")} items={posts.slice(0, LATEST).map((p) => ({ key: p.slug, name: p.title, className: "clipping", content: <ClippingOnPile post={p} /> }))} />
      </ListHero>

      <div className="page-shell list-rest" data-searching={searching || undefined}>
        {posts.length >= SEARCH_FROM && (
          <FilterBar what="articles" query={search.query} onQuery={search.setQuery} asked={asked}>
            <FilterMenu label={tr("Project")} all={tr("All projects")} many={tr("projects")} active={project.active} onChange={project.set} options={projects} />
            <FilterMenu
              label={tr("Topic")}
              all={tr("All topics")}
              many={tr("topics")}
              active={tags.active}
              onChange={tags.set}
              options={tags.options.map((t) => ({ value: t, label: tr(t === "ci-cd" ? "ci/cd" : t.replaceAll("-", " ")) })).sort((a, b) => a.label.localeCompare(b.label))}
            />
          </FilterBar>
        )}

        {(searching || found.length > 0) && (
          <Section className="pf-section" aria-labelledby="more">
            <SectionTitle id="more" title={searching ? tr("Found") : tr("More articles")} label={found.length === 1 ? tr("1 article") : tr("{n} articles", { n: found.length })} />
            {found.length > 0 ? (
              <ul className="clippings">{found.map((p) => <Clipping key={p.slug} post={p} />)}</ul>
            ) : (
              <p className="list-none">{tr("Nothing matches that.")} <button type="button" className="pill" onClick={clear}>{tr("Show all articles")}</button></p>
            )}
          </Section>
        )}
      </div>
    </>
  );
}
