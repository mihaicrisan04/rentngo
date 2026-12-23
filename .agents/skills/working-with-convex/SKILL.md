---
name: working-with-convex
description: Required before RentNGo Convex schema, functions, auth, migrations, indexes, client generation or deployment changes.
compatibility: Requires Bun, npx and Convex CLI.
---

1. Run `mise run agents:refresh-convex` to refresh managed guidance and locked skills, restore adapters and validate. Inspect unrelated changes before proceeding. Preserve canonical policy and the CLAUDE.md symlink. To retain another official skill use `bunx skills add convex/agent-skills --copy --agent codex --skill <name>`.
2. Check `bunx convex ai-files status` and read `convex/_generated/ai/guidelines.md`. Run `mise run agents:check` after manual adapter edits.
3. Invoke `convex` for routing, `convex-migrate` for deployed schema or backfills, `convex-advisor` for performance or cost, `convex-create-component` for reusable components or `convex-quickstart` for setup or major integrations.

Require `args` and `returns` on every public and internal function (`v.null()` for no result). Use generated `Id` and `Doc` types, indexes and bounded reads. Check ownership server-side and keep privileged operations internal. Verify migration idempotency, deployment order and rollback implications before execution.

Run focused tests, `mise run typecheck` and `mise run agents:check`. Report any official skill or guidance updates.
