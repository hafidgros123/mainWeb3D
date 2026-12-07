# .claude folder index

Everything Claude Code reads for this project besides `CLAUDE.md` (the architecture map, repo root).

| Path | What |
|---|---|
| `rules/workflow.md` | always loaded: skills to use, finish checklist, reply style |
| `rules/model-delegation.md` | always loaded: Haiku / Sonnet / Opus split and which subagent to call |
| `rules/security.md` | loads only when auth, Worker, Supabase or gamble files are touched |
| `rules/glitch-effect.md` | loads only when chat, overlay or dice files are touched |
| `agents/haiku-worker.md` | subagent, model haiku: mechanical, low-risk jobs |
| `agents/opus-reviewer.md` | subagent, model opus: security, schema, hard bugs, final review |
| `commands/finish.md` | `/finish`: lint, typecheck, build, vault, commit, push |

Add a rule: new `.md` in `rules/`. Scope it to files with a `paths:` list in the frontmatter.
Add a subagent: new `.md` in `agents/` with `name`, `description`, `model`, `tools`.
