# Mursu Lab

Engineering journal and portfolio, built with Astro 6, React 19 and MDX, deployed to Cloudflare.

Layout components come from [intrinsic-ui](https://github.com/luarakelly/intrinsic-ui)
([docs](https://luarakelly.github.io/intrinsic-ui/)), installed from its GitHub Releases. To
upgrade, change the version in the `@luarakelly/intrinsic-ui` URL in `package.json` and run
`pnpm install`.

## Requirements

- Node.js **22.12 or newer** (CI uses Node 24)
- pnpm 10 (the exact version is pinned in `package.json` → `packageManager`)

## Commands

Run from `app/`:

| Command          | What it does                                             |
| :--------------- | :------------------------------------------------------- |
| `pnpm install`   | Install dependencies                                     |
| `pnpm dev`       | Dev server at `localhost:4321`                           |
| `pnpm build`     | Build the static site to `dist/`                         |
| `pnpm preview`   | Preview the built site                                   |
| `pnpm lint`      | ESLint (TypeScript + React hooks rules)                  |
| `pnpm typecheck` | `astro check`: types in `.ts`, `.tsx` and `.astro` files |
| `pnpm test`      | Unit tests (Vitest + Testing Library)                    |
| `pnpm check`     | All of the above, the same checks CI runs                |

## Content

- Blog posts: `src/content/blog/*.mdx`. Set `draft: true` to keep a post off the site.
- Projects: `src/content/projects/*.mdx`. Status `active` or `in-progress` counts as "in progress".
- Project progress on the landing page: a step is done when a published post has
  `project: <project file name>` and `stepId: <step id>`.
- Use `##` for section headings inside a post; the page already has the post title as its `<h1>`.

## Automation (GitHub Actions)

`.github/workflows/ci.yml` (at the repository root):

- **Every pull request and push to `main`**: lint, typecheck, test, build.
- **Push to `main`** (or a manual run from the Actions tab): deploys the build that passed
  the checks to Cloudflare.

The deploy needs two repository secrets (Settings → Secrets and variables → Actions):
`CLOUDFLARE_API_TOKEN` (permission "Edit Cloudflare Workers") and `CLOUDFLARE_ACCOUNT_ID`.

`.github/dependabot.yml` opens weekly pull requests for dependency and GitHub Action
updates; CI checks each one before you merge it.

## Home page 3D scene

The animated intro on the home page (`src/components/home/hero/`) uses three.js, loaded only on the
home page and only in the browser. The character is `public/hero/avatar.glb`: the "Michelle" model
from the three.js examples (a Mixamo character), with its animation removed and its geometry and
textures compressed. It is animated in code (walk, wave, sit, type) by aiming its bones, so any
Mixamo-rigged `.glb` can replace it.

`pinned.ts` lists your pinned GitHub repos in the scene's terminal when `GITHUB_TOKEN` is set at
build time (a fine-grained token with public read access). Without it, the scene shows your most
recently pushed public repos instead.
