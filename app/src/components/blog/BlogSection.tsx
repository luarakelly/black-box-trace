import { useEffect, useRef, useState } from "react";

import { Button, Dropdown, Empty, List, Pagination, Section, Stack, Text, step, useHookCollection } from "@luarakelly/intrinsic-ui";
import { Check, ChevronDown } from "lucide-react";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { PostIt } from "../home/PostIt";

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
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const chooseProject = (value: string | null) => {
    if (value === null) project.clear();
    else project.set([value]);
    setProjectMenuOpen(false);
  };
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

      {/* on paper, like the notes: the labels on tape, the tags as paper tiles */}
      <Sidebar
        paper
        tagsLabel="Tags"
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
        {/* PROJECT: added to the sidebar as its children; one button that opens the list of projects */}
        {projects.length > 0 && (
          <Stack gap="2">
            <Text id="project-filter-label" className="tape text-xs">Project</Text>
            <Dropdown
              open={projectMenuOpen}
              onOpenChange={setProjectMenuOpen}
              className="project-filter"
              contentClassName="project-filter-menu"
              trigger={
                <Button
                  aria-haspopup="menu"
                  aria-expanded={projectMenuOpen}
                  aria-labelledby="project-filter-label project-filter-value"
                  className={[
                    "filter-chip project-filter-button text-sm border rounded-md gap-2",
                    project.hasActive ? "text-accent border-accent" : "text-muted",
                  ].join(" ")}
                >
                  <span id="project-filter-value">
                    {projects.find((p) => p.value === activeProject)?.label ?? "All projects"}
                  </span>
                  <ChevronDown size={16} aria-hidden="true" className="filters-chevron" />
                </Button>
              }
              content={
                <Stack gap="1" className="project-filter-list border rounded-md p-1">
                  {[{ label: "All projects", value: null }, ...projects].map(({ label, value }) => {
                    const checked = value === null ? !project.hasActive : project.isActive(value);
                    return (
                      <Button
                        key={label}
                        role="menuitemradio"
                        aria-checked={checked}
                        onClick={() => chooseProject(value)}
                        className={["project-filter-option text-sm gap-2", checked ? "text-accent" : ""].join(" ")}
                      >
                        <Check size={14} aria-hidden="true" style={{ visibility: checked ? "visible" : "hidden" }} />
                        {label}
                      </Button>
                    );
                  })}
                </Stack>
              }
            />
          </Stack>
        )}
      </Sidebar>

      <Stack gap="4">
        {page.results.length > 0 ? (
          // each article on a sticky note, as on the home page: the date, the read time and the title
          <List gap="4" className="postits blog-notes">
            {page.results.map((post) => (
              <PostIt key={post.slug} post={post} />
            ))}
          </List>
        ) : (
          <Empty role="status" className="font-mono text-sm px-6 py-6">
            No posts match your filters.
          </Empty>
        )}

        {page.totalPages > 1 && (
          <Pagination
            className="pager"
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
