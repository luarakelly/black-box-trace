import { useEffect } from "react";

import { List, Pagination, Section, Stack, Text, useFilter, usePagination, useSearch } from "@luarakelly/intrinsic-ui";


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
  allTags: string[];
};

const POSTS_PER_PAGE = 4;

export function BlogSection({ posts, allTags }: Props) {
  const search = useSearch({
    items: posts,
    keys: ["title", "description", "tags"],
  });

  const filter = useFilter({
    items: search.results,
    key: "tags",
    mode: "and",
  });

  const pagination = usePagination({
    items: filter.results,
    perPage: POSTS_PER_PAGE,
  });

  // back to page 1 whenever the search or tags change
  const { reset } = pagination;
  useEffect(() => {
    reset();
  }, [reset, search.query, filter.active]);

  return (
    // the columns come from global.css (.listing-columns): the filters as wide as the home page's articles
    <div className="listing-layout">
      <Section columns="var(--layout-cols)" gap="7" className="listing-columns">
      <h2 className="sr-only">Articles</h2>

      <Sidebar
        totalCount={filter.results.length}
        countLabel="article"
        search={{
          value: search.query,
          onChange: search.setQuery,
          placeholder: "Search articles...",
          label: "Search articles",
        }}
        allTags={allTags}
        activeTags={filter.active}
        onTagToggle={filter.toggle}
        onClearTags={filter.hasActive ? filter.clear : undefined}
      />

      <Stack gap="4">
        {pagination.paginated.length > 0 ? (
          <List gap="0" className="article-list">
            {pagination.paginated.map((post) => (
              <ArticleRow key={post.slug} post={post} details />
            ))}
          </List>
        ) : (
          <Text
            className="font-mono text-sm text-muted px-6"
          >
            No posts match your filters.
          </Text>
        )}

        {pagination.totalPages > 1 && (
          <Pagination
            currentPage={pagination.page}
            hasPrevious={pagination.hasPrevious}
            hasNext={pagination.hasNext}
            onPrevious={pagination.goPrevious}
            onNext={pagination.goNext}
            previousLabel="← Previous"
            nextLabel="Next →"
            currentLabel={`${pagination.page} / ${pagination.totalPages}`}
          />
        )}
      </Stack>
    </Section>
    </div>
  );
}
