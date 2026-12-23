---
name: working-with-plans
description: Create, review, classify, resume or implement a RentNGo plan using Linear for current issue state.
compatibility: Requires Linear integration or an authenticated browser for live state.
---

Require a Linear ID for status-sensitive work unless Mihai requested an untracked investigation. Check status, priority, assignment and ordering via the integration or `use-my-computer` in Aside. If unavailable, report it and check code and Git history without inferring or changing issue state.

Read `.agents/plans/README.md` and matching plans. Verify old assumptions against current code. Keep unresolved or blocked plans in `active/`. Begin each with

```yaml
---
linear: RNGO-123
linear-url: https://linear.app/... # include when workspace URL is known
last-verified: YYYY-MM-DD
---
```

Omit local status. Cover intent, constraints, affected areas, sequence, verification, rollout and open decisions. Preserve reusable findings in `reference/`. Move shipped, rejected, stale or superseded plans to `archive/`. Record completion in Linear through the authorized workflow.
