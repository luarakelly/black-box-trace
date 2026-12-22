import { useEffect, useRef } from "react";

import { Button, Empty, List, Pagination, Section, Stack, Text, step, useHookCollection } from "@luarakelly/intrinsic-ui";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { ArticleRow } from "../shell/article-row/ArticleRow";

type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: number;
  project?: string;
};

type Props = {
  posts: Post[];
  /** projects that have posts: the PROJECT filter's chips */
  projects?: { value: string; label: string }[];
};

const POSTS_PER_PAGE = 4;

export function BlogSection({ posts, projects = [] }: Props) {
  // project (one at a time), then search, then tags (a post needs every chosen tag), then pages;
  // any change goes back to page 1
  const list = useHookCollection(posts, {
    project: step.filter({ key: "project", multiple: false }),
    search: step.search({ keys: ["title", "description", "tags"] }),
    tags: step.filter({ key: "tags", mode: "and" }),
    page: step.paginate({ perPage: POSTS_PER_PAGE }),
  });
  const { project, search, tags, page } = list;

  // the project filter lives in the URL (?project=<slug>), so a project's "Related articles" link opens
  // the blog already filtered, and the filtered list can be shared. Read once on load, then kept in step.
  const urlRead = useRef(false);
  const setProject = project.set;
  useEffect(() => {
    if (urlRead.current) return; // once: the hook's setter is a new function on every render
    const slug = new URLSearchParams(window.location.search).get("project");
    if (slug && projects.some((p) => p.value === slug)) setProject([slug]);
    urlRead.current = true;
  }, [projects, setProject]);
  const activeProject = project.active[0];
  useEffect(() => {
    if (!urlRead.current) return;
    const url = new URL(window.location.href);
    if (activeProject) url.searchParams.set("project", activeProject);
    else url.searchParams.delete("project");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [activeProject]);

  return (
    // the columns come from global.css (.listing-columns): the filters as wide as the home page's articles
    <div className="listing-layout">
      <Section columns="var(--layout-cols)" gap="7" className="listing-columns">
      <Text as="h2" className="sr-only">Articles</Text>

      <Sidebar
        totalCount={list.count}
        countLabel="article"
        search={{
          value: search.query,
          onChange: search.setQuery,
          placeholder: "Search articles...",
          label: "Search articles",
        }}
        allTags={tags.options}
        activeTags={tags.active}
        onTagToggle={tags.toggle}
        onClearTags={tags.hasActive ? tags.clear : undefined}
        extraActiveFilters={project.active.length}
      >
        {/* PROJECT: added to the sidebar as its children, like the projects page's STATUS */}
        {projects.length > 0 && (
          <Stack gap="2">
            <Text className="font-mono text-xs text-muted">PROJECT</Text>
            <Stack direction="row" wrap="wrap" gap="2">
              {[{ label: "All", value: null }, ...projects].map(({ label, value }) => {
                const pressed = value === null ? !project.hasActive : project.isActive(value);
                return (
                  <Button
                    key={label}
                    onClick={() => (value === null ? project.clear() : project.set([value]))}
                    aria-pressed={pressed}
                    className={[
                      "filter-chip text-sm border rounded-md",
                      pressed ? "text-accent border-accent" : "text-muted",
                    ].join(" ")}
                  >
                    {label}
                  </Button>
                );
              })}
            </Stack>
          </Stack>
        )}
      </Sidebar>

      <Stack gap="4">
        {page.results.length > 0 ? (
          <List gap="0" className="article-list">
            {page.results.map((post) => (
              <ArticleRow key={post.slug} post={post} details />
            ))}
          </List>
        ) : (
          <Empty role="status" className="font-mono text-sm px-6 py-6">
            No posts match your filters.
          </Empty>
        )}

        {page.totalPages > 1 && (
          <Pagination
            currentPage={page.page}
            hasPrevious={page.hasPrevious}
            hasNext={page.hasNext}
            onPrevious={page.goPrevious}
            onNext={page.goNext}
            previousLabel="← Previous"
            nextLabel="Next →"
            currentLabel={`${page.page} / ${page.totalPages}`}
          />
        )}
      </Stack>
    </Section>
    </div>
  );
}
