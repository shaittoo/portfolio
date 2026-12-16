# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal portfolio site for Shaina Talisay (live at https://shainatalisay.vercel.app, deployed on Vercel). Next.js 16 App Router, React 19, Tailwind CSS 4, TypeScript.

## Commands

```bash
npm run dev     # next dev (http://localhost:3000)
npm run build   # next build
npm run start   # serve the production build
npm run lint    # eslint (next core-web-vitals + typescript)
```

There is no test suite. Verify changes with `npm run lint` and `npm run build` (the build also type-checks).

## Next.js rules

@AGENTS.md

`next.config.ts` turns on `cacheComponents` and `partialPrefetching`, so:

- Caching is opt-in via the `"use cache"` directive plus `cacheLife(...)` from `next/cache` (see `lib/github.ts`, `lib/calendly.ts`), not implicit fetch caching.
- Dynamic data such as `params` must be read inside a `<Suspense>` boundary. Pages stay synchronous and push the `await params` into an inner async component (see `app/projects/[slug]/page.tsx`). Follow that pattern for new dynamic routes.
- Route props are typed with the generated global `PageProps<"/route/[param]">`.

Tailwind is wired through Turbopack's `@tailwindcss/turbopack` loader for `*.css` in `next.config.ts`, not a PostCSS config. Theme tokens live in the `@theme inline` block of `app/globals.css`.

## Architecture

**Content is files, not a CMS.** Project and case-study pages are MDX with YAML frontmatter, read from disk at build time with `gray-matter`:

- `content/projects/*.mdx` → `lib/projects.ts` (`getAllProjects`, `getProject`; frontmatter fields: `title, summary, role, team, timeline, stack[], order, featured, cover, links, published`) → `app/projects/[slug]`.
- `content/case-studies/*.mdx` → `lib/posts.ts` → `app/case-studies/[slug]`. Only `.mdx` files are loaded, so the `.md` templates (`content/CASE_STUDY_TEMPLATE.md`, `content/case-studies/TEMPLATE.md`) are never rendered. Copy one and rename it to `.mdx` to start a new write-up.
- `components/Article.tsx` is the shared renderer for both. It uses `next-mdx-remote/rsc` with `blockJS: false` and exposes only `Gallery`, `ScrollShot`, `VisitSite`, `h2`, `h3` to MDX. A new component usable inside MDX must be added to `mdxComponents` there. `readMinutes()` in `lib/projects.ts` strips those component tags and `{/* */}` comments before counting words, so keep it in sync if you add one.
- Images referenced by content live under `public/images/...`.

**Homepage and site copy come from `data/`.** `data/portfolio.ts` holds the profile (name, email, Calendly and Spotify links, resume path, social links), experience and skills. `data/creative.ts`, `gear.ts`, `project82.ts`, `provinces.ts` and `skillIcons.ts` feed their matching pages and widgets. Some entries in `data/portfolio.ts` are marked `[TODO]` for the owner to write. `lib/site.ts` holds `SITE_URL` and `SITE_DESCRIPTION`, used by the sitemap, robots, canonical URLs and OG images (`app/sitemap.ts`, `robots.ts`, `opengraph-image.tsx`).

**Server integrations (all degrade gracefully when env vars are missing):**

| Piece | Env vars | Behaviour without them |
|---|---|---|
| `app/api/contact/route.ts` sends the contact form through Resend, validated by `lib/contact.ts`, with a honeypot field and a per-visitor hourly limit stored in Redis | `RESEND_API_KEY` (required); `CONTACT_TO`, `CONTACT_FROM` optional (default to the profile email and Resend's onboarding sender) | Without `RESEND_API_KEY` the route returns 503 and the form falls back to opening the visitor's mail app |
| `lib/redis.ts` is a minimal Upstash REST client (no npm package) | `UPSTASH_REDIS_REST_URL`/`_TOKEN`, or Vercel's `KV_REST_API_URL`/`_TOKEN` | `hasRedis` is false and callers skip rate limiting |
| `lib/calendly.ts` + `app/api/slots` read real open call slots | `CALENDLY_TOKEN` | `slots` is `null` and the form falls back to picking a day |
| `lib/github.ts` feeds `components/GitHubActivity.tsx` (cached hourly) | none required | n/a |

`.env*` is gitignored, so set these in `.env.local` for local runs and in Vercel for production.

**UI is a large set of flat, mostly bespoke components in `components/`** (scene/illustration pieces such as `CarWindow`, `TurtlePond`, `WorkTrip`, `Scenery`, plus section components assembled in `app/page.tsx`). `components/iso/` is a framework-free isometric SVG kit (`iso-kit.ts`, `iso.css`) with React wrappers in `iso/react`. Interactions include theme toggle, UI sounds (`lib/uiSound.ts`) and scroll reveals (`Reveal`, `InView`, `WordReveal`).

Path alias: `@/*` maps to the repo root (e.g. `@/lib/projects`).

## Repo housekeeping

- `skills-lock.json` pins the `landing-page-design` skill, but `.claude/` is gitignored, so the skill itself is only present locally, not in a fresh clone. `.impeccable/` holds design-tool context.
