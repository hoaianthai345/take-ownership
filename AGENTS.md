# AGENTS.md — Take Ownership web shop

This repo is built with Claude Code and Codex following the **AgentWorks** workflow.
AgentWorks lives in `.kiro/` as plain Markdown; these agents load it explicitly instead of
relying on Kiro's automatic steering.

## Load before any work

1. `.kiro/steering/product.md`, `.kiro/steering/tech.md`, `.kiro/steering/structure.md`
   — the product, the fixed stack and the folder layout. Follow their `#[[file:...]]` links
   (`docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md`).
2. `.kiro/steering/agentworks/coreflow.md` — the AgentWorks workflow. Rule detail files are
   relative to `.kiro/agentworks/`.

## Session settings

- Detail level **Lean**; addons (security, property testing) **off**.
- Run Workspace Scan, Requirements Analysis and Delivery Planning, then only the stages the
  work needs, as one unit of work. Skip User Stories, NFR and Infrastructure Design.
- `agentworks-docs/` must end up holding at least `requirements.md`, `execution-plan.md`
  and `audit.md`. Log every request and approval in `audit.md` with a timestamp.
- The whole build has 90 minutes: required part first, extras after.

## Hard rules

- Never edit `docs/` or `seed/`.
- Keep the four npm commands working from the repo root: `npm install`, `npm run dev`,
  `npm run seed`, `npm test`.
- Python only through `uv run`; packages with `uv add`. SQLAlchemy Core, no raw SQL.
- Money is an integer VND, formatted only in the frontend (`190.000 ₫`).
- Shipping and stock rules live in one place in the backend, with pytest tests next to them.
- Commit after each working part. Never squash or rewrite history.
- One writer per folder: when two agents work in parallel, each owns its own folder.
