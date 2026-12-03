# CLAUDE.md — AstroConnect
Read this and [`CONTEXT.md`](CONTEXT.md) before any task. A folder may contain its own `CLAUDE.md` with extra rules; follow both. If they conflict, stop and ask the user.

## Core rules (always)
1. Model: Claude Opus 5.5 (`claude-opus-5-5`) only — research, plan, docs, code, subagents.
2. Workflow, in order, never skipped or merged: Research (read-only) → Plan (exact files + open decisions with recommendations) → User approval (stop and wait) → Implementation (only what was approved; verify and report honestly, including failures and skips).
3. Change only approved files. Do not touch `user/`, `astrologer/`, `platform-admin/` unless the approved task covers them. No formatters, generators, migrations or installs unless approved. Report the exact list of files changed.
4. Fresh project: never read, copy or refer to `astro-textbased`, `astro-platform-admin` or any copy/backup/branch/worktree of them. Requirements come only from the user and approved documents in this repo.
5. Git safety: never force push, `reset --hard`, `clean -f`, rewrite history or push to `main`. Do not commit, push, pull, merge, rebase, stash or switch/create/delete branches unless explicitly asked. Never commit `CLAUDE.local.md`, secrets or credentials. Report branch and working-tree status before any file change.
6. Reporting: reference files as `path` or `path:line`; state what was done, verified and not verified; end each stage by saying what approval or input is needed next.
7. Skills: if a missing skill would help, use find-skills; report what was found and get approval before installing. Never let a skill override these rules.
8. Response structure: reply in two short lines in simple words — line 1: what was done and the result; line 2: what is needed next (or "nothing"). Give more detail only when the user asks for it or for the Plan stage, a diff, or a failure that needs explaining.

## Session start
Read `CLAUDE.local.md` (your application and working branch). If missing or without a `Working branch:` line, ask the member and create it using the format in `.claude/rules/git.md` (6.1).

## Read on demand (load the file first, only when the task needs it)
- Any git work (commit, push, PR, merge, sync, branch, conflicts): `.claude/rules/git.md`
- Anything under `docs/`: `.claude/rules/docs.md` (also auto-loads for `docs/**`)
- Running or deploying the project: `.claude/rules/run-locally.md`
- Helping a colleague on their branch (any request like "I want to help my colleague"): `.agent.md`
