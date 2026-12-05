# Execution plan

## Scope, impact and risk
Greenfield. One unit of work: the whole shop. Risk **Low**: local app, no auth, no payment, no
external systems. Main delivery risk is time (90 minutes), handled by building the required part
first and splitting backend and frontend into two parallel lanes on one API contract.

## Stages
| Stage | Run? | Why |
|---|---|---|
| Workspace Scan | Run | Always; greenfield, only docs, seed and steering present |
| Codebase Analysis | Skip | No existing code |
| Requirements Analysis | Run (Lean) | `requirements.md` |
| User Stories | Skip | Requirements already state users and rules clearly |
| Delivery Planning | Run | This file |
| Solution Design | Run (Lean) | `api-contract.md`: the contract both lanes build against |
| Work Breakdown | Skip | One unit of work |
| Functional Design | Skip | Business rules are few and live in `backend/app/rules.py` |
| NFR / NFR Design / Infrastructure Design | Skip | Stack fixed by `docs/TECH_STACK.md`; no infrastructure |
| Implementation | Run | Backend lane (Codex) and frontend + e2e lane (Claude), in parallel |
| Build and Verify | Run | `npm install`, `npm run seed`, `npm test`, walk the success criteria |

## Flow
```
Define (Claude) --> API contract --+--> Backend lane: FastAPI, SQLite, rules, pytest (Codex)
                                   +--> Frontend lane: React UI, Vitest, Playwright e2e (Claude)
                                   +--> Merge --> Build and Verify --> Extras --> Submission
```
Text alternative: after the contract is fixed, backend and frontend are built at the same time, then
merged, verified against the success criteria, extended with extras, and submitted.

## Timeline (minutes)
0–10 Define · 10–50 parallel build · 50–60 merge and verify · 60–80 extras · 80–90 deploy and submission.

## Success criteria
The eight success criteria in `docs/requirements.md`, each checked and recorded in `audit.md`.
