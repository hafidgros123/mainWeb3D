# Workflow (always)

## Skills - check before acting
- `superpowers`: brainstorming -> writing-plans -> verify. Specs/plans in `docs/superpowers/specs|plans/` named `YYYY-MM-DD-name.md`.
- `ponytail`: smallest change that fully solves the task. No new dependency, abstraction or file unless needed.
- `caveman`: short blunt replies, small words.
- UI: `frontend-design`; forms/dialogs/tables/tabs/notifications also `ui-ux` and its sub-skills.
- JS -> TS: `js-to-ts`. Database/RLS/RPC: `supabase`, `supabase-postgres-best-practices`.
- Bugs: `systematic-debugging`. Before saying done: `verification-before-completion`.
- Vault notes: `obsidian-markdown`, `obsidian-notes`.
- Owner may add more skills here.

## Finish checklist (run `/finish`)
1. `npm run lint`, `npm run typecheck`, `npm run build`. Report real output, never guess.
2. Update the Obsidian vault `C:\z-Vault\mainWeb3D\`: edit the matching note, new feature = new note + link in `mainWeb3D.md`.
3. Write or update the spec in `docs/superpowers/specs/` if behaviour changed.
4. Commit and push to `dev`. If git or GitHub access is missing, say so and give the exact commands.
5. Reply: what changed, which files, what was not verified.

## Habits
- Work on branch `dev` (Vercel domain serves it). Merge to `main` only when the owner says.
- Read a file before editing it. Never print or commit `secret/.env`.
- Content goes in data files (`gamesData`, `modsData`, `modelData.js`, `animeData`), not in page components.
- New shared code in TypeScript. Keep `.jsx` files as they are unless converting on purpose.
- No test runner: verify with lint + typecheck + build + manual browser check. Say which you could not do.
