// Build-time fetch of your pinned GitHub repos (pinned items are only in the GraphQL API,
// which needs a token). Add GITHUB_TOKEN to .env: a fine-grained token with public read access is enough.
export type PinnedRepo = { name: string; description: string | null; url: string; language: string | null; pushedAt: string };

export async function getPinnedRepos(user: string, token = import.meta.env.GITHUB_TOKEN): Promise<PinnedRepo[]> {
  if (!token) return []; // the scene then falls back to your most recently pushed public repos
  const query = `query($login: String!) { user(login: $login) { pinnedItems(first: 6, types: REPOSITORY) { nodes {
    ... on Repository { name description url pushedAt primaryLanguage { name } } } } } }`;
  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { login: user } }),
    });
    const json = await res.json();
    return (json.data?.user?.pinnedItems?.nodes ?? []).map((r: any) => ({
      name: r.name, description: r.description, url: r.url, language: r.primaryLanguage?.name ?? null, pushedAt: r.pushedAt,
    }));
  } catch {
    return [];
  }
}
