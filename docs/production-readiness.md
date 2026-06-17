# AIBriefHQ Production Readiness

This checklist tracks the production hardening work.

## Completed in Code

- AIBriefHQ brand and app icon are wired into metadata and navigation.
- `AIBRIEFHQ_BASE_URL` is the primary base URL variable.
- `.env.example` documents production environment variables.
- `robots.ts` and `sitemap.ts` are generated from the configured base URL.
- Open Graph image generation is available at `/opengraph-image`.
- Starter `/privacy` and `/terms` pages exist.
- Admin review uses a cookie-based token login when `ADMIN_TOKEN` is configured.
- Local runtime data, `.next`, `node_modules`, and `.claude` are ignored by git.

## Still Requires External Setup

- Vercel project connection and production environment variables.
- Durable storage decision and credentials.
- Error monitoring account, such as Sentry.
- Analytics account, such as Vercel Analytics or Plausible.
- Legal review for privacy, terms, and source usage policy.

## Recommended Storage Direction

Use Supabase for first production release:

- Postgres tables for daily digests, review decisions, analyzer reports, and cron run logs.
- Supabase Storage bucket for landing page screenshots.
- Keep the current filesystem adapter for local development.
- Run `docs/supabase-schema.sql` before setting `AIBRIEFHQ_STORAGE=supabase`.
- Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only in the deployment environment.

## Launch Blockers

- Do not rely on local `data/` storage in serverless production.
- Do not share the `ADMIN_TOKEN`; rotate it after demos or contractor access.
- Do not publish generated summaries without source links and freshness context.
