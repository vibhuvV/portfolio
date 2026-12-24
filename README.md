# Vaibhav Verma — Portfolio & Blog

A personal portfolio and Markdown-powered engineering blog, built with React Router 7 in framework mode, React 19, TypeScript, Vite, and Tailwind CSS. It is built for static GitHub Pages hosting at **[vaibhavverma.dev](https://vaibhavverma.dev/)**.

## Why I built it

I wrote the original version by hand in January 2025 to learn how server-rendered React frameworks work. Remix’s model—routes with colocated loaders and components, now available in React Router framework mode—felt easier for me to reason about and gave me more room to make my own choices than Next.js. TanStack Start was still in development then; the degree of control and explicitness it offers is something I like about it. Later, I used AI assistance to revamp it as a light/dark editorial portfolio, with a featured project and a date-led writing index. The basic idea stayed the same: a portfolio I could maintain and a blog I could publish without writing HTML.

The site uses React Router’s server rendering **at build time**, not on every visitor request. Posts can be edited, but they only change when I publish a commit, so static site generation (SSG) fits: GitHub Pages serves prebuilt HTML with article content and metadata already in it, without a running server, database, or CMS. GitHub’s web Markdown editor and preview are the browser-based writing UI; there is no editor built into the portfolio.

## Run it locally

Use **Node.js 22** and **pnpm 10** to match CI. Run these from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open <http://localhost:5173/> (or use the URL Vite prints). The homepage is at `/` and the writing index is at `/blogs/` in both development and production.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts Vite and React Router in development mode. |
| `pnpm typecheck` | Generates route types, then runs TypeScript without emitting JS. |
| `pnpm build` | Builds the client and server bundles, prerenders the routes, and generates `build/client/sitemap.xml`. |
| `pnpm stage:pages` | Assembles the deployable artifact at `build/pages/` after a build. Leaves `build/client/` and `build/server/` in place. |
| `pnpm preview:pages` | Stages and serves the same artifact at <http://127.0.0.1:4173/>. Run `pnpm build` first. |
| `pnpm test:pages` | After a build, stages the artifact and checks routes, links, assets, and 404s over local HTTP. |
| `pnpm start` | Runs the local production **Node** server after a build. Use `/` for the home page. |

The normal dev, build, and deploy path does not require application secrets. The checked-in `Dockerfile` is unused by Pages and still expects an npm lockfile that this pnpm repository does not have.

## Write and publish a post

1. Add a file under [`app/blogs/`](app/blogs/), either locally or with GitHub’s **Add file → Create new file**. Use lowercase kebab-case, for example `ship-a-static-blog.md`. The filename is the public slug, so avoid renaming it after publication unless you plan for existing links.
2. Start with YAML front matter and follow it with Markdown:

   ```md
   ---
   title: "What I learned shipping a static blog"
   description: "How I got React Router prerendering to work on a GitHub Pages project site."
   datetime: "2026-01-15"
   ---

   Start with the problem you ran into and what you learned.

   ## What changed

   Use Markdown for headings, lists, links, and fenced code blocks.
   ```

   The page already renders the title as an `h1`, so start body sections with `##`. Keep `datetime` quoted in `YYYY-MM-DD` format. The `description` is used for both the post preview and its page metadata.
3. Preview the Markdown in GitHub or open `/blogs/ship-a-static-blog` locally. GitHub’s preview is useful for prose, but it does not render the site’s custom styling or reproduce its routing.
4. Commit and push or merge into `main`. A successful [Pages workflow](https://github.com/vibhuvV/portfolio/actions) publishes the post, updates the blog index, and regenerates the [sitemap](https://vaibhavverma.dev/sitemap.xml). The new page in this example would be `/blogs/ship-a-static-blog/`. Do not commit `build/`.

**Optional AI drafting:** The [weekly GitHub Actions workflow](scripts/blog-draft/README.md) opens a PR for human review. [`workflows/`](workflows/README.md) documents the separate n8n workflow.

## How the code fits together

| Where | What to look for |
| --- | --- |
| [`app/routes.ts`](app/routes.ts) | Route map: `/` is the portfolio, `/blogs` is the index, and `/blogs/:blogId` is an article. These are router-relative paths. |
| [`app/routes/home.tsx`](app/routes/home.tsx), [`app/lib/constants.tsx`](app/lib/constants.tsx) | The portfolio layout and its editable content: current work, selected projects, experience, skills, résumé, and contact links. The featured project is the portfolio itself, with links to its write-up and source. The home loader requests the three latest posts. |
| [`app/lib/utils.server.ts`](app/lib/utils.server.ts), [`app/lib/services.server.ts`](app/lib/services.server.ts) | Server-side filesystem access and front-matter parsing. The dated list feeds the home and blog index; the detail loader reads the file for its slug and estimates reading time. These functions do not run in the visitor’s browser. |
| [`app/routes/blogs/`](app/routes/blogs), [`app/components/MarkdownParser.tsx`](app/components/MarkdownParser.tsx), [`app/components/CodeBlock.tsx`](app/components/CodeBlock.tsx) | Blog layout, list, and article page. `react-markdown` renders the body and a custom Prism renderer highlights supported fenced languages and adds a copy button. |
| [`app/root.tsx`](app/root.tsx), [`app/styles/app.css`](app/styles/app.css) | Document shell and shared styles: a neutral surface, Helvetica Neue, one blue accent, and an editorial grid. CSS follows the OS theme by default; a small head script restores a saved Light or Dark choice before paint. |
| [`app/lib/seo.ts`](app/lib/seo.ts), [`scripts/generate-sitemap.mjs`](scripts/generate-sitemap.mjs) | Canonical URLs, search and social metadata, profile and article structured data, and generated sitemap and robots files. Public URLs are derived from [`pages.config.json`](pages.config.json). |

On a production build, [`react-router.config.ts`](react-router.config.ts) discovers the Markdown slugs and tells React Router to prerender the home page, index, and every article. React Router runs their loaders, writes HTML and route data, and ships client JS for interactions and in-app navigation. [`scripts/generate-sitemap.mjs`](scripts/generate-sitemap.mjs) runs afterward. Committing a post is all it takes to add a route; no route registration is needed.

## How Pages serves it

[`.github/workflows/build-deploy.yml`](.github/workflows/build-deploy.yml) deploys pushes to `main` or manual runs from `main`. After a frozen install and build, the workflow runs the Pages tests against `build/pages/`. That artifact contains the root-level prerendered HTML, route data, assets, sitemap, robots file, and standalone [`404.html`](404.html). The workflow verifies that GitHub Pages is configured for the origin in [`pages.config.json`](pages.config.json) before uploading the artifact.

Use root-relative URLs such as `/blogs/<slug>` for internal Markdown links. The renderer uses React Router links for routes on this site. Writing navigation uses native view transitions in supporting browsers and respects reduced-motion preferences.

### First deployment to vaibhavverma.dev

1. Verify the domain in your GitHub account’s Pages settings. Then add `vaibhavverma.dev` under **Settings → Pages → Custom domain** in this repository. Keep **GitHub Actions** as the publishing source. The repository doesn’t need a `CNAME` file for this workflow.
2. Replace the apex parking records with the GitHub Pages DNS records from [GitHub’s custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain). When the DNS check and certificate are ready, enable **Enforce HTTPS**.
3. Deploy from `main`. Check the new homepage and an article, then test the corresponding old `github.io` URLs for redirects. Submit [the new sitemap](https://vaibhavverma.dev/sitemap.xml) in Google Search Console after the new hostname serves the site.

If something breaks after a deploy:

- **HTML loads but CSS/JS is missing:** Check that Pages serves the configured custom domain and that the asset is present in the uploaded artifact.
- **A direct post URL 404s:** Check the Markdown filename, the prerender log, and the presence of `blogs/<slug>/index.html` in the uploaded artifact.
- **A direct link works but clicking in-app fails:** Inspect the requested `.data` or asset URL. A working Node preview does not prove the same URL is served by Pages.
