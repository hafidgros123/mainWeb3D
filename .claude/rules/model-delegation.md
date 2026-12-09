# Model delegation (always)

No Opus on this plan: `opus-reviewer` runs on Sonnet. Same rules, so go slower on security work and re-read every diff.

Default model: Sonnet. Judge every task. If another model fits better, say so before starting
("Haiku can do this" / "this is Opus work") and either hand it to the matching subagent or ask the owner to switch
(`/model haiku|sonnet|opus`). Do not switch for tiny edits: switching costs time.

## Haiku - subagent `haiku-worker`
Mechanical, low-risk, clearly specified:
- renames, file moves, import fixes, small JS -> TS conversions
- lint/typecheck cleanup with obvious fixes, formatting, comments
- adding entries to `gameDefinitions.ts`, `modList.ts`, `modelData.js`; placeholder content
- Obsidian notes and README sections from code already read
- grep/search, summarising files, reading logs, running the validation commands
- pure CSS tweaks (spacing, colours, sizes) with no logic

## Sonnet - main agent
Normal feature work: new components/pages, glitch/animation tweaks, store changes, event wiring, routine bugs,
client-side Supabase queries, UI touching several files.

## Opus - subagent `opus-reviewer`
Hard, risky or design-heavy:
- security/permissions: RLS, admin grants, `delete-account`, auth/session, CORS, rate limits
- schema, RPC and migration design; Worker API changes; RAG/embedding changes
- a bug that survived two fix attempts, race conditions, "only breaks sometimes"
- refactors across many files, architecture decisions, TS migration of tricky modules
- Three.js/GLB pipeline problems, performance investigations
- end-to-end review of a finished feature before it goes to `main`

## Rule of thumb
Wrong answer cheap to spot and undo -> Haiku. Wrong answer could leak data, delete accounts or corrupt state -> Opus.
Always read a subagent's diff before accepting it. Parallel subagents only for tasks that touch different files.
