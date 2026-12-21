import { Empty, List, Pagination, Section, Stack, Text, step, useHookCollection } from "@luarakelly/intrinsic-ui";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { ArticleRow } from "../shell/article-row/ArticleRow";

type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: number;
};

type Props = {
  posts: Post[];
};

const POSTS_PER_PAGE = 4;

export function BlogSection({ posts }: Props) {
  // search, then tags (a post needs every chosen tag), then pages; any change goes back to page 1
  const list = useHookCollection(posts, {
    search: step.search({ keys: ["title", "description", "tags"] }),
    tags: step.filter({ key: "tags", mode: "and" }),
    page: step.paginate({ perPage: POSTS_PER_PAGE }),
  });
  const { search, tags, page } = list;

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
      />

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
