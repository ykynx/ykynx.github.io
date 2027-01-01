# Personal Universe

A private-owned personal website and Control Center. The public site is a fully static Next.js export designed for GitHub Pages; the private admin, database, authentication, media storage, analytics and monitoring run on Supabase.

- Public site: https://ykynx.github.io/
- Repository: `ykynx/ykynx.github.io`
- Private Control Center: `/admin/login` → `/admin/dashboard`

## What is included

### Public website (static)

- Editorial dark identity with a custom orbital wordmark, generated favicon and Open Graph image
- Full-width muted background video in the hero with a dark readability overlay and artwork fallback when no video is present
- Ten interface languages (English, Arabic with full RTL layout, French, Spanish, German, Russian, Japanese, Korean, Simplified Chinese and Turkish) with a language switcher in the header that remembers the visitor's choice; content written in the admin falls back to English
- First-visit Enter screen that starts an uploaded song playlist, plays the tracks in order and loops, keeps playing across pages and exposes visible pause and mute controls
- Media files dropped into `assets/` (any file name) are synced to `public/assets/` on build and picked up automatically for the hero video and music playlist; uploaded videos are transcoded to a lighter 720p/30fps MP4 when ffmpeg is available, and the site keeps working when the folder is empty
- `/`, `/about`, `/projects`, `/projects/[slug]`, `/creative`, `/journal`, `/journal/[slug]`, `/contact`, `/404`
- Desktop Pet as the only supplied project, with empty description, status, technologies, links, images and category. Nothing is invented.
- The exact supplied social profiles: GitHub, YouTube, Twitch, Instagram, Discord and TikTok
- Editable goals on `/about`; hidden until the owner writes and publishes them
- Contact form stored privately in Supabase
- Markdown journal, creative experiments, page metadata, canonical URLs, Open Graph image, sitemap, robots, manifest and semantic HTML
- New detail slugs work before a rebuild through the static `404.html` route fallback

### Private Control Center (Supabase)

- `/admin/dashboard` — the Overview dashboard with real KPIs, traffic chart, traffic sources, popular pages, system status, recent changes, recent admin activity and working quick actions
- Sidebar: Overview, Analytics, Monitoring, Projects, Goals, Content, Security, Settings
- Analytics: traffic, realtime visitors, source, page, geography, device and browser breakdowns
- Monitoring: Core Web Vitals, uptime, error tracking, database and storage statistics
- Projects: full CRUD, images to Supabase Storage, technologies, links, category, featured, published, sort order
- Goals: full CRUD, categories, publish/hide, manual reorder
- Content: journal CRUD with drafts and publish/unpublish, creative works, social links, contact messages, personal information
- Security: password change, sign out everywhere, login history, security events
- Activity log and application-level JSON content backups
- Website settings: metadata, homepage copy, section visibility, deployment status and rebuild trigger

## Architecture separation

| Concern | Runs on | Notes |
| --- | --- | --- |
| Public HTML, CSS, JS, 3D, images | GitHub Pages | Static export from `next build` → `out/` |
| Admin UI | GitHub Pages | Static client app at `/admin/*` |
| Authentication and authorization | Supabase Auth + Postgres RLS | The UI gate is convenience; RLS is the enforcement |
| Database | Supabase Postgres | Public reads are limited to published content |
| Image uploads | Supabase Storage | Public `media` bucket; authenticated owner writes |
| Analytics | Supabase | Privacy-conscious first-party page views, sessions, Web Vitals |
| Uptime monitoring | Supabase `pg_cron` + `pg_net` | External HTTP check every five minutes |
| Build and deploy | GitHub Actions | Automatic rebuild every 15 minutes, on push and on dispatch |

There are **no Next.js API routes, server actions or server runtime in production**. Nothing privileged runs on GitHub Pages. The only key shipped to the browser is the Supabase **anon** key, which is designed to be public; every table is protected by row-level security. Never add a Supabase service-role key to this repository or to GitHub Pages.

## First-time setup

### 1. Create the Supabase backend

1. Create a Supabase project.
2. Open **SQL Editor** and run the complete contents of [`supabase/schema.sql`](supabase/schema.sql).
   This creates tables, indexes, RLS policies, storage policies, the public analytics RPC, admin RPCs and the five-minute uptime cron job.
3. Open **Authentication → Users → Add user**, create the owner with a strong password, and confirm the user.
4. Open **Authentication → Sign In / Providers** and disable public sign-ups. Only the owner account should exist.
5. Optionally copy the project URL and **anon** public key from **Project Settings → API**.

Dependencies in step 2: `pg_cron` and `pg_net` must be available in the Supabase project. They are available on Supabase Postgres; the schema enables them at the top.

### 2. Configure GitHub

Add these **repository secrets** in `ykynx/ykynx.github.io` → Settings → Secrets and variables → Actions:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon public key

Then open **Settings → Pages** and set **Source** to **GitHub Actions**.

The workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds the static export and deploys `out/` to https://ykynx.github.io/.

