# My Workstation: by Luara Silva

My portfolio and engineering journal, built with Astro 6, React 19 and MDX, deployed to Cloudflare.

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

## Two languages

English is at `/about`, Finnish at `/fi/about` (`src/lib/i18n/index.ts`). The pages are in `src/pages/[...lang]/`, and
each is built once per language.

- A text in the code: write it as `tr("My text")` and add its Finnish to `src/lib/i18n/fi.ts`.
- A post or project: its Finnish words are in the file with the same name in `src/content/fi/`.
- A link to a page of the site: `link("/services")` keeps the visitor's language.
- `pnpm test` and `pnpm build` stop when a text, a post or a project has no Finnish.
- The CV has two files, `public/cv/Luara_Silva_CV.pdf` and `Luara_Silva_CV_suomi.pdf`, and the same words are in the
  desk's `cv.js`: change them together.

## Automation (GitHub Actions)

`.github/workflows/ci.yml` (at the repository root):

- **Every pull request and push to `main`**: lint, typecheck, test, build.
- **Push to `main`** (or a manual run from the Actions tab): deploys the build that passed
  the checks to Cloudflare.

The deploy needs two repository secrets (Settings → Secrets and variables → Actions):
`CLOUDFLARE_API_TOKEN` (permission "Edit Cloudflare Workers") and `CLOUDFLARE_ACCOUNT_ID`.

`.github/dependabot.yml` opens weekly pull requests for dependency and GitHub Action
updates; CI checks each one before you merge it.

## The 3D desk (home page hero)

The home page opens on my desk in 3D: a page of its own, `src/pages/[...lang]/desk.astro` (at `/desk`), shown in a
frame. Its code is in `src/components/desk/`, built with the rest of the site (three.js is loaded only there,
after its loading screen is up):

- `config.js`: the settings and texts: the groups of projects in the box, the computer's apps, the song. `SHELVES` holds
  the groups (freelancing showcase, hackathon builds, featured projects) with three drives each, and the arrow on the box
  goes from one to the next. A drive opens a page of this site (`page`), a sample site in `public/desk/sites/<id>.html`,
  or a short note when the project is not ready to show (`text`).
- `desk-scene.js`: the scene; `desk-hud.js`: everything laid over it (music, computer, phone, quick tour);
  `games.js`, `sound.js`, `cv.js`, `loader.js`: the games, the generated sounds, the CV, the loading screen.
- The services poster has no prices: its tags (`TAGS` in `src/lib/plans.ts`) are pressed, and the starting price is added
  up with the same rules as on the services page.
- The notebook shows the same path as the about page (`src/lib/path.ts`). Its map (`map.webp`) is made from NASA's Blue
  Marble and Natural Earth, both in the public domain.
- The textures are in `src/assets/desk/`. The workshop light (`workshop.exr`) is a CC0 HDRI from Poly Haven,
  by way of `@pmndrs/assets`.
- The phone writes down what is said (the browser's speech-to-text) and emails the words with the contact
  form's Web3Forms key (`PUBLIC_WEB3FORMS_KEY`); without the key it opens the visitor's email app instead.

The pegboard behind the heroes, header and footer is the desk's own texture: `public/wall-sage.webp` by day (light theme)
and `public/wall-forest.webp` in the evening (dark theme), each with a `-plain` version without holes.

## Hero pictures and themes

- The hero shows still pictures of the desk (`public/desk/views/`), one set for the evening (dark theme) and one for
  the day (light theme). The 3D desk loads only after "Explore 3D Workstation". Words of the pictures and of the desk's
  tour: `src/lib/tour.ts`.
- The home page's sections are in `src/components/home/` and `src/components/portfolio/` (`/portfolio` now leads to the
  home page). Prices are in `src/lib/plans.ts` (the services page and the desk use the same ones). The objects in `public/desk/items/` are pictures taken from the 3D scene.
- On phones the desk loads smaller pictures (`PIC` and `PAGE` in `desk-scene.js`): about 95 MB of graphics memory, or
  55 MB after "Try again". If the poster, notes or prices change, take the pictures again.
