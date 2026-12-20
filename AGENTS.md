# Repository Guide

RentNGo is a Romanian and English car-rental and VIP-transfer platform built with Next.js 16, React 19, Convex, and Clerk.

## Start Here

- Read this file before changing code. Read `PRD.md` only when the task affects product scope or an item tracked there.
- Inspect the existing implementation and nearby tests before proposing a new abstraction.
- Never read `.env*`, credentials, or secret files, except the committed `.env.tpl` and `.env.example`. Ask for a value if one is required.
- Do not manually edit generated files under `convex/_generated/` or `.next/`; use the owning generator when an update is required.
- Keep unrelated user changes intact. Do not use destructive Git commands.

## Commands

The project uses Bun as package manager and script runner while Node remains the runtime. `mise` pins both tools; commands live in `package.json` and mise tasks delegate to them.

```bash
bun install                 # install dependencies
mise dev                    # frontend + Convex development
mise lint                   # oxlint
mise run typecheck          # authoritative TypeScript check
mise test                   # unit tests
mise run check              # lint + format check + typecheck + tests
mise build                  # production build
mise run vercel -- <args>   # Vercel CLI on the rngo-ro team
mise run deploy:dev         # deploy origin/develop and point dev.rngo.ro at it
mise run deploy:prod        # deploy origin/main to rngo.ro (asks first)
mise run convex:deploy-dev  # push Convex functions to the develop deployment
```

Secrets come from 1Password through the `2password` CLI (`bun add -g 2password`, needs the `op` CLI plus a 2password service account with access to the `Agents-macbook` vault, or desktop auth). `.env.tpl` holds the app's `op://` references, which `scripts/with-secrets.sh` injects into `dev`, `build` and `start`; the `vercel`, `deploy:*` and `convex:*-dev` tasks carry their own references in `mise.toml`. `.env.local` keeps only the non-secret values listed in `.env.example`. Without 2password, or with `NO_1PASSWORD=1`, `dev`, `build` and `start` run without injection and the secrets must be in `.env.local`. Use the mise tasks rather than the bare `bun run` scripts whenever a command needs a secret. Do not pass `--bun` to Next.js or Convex commands.

Run the narrowest relevant check while iterating, then the broader checks affected by the change. Report which checks ran and any pre-existing failures. User-visible frontend changes require desktop and mobile browser verification when browser tooling is available.

## Browser Verification

- Use the global `use-my-computer` skill for browser automation and UI verification: the T3 preview for the app itself, the user's Aside browser when an existing authenticated session is required (Linear, GitHub, Clerk or Vercel dashboards).
- Verify the resulting state after every interaction; do not treat a click as proof of success.
- Verify user-visible changes on desktop and mobile. Check both locales when routing, copy, formatting, or localized behavior changes.
- Save temporary screenshots and recordings under `.agents/artifacts/`; do not commit them unless requested.

## Architecture

- `app/[locale]/`: localized public routes; Romanian is default and English is also supported.
- `app/admin/`: admin routes without a locale prefix.
- `components/`: React UI, organized into feature, admin, and shared areas.
- `convex/`: schema, queries, mutations, actions, HTTP handlers, migrations, and email logic.
- `lib/pricing/`: canonical pure pricing calculations. Keep authoritative price validation server-side.
- `messages/en.json` and `messages/ro.json`: translations; keep both locales in sync.
- `proxy.ts`: request routing and access control integration.

Preserve server/client boundaries. Do not expose secrets, customer PII, authorization decisions, or authoritative pricing to client-only enforcement.

## Code Conventions

- TypeScript is strict. Prefer existing types and path aliases such as `@/components`, `@/lib`, `@/types`, and `@/hooks`.
- Keep changes small and local. Extract only when code is genuinely reusable or materially clearer.
- Use functional React components and interfaces named `XxxProps` for component props.
- Add `"use client"` only when client behavior requires it. Hooks must remain at the top level.
- Follow existing Tailwind and Radix patterns. Use CVA for component variants.
- Avoid comments unless they explain a non-obvious constraint that clearer code cannot express.
- Follow nearby naming and file organization rather than introducing a parallel convention.

## Convex

Before changing Convex code, load `working-with-convex`, check that Convex's official Agent Skills and AI files are current, and invoke the relevant official Convex skill. Read `convex/_generated/ai/guidelines.md`. Repository policy additionally requires both `args` and `returns` validators for every public and internal Convex function; use `v.null()` when no value is returned.

- Use current `query`, `mutation`, `action`, `internalQuery`, `internalMutation`, and `internalAction` syntax.
- Use indexes instead of filtering database queries where an index is appropriate.
- Use `Id<"table">` and `Doc<"table">` from `convex/_generated/dataModel`.
- Keep privileged operations internal and enforce authorization in backend functions.
- Treat migrations as production-sensitive. Confirm idempotency and deployment order before running them.

## Delivery

- Branch flow is feature branch to `develop` to `main`; do not push directly to protected branches.
- Commit and PR titles use Conventional Commits because release-please derives releases from them.
- Do not manually edit package versions, `.release-please-manifest.json`, or generated release sections in `CHANGELOG.md`.
- Linear is the source of truth for issue status, priority, assignment, and roadmap ordering. Check Linear before starting or resuming planned work.
- Update `PRD.md` only when durable product scope or business rules change. Put implementation context in `.agents/plans/`, not in always-loaded instructions.
- Add or update focused tests for behavior changes. Never weaken or skip tests merely to make a change pass.

## Agent Files

- `AGENTS.md` is the canonical cross-tool repository contract.
- `.agents/skills/` contains portable, on-demand Agent Skills.
- `.agents/plans/` contains durable implementation context, not authoritative task status. Load `working-with-plans` and verify the linked issue in Linear before following a plan.
- `.claude/`, `.cursor/`, `.github/`, and other vendor directories contain adapters or genuinely tool-specific settings only.
- Keep mandatory policy in code, tests, hooks, or CI rather than relying on prose instructions alone.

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
