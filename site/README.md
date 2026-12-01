# Allyfolio marketing site

Static marketing site for [allyfolio.com](https://allyfolio.com), built with Astro 7 + Tailwind CSS v4 (via `@tailwindcss/vite`) and `@astrojs/sitemap`.

## Languages
Customer languages are **English** (`/`) and **German** (`/de`). Only these two appear in the language switcher (`src/components/LangSwitch.astro`), in hreflang alternates and in the sitemap. Simplified Chinese (`/zh`, `src/i18n/zh.ts`) is **internal only**: the pages stay online, but they are hidden from the switcher, carry `<meta name="robots" content="noindex">` (`src/layouts/Base.astro`) and have no hreflang alternates.

## Requirements
Node.js **22.22.0 or newer** (see `.nvmrc`; Astro 7 requires it).

## Run
```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs static site to dist/
npm run preview    # serve dist/ locally
npm run test:a11y  # axe-core check of every page (desktop + mobile); run after build
```
`test:a11y` needs a Playwright browser once: `npx playwright install chromium`.

## Add a blog post
Create `src/content/blog/<slug>.md` with frontmatter:
```md
---
title: "Post title"
description: "Meta description (~150 chars)"
pubDate: 2026-11-01
draft: false
---
```
It appears at `/blog/<slug>` and on `/blog` automatically. Use `##` headings and below (the title is the page's only h1).

## Deploy to Cloudflare Workers (static assets)
`wrangler.jsonc` deploys `./dist` as a Worker named `allyfolio` with static assets and a small `https-redirect.mjs` script (`run_worker_first`) that answers HTTP with a 301 to the same HTTPS URL. Unknown paths get `dist/404.html` (`not_found_handling: "404-page"`); `page.html` is served at clean URLs (`/pricing`). This does not change app.allyfolio.com (Caddy).

Workers Builds (Cloudflare dashboard → Workers → allyfolio → Settings → Build), repo = the monorepo:
- Root directory: `site`
- Build command: `npm ci && npm run build`
- Deploy command: `npx wrangler deploy`
- Build variables: `NODE_VERSION=22.22.0` (also pinned in `.node-version`; Astro needs Node ≥ 22.22), optionally `PUBLIC_APP_LIVE` / `PUBLIC_CHECKOUT_ENABLED` / `PUBLIC_APP_URL` / `PUBLIC_API_BASE`.

URLs: production builds default to `https://app.allyfolio.com` for both the dashboard links (`PUBLIC_APP_URL`) and the API (`PUBLIC_API_BASE`); `astro dev` defaults to `http://localhost:8787`. Set either variable to override; an explicitly empty `PUBLIC_API_BASE` means same origin. The app must allow the site in CORS: `SITE_ORIGINS=https://allyfolio.com,https://www.allyfolio.com`.

**Log in / Sign up / Dashboard** links in the header, mobile menu and footer are always rendered (and switch to “Dashboard” when the `af_logged_in` cookie is set). They do not use `PUBLIC_APP_LIVE`.

**Plan / checkout flags:** paid signup and checkout are **live by default** (`APP_LIVE` and `CHECKOUT_LIVE` in `src/lib/api.ts`), so pricing buttons and the free-scan CTA link to app signup (with `?plan=` / `?site=`). An unset Cloudflare `PUBLIC_CHECKOUT_ENABLED` no longer means “plans are not for sale”. Set `PUBLIC_CHECKOUT_ENABLED=false` at build time to keep accounts open but hide paid-plan CTAs; set `PUBLIC_APP_LIVE=false` to revert plan buttons, the free-scan CTA and status notices to pre-launch waitlist mode.

**Indexing:** `/waitlist-check-email` and `/waitlist-error` (all locales) carry `<meta name="robots" content="noindex, follow">` and are excluded from the sitemap (`astro.config.mjs`). Pass `noindex` to `Base.astro` for any other utility page.

**Resources (SEO content):** cornerstone guides live in `src/i18n/resources.ts` (per-locale HTML, rendered by `src/views/Resource.astro`) at `/eaa`, `/bfsg`, `/microenterprise-exemption`, `/who-is-affected`, `/en-301-549-wcag`, with a hub at `/resources`; `/features` is a real page (`src/views/Features.astro`). Each guide shows a “not legal advice” note, links to the free scan and pricing, related guides and the official sources (EUR-Lex, gesetze-im-internet.de, ETSI, W3C, Deque). Facts were checked against those sources in October 2026 – re-check them when EN 301 549 V4.1.1 is cited in the Official Journal. Remember that the EAA (Directive (EU) 2019/882) is not the Web Accessibility Directive (EU) 2016/2102 (public sector).

Custom domains (`allyfolio.com`, `www`) are attached in the dashboard. `wrangler.jsonc` deliberately declares no `routes`/custom domains, so `wrangler deploy` does not change them.

## Copy rules
Never claim the product makes sites "compliant", "certified" or guarantees anything. Always mention that automated testing finds roughly 57% of issues (Deque) and that manual review is needed. No overlay widgets. Mention the microenterprise exemption honestly.

## Open TODOs
Legal pages (terms, privacy, refund, imprint, DPA) live in `src/i18n/pages.ts`. Have them reviewed by a lawyer; the governing-law clause in Terms §12 is an open decision.
