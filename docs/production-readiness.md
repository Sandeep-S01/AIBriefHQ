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
- Daily and manual update runs are logged and exposed through `/api/cron/status`.
- Optional Reddit and official docs sources are wired behind `ENABLE_REDDIT_SOURCE` and `ENABLE_DOCS_SOURCE`.
- First-party telemetry records report creation, prompt copies, and report exports without storing raw URLs, tokens, or pasted content.
- Supabase storage supports daily digests, review decisions, analyzer reports, cron run logs, and telemetry events.
- Local runtime data, `.next`, `node_modules`, and `.claude` are ignored by git.

## Still Requires External Setup

- Vercel project connection and production environment variables.
- Supabase project credentials and schema migration if using durable storage.
- Error monitoring account, such as Sentry, if hosted error alerts are required.
- Analytics account, such as Vercel Analytics or Plausible, if hosted traffic dashboards are required.
- Legal review for privacy, terms, and source usage policy.

## Recommended Storage Direction

Use Supabase for first production release:

- Postgres tables for daily digests, review decisions, analyzer reports, cron run logs, and telemetry events.
- Supabase Storage bucket for landing page screenshots.
- Keep the current filesystem adapter for local development.
- Run `docs/supabase-schema.sql` before setting `AIBRIEFHQ_STORAGE=supabase`.
- Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only in the deployment environment.

## Monitoring

- `/api/cron/status` returns the latest `daily-update` and `manual-update` run status.
- Product events are written through `/api/telemetry`.
- Current tracked events: `landing_analysis_created`, `prompt_copied`, `report_markdown_copied`, and `report_markdown_downloaded`.
- Add hosted analytics or Sentry when you want dashboards, alerting, release tracking, and user/session analytics outside the app database.

## Launch Blockers

- Do not rely on local `data/` storage in serverless production.
- Do not share the `ADMIN_TOKEN`; rotate it after demos or contractor access.
- Do not publish generated summaries without source links and freshness context.
