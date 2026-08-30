# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo shape

This is a coursework repo for an 8-week "Vibe Engineering with AI Coding Agents" bootcamp (see root README.md for the syllabus). Each `Class N` folder is a **separate, independent project** for that week's exercise — there is no shared build system, no root package.json, and no repo-wide test/lint command. Always `cd` into the specific subproject before running build/test/lint commands, and read that subproject's own README/AGENTS.md/package.json rather than assuming repo-wide conventions.

Some weeks compare multiple AI coding tools on the same spec (e.g. `Class 4/Kanban Project AntiGravity`, `Kanban Project Copilot`, `Kanban Project Cursor` — three independent Next.js apps built from the same brief). Treat these as separate codebases even when they sit side by side.

## Per-project instruction convention

Existing subprojects (see `Class 4/Kanban Project */`) follow this pattern — reuse it for new projects:
- `AGENTS.md` at the project root holds the actual spec/instructions (features, tech constraints, coding standards).
- `frontend/CLAUDE.md` (or equivalent) is just a one-line import: `@AGENTS.md` — it doesn't duplicate content, it points at the sibling AGENTS.md.

**Gotcha:** in Next.js projects, `next dev` can auto-generate its own `frontend/AGENTS.md` (marked with `<!-- BEGIN:nextjs-agent-rules -->`) warning that the installed Next.js version has breaking changes vs. training data. That file is tool-generated, not hand-authored guidance — don't confuse it with a project's real root `AGENTS.md`.

## Style conventions carried across projects

The AGENTS.md specs used for the Class 4 projects consistently state:
- Never over-engineer — keep implementations to what the spec asks for.
- No emojis, anywhere (code, UI copy, docs, commit messages).

## Known per-project quirks

- `Class 5/Personal AI Clone`: the chat API route calls **OpenRouter** (not Anthropic/OpenAI directly), keyed via `OPEN_ROUTER_API_KEY`. No `.env.example` exists — check `app/api/chat/route.ts` before touching it.
- `Class 3`: plain static HTML/CSS/JS (no build step) plus an empty placeholder `hello.py`.
