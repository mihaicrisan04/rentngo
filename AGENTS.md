# RentNGo

Check Linear before starting or resuming planned work. Use [working-with-plans](.agents/skills/working-with-plans/SKILL.md) for plans. Consult `PRD.md` for affected scope or tracked items and update it only for durable product or business changes.

- Public routes use `app/[locale]/` (Romanian default, English supported). Admin routes have no locale prefix. Keep both message files in sync.
- Protect customer data and enforce access on the server. Recompute booking and transfer prices there using `lib/pricing/`.
- Before Convex edits follow [working-with-convex](.agents/skills/working-with-convex/SKILL.md). Leave `convex/_generated/` and `.next/` to their generators.
- Use `XxxProps` interfaces and CVA for component variants.

## Run and verify

Bun runs scripts, Node runs Next and Convex. Avoid `--bun`. Use `bun install` and `mise dev` (frontend and Convex). Run focused tests, `mise run typecheck` (authoritative), `mise run check` for the full suite and `mise build` for production builds.

Use mise for secret-dependent commands. Install `2password` with `bun add -g 2password` and use `op` with desktop auth or an Agents-macbook service account. `scripts/with-secrets.sh` injects references for dev/build/start. Without 2password or with `NO_1PASSWORD=1` those commands depend on local configuration. Deployment tasks supply their own references. Keep secret and env files closed.

Verify visible changes on desktop and mobile, both locales for localized changes. Use `use-my-computer` with T3 preview for the app and Aside for signed-in dashboards. Check resulting state and leave captures uncommitted in `.agents/artifacts/`.

## Delivery

Feature branches go through `develop` to `main`. Never push directly to protected branches. Use Conventional Commits for commits and PR titles. Leave versions, the release manifest and generated changelog sections to release-please.

Push or deploy only on request. A direct request authorizes the named target. Use `mise run vercel -- <args>` for the rngo-ro team. `mise run deploy:dev` publishes origin/develop to dev.rngo.ro, `mise run deploy:prod` publishes origin/main to rngo.ro and `mise run convex:deploy-dev` updates develop functions.

Keep shared guidance in AGENTS.md and portable skills under `.agents/skills/`. Keep tool adapters separate.

<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