The repository is a GitHub user site (`ykynx.github.io`), so it is served from the domain root and no `basePath` is needed. For a project-site deployment under a subpath, set `NEXT_PUBLIC_BASE_PATH` at build time.

### 3. Sign in

Open https://ykynx.github.io/admin/login and sign in with the Supabase Auth user created above. No default or hard-coded credentials exist.

The seeded owner name is **Yanis**. The wordmark, hero title, metadata and footer are generated from that field; change it any time in **Content → Personal information**.

For an existing Supabase database, run [`supabase/update-existing-profiles.sql`](supabase/update-existing-profiles.sql) in SQL Editor. It adds any missing social profiles and changes the old **Your Name** placeholder to **Yanis** only when the value is still unchanged, preserving custom names. The scheduled site rebuild publishes the updated content within 15 minutes.

## Publishing model

The public site is static. The admin writes to Supabase immediately, while public pages read Supabase at build time.

1. GitHub Actions rebuilds and deploys **every 15 minutes** on a schedule.
2. It also rebuilds on every push to `main` and on `repository_dispatch` event `site-rebuild`.
3. A newly published project or journal entry also works immediately at `/projects/<slug>/` or `/journal/<slug>/` through `404.html` and the browser Supabase lookup — no rebuild needed for direct links.
4. For an instant full update, use **Settings → Rebuild public site**. This calls the optional Supabase Edge Function below.

### Optional instant rebuild Edge Function

The function is in [`supabase/functions/trigger-rebuild/index.ts`](supabase/functions/trigger-rebuild/index.ts).

1. Create a fine-grained GitHub token for `ykynx/ykynx.github.io` with **Actions: read and write** and **Contents: read**.
2. Set the Supabase Edge Function secret `GITHUB_TOKEN` to that token. Optionally set `ADMIN_EMAIL` to the owner email to restrict the function to that account.
3. Deploy the function:

```bash
supabase functions deploy trigger-rebuild
```

If the function is not deployed, the Settings page explains the failure and the scheduled workflow still publishes the site within 15 minutes.

## Local development

```bash
npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Production build (static export to `out/`):

```bash
npm run build
```

Without Supabase environment variables the build still succeeds: the public site uses the supplied Desktop Pet and social profiles, and `/admin/login` explains how to connect Supabase.

## Data and monitoring notes

- **Visitors** are distinct first-party visitor IDs stored in `localStorage`.
- **Sessions** reset after 30 minutes of inactivity and are stored in `sessionStorage`.
- **Page views** are one row per public page load.
- **Geo** uses a coarse country header from the proxy when present. If none is sent, the value is `Unknown`. No IP address is stored for analytics.
- **Realtime** means distinct visitors with a page view in the last five minutes.
- **Core Web Vitals** come only from real browser reports (`FCP`, `LCP`, `INP`, `CLS`, `TTFB`). The performance page shows p75 values and says so when no samples exist.
- **Uptime** is an external HTTP request to the canonical public URL every five minutes via `pg_cron` → `pg_net` → `uptime_samples`. Because `pg_net` sends after the calling transaction commits, the queue job and the collect job (one minute later) are separate transactions; **Run check now** queues and then collects in fresh RPC calls. No samples means the schema or extensions are not installed; it is never replaced with fake values.
- **Errors** come from public error boundaries and admin RPC/API failures. The error page can mark events resolved, reopen or delete them.
- **Database** statistics are returned by `admin_database_stats()` and require authentication.
- **Backups** are application-level JSON snapshots of editable content (`site_settings`, projects, goals, social links, journal posts, creative works). Full database backups, PITR and infrastructure monitoring are Supabase-plan features shown in the Supabase dashboard.
- **Security**: password changes and global sign-out use Supabase Auth. Sign-in successes and failures from the admin login form are recorded in `login_events`; Supabase Auth itself rate-limits and logs every authentication attempt at the provider level.

## Security model

- Admin routes are client-gated and redirect unauthenticated visitors to `/admin/login`.
- Real enforcement is server-side in Postgres RLS: anonymous users can only read published public content and insert contact messages, analytics events, Web Vitals and client errors.
- Only authenticated users can read or mutate admin data.
- Admin-only aggregate functions (`admin_analytics_summary`, `admin_realtime`, `admin_vitals_summary`, `admin_database_stats`) check `auth.uid()` and are revoked from `anon`.
- Uploaded images go to the public `media` bucket; writes and deletes require authentication.
- The UI never reads a service-role key. None is configured in the frontend.

## Verification checklist

- `npm run build` outputs static files to `out/` and does not require a Node server
- `/projects/desktop-pet/` exists in the export
- `/admin/dashboard` renders the Control Center; `/admin` redirects there
- `/404/` and GitHub Pages `404.html` are present
- `out/sitemap.xml`, `out/robots.txt` and `out/manifest.webmanifest` exist
- Direct navigation works because `trailingSlash: true` writes each route to its own `index.html`
- Social links point to the exact supplied GitHub, YouTube and Twitch URLs
- No goals exist in the seed data, so the public Goals section stays hidden until the owner creates and publishes one
