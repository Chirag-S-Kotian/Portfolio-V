# Portfolio

A personal portfolio for a cloud, DevSecOps and infrastructure engineer, drawn as a harbour: a
crane lowers the portrait, a ship carries the skills, and projects sit behind container doors.
Every text, picture, link and section comes from a private admin; nothing is edited in code.

| Day | Night |
|---|---|
| ![Home page, day](docs/screenshots/day.jpg) | ![Home page, night](docs/screenshots/night.jpg) |

| Projects | On a phone |
|---|---|
| ![Project containers](docs/screenshots/projects.jpg) | <img src="docs/screenshots/phone.jpg" alt="Home page on a phone" width="260"> |

## What it does

- Day and night themes; the switch spreads across the page from the button.
- Skills used in a project are buttons that filter the project list.
- Services flip over, work experience sits in cards with company logos, education follows a route,
  certificates link to their proof.
- Searchable list of GitHub repositories, résumé preview and download.
- Scroll and hover motion in the harbour style, and a back-to-top button that shows how far you have read.
- A section bar that marks where you are, and pages that fade into each other.
- An original cartoon cloud hero that flies across as you scroll; the admin names or hides it.
- Per-page titles, canonical addresses, sitemap, share picture and structured data.
- Works without JavaScript and with reduced motion; a button stops the animation.

A section with nothing in it is not shown.

## How it fits together

```mermaid
flowchart LR
  V[Visitor] -->|pages| S[This site<br/>Next.js, cached pages]
  V -->|pictures, video, PDF| A
  O[Owner] -->|password or passkey| A[Admin<br/>Cloudflare Worker, D1, R2]
  S -->|content, at most 5 minutes old| A
  A -->|refresh on save| S
```

The site asks the admin for one JSON document and checks its shape
([content-schema.ts](src/lib/content-schema.ts)) before using it. If the admin cannot be reached,
the running site keeps its last good pages.

## Quick start

Node 24.

```bash
npm ci
```

```bash
npm run dev:local
```

`dev:local` needs no admin and no settings: it serves the committed copy of the content
(`src/data/content.snapshot.json`) and the files in `public/media` from your own machine. Open
<http://localhost:3000>. To try other content, point `CONTENT_FILE` at a JSON file of the same shape.
Pictures uploaded in the live admin but not kept in `public/media` show as missing.

To work against a real admin, put the variables below in `.env.local` and run `npm run dev`.

## Settings

Set these where the site is built and run. Never commit them.

| Variable | What it is |
|---|---|
| `SITE_URL` | this site's public origin |
| `CONTENT_API_URL` | the admin's `/api/public/v1/content` |
| `MEDIA_BASE_URL` | public address of the media files |
| `REVALIDATE_SECRET` | same value as the admin's; lets a save refresh the site |

The build stops with a clear message when one of the first three is missing.

## Commands

| Command | Does |
|---|---|
| `npm run dev:local` | development server with the committed content |
| `npm run dev` | development server against your `.env.local` |
| `npm run build` | lint, type check, production build |
| `npm start` | serve the build |
| `npm run lint` | lint the site and its tests |
| `npm run snapshot` | refresh the committed copy of the content from `CONTENT_API_URL` |

## Folder map

| Path | What it is |
|---|---|
| `src/app` | pages, metadata, sitemap, robots, share picture, refresh endpoint |
| `src/app/globals.css` | every colour (day and night), the harbour scene and all motion |
| `src/components/site` | hero, navigation, skills, project filter, flip cards, route |
| `src/lib` | content loading and its schema, per-page search settings |
| `src/data` | the content snapshot and the blog reader |
| `public` | résumé, icons and the files the admin's tests seed from |
| `e2e` | browser tests, run on your own machine |

Blog posts are the one thing not in the admin: add `.mdx` files to a `content/` folder.

## Testing

CI runs lint, type check, static analysis, secret and dependency checks and a production build.
Browser tests are **not** run in CI; run them before pushing.

The complete check builds this site against a local copy of the admin and runs every browser test.
From the admin repository, next to this one:

```bash
E2E_SITE_URL=http://localhost:3999 E2E_AFTER=scripts/e2e-site.sh CHROME_PATH=/usr/bin/chromium MEDIA_DIR=../ptf/public SITE_DIR="$PWD/../ptf" scripts/e2e.sh
```

`CHROME_PATH` is your Chromium; `ADMIN_URL` and `ADMIN_SESSION` are set by that script for the two
tests that need a live admin (they are skipped otherwise).

## Deploy

The host builds and deploys `main`. When the content shape changes, deploy the **admin first**, then
this site. Undo a bad release by promoting the previous deployment in the host's dashboard.

The admin calls `POST /api/revalidate` after each save. An hourly workflow checks the live site,
its content and one file, and GitHub emails when it fails (set the repository variables
`PUBLIC_SITE_URL`, `CONTENT_API_URL` and `MEDIA_BASE_URL`).

## Security

| Protection | Detail |
|---|---|
| Admin text | Markdown without raw HTML; links limited to `https:`, `mailto:`, `/path` and `#section` |
| Content-Security-Policy | production only; no frames of this site, no plugins, media only from `MEDIA_BASE_URL` |
| Other headers | HSTS, `nosniff`, `X-Frame-Options`, referrer and permissions policy |
| Refresh endpoint | needs the shared secret, compared in constant time |
| Secrets | environment variables only; `.env*` is ignored by git |

The policy allows inline scripts, because cached pages cannot carry a per-request nonce. The defence
against injected script is that admin text is never rendered as HTML.

## When something is wrong

| You see | Do |
|---|---|
| `SITE_URL is required` (or another variable) | set it, or use `npm run dev:local` |
| The build says the content cannot be read | the admin and the site disagree on the shape; deploy the admin first |
| A change in the admin does not show | wait 5 minutes, then check `REVALIDATE_SECRET` matches on both sides |
| Pictures or video missing | check `MEDIA_BASE_URL`; the policy blocks any other address for video and PDF |
| Repository list replaced by a link | GitHub refused or limited the request; it retries within the hour |
