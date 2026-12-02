# Git rules (moved verbatim from CLAUDE.md section 6)

Read this before any commit, push, pull, merge, sync, branch or PR work.

## 6. Git safety rules

- Read-only Git commands (`status`, `fetch`, `log`, `diff`, `show`,
  `branch --list`, `ls-remote`) may be run without separate approval.
- Do **not** commit, push, pull, merge, rebase, stash, reset, or
  create/switch/delete branches unless the user explicitly asks for that
  specific action. Approval in one task does not carry over to the next.
- Before making any file changes, check and report the current branch and
  working-tree status.
- **Never** use force push, `reset --hard`, `clean -f`, or any other
  destructive Git command, and never rewrite commit history. There are no
  exceptions.
- Preserve all existing commits and all uncommitted work; never discard,
  overwrite, or silently modify another team's work.
- Never commit `CLAUDE.local.md`, secrets, credentials, tokens, or real
  personal data.

### 6.1 One branch per application (applies to every team member)

Three team members work on this project, one application each. Every member,
and every Claude agent working for them, works **only** on the branch of the
application being changed:

| Application    | Folders                                      | Working branch     |
| -------------- | -------------------------------------------- | ------------------ |
| Astrologer App | `astrologer/`, `docs/02-astrologer-app/`     | `astrologer-side`  |
| User App       | `user/`, `docs/01-user-app/`                 | `user-side` |
| Platform Admin | `platform-admin/`, its `docs/` folder (TBD)  | `platform-admin`   |

- **First, find out whose branch this is.** At the start of every session,
  read `CLAUDE.local.md` in the repository root. It is each member's
  personal, uncommitted setting file (listed in `.gitignore`).
  - If the file does not exist, or has no `Working branch:` line (first time
    on this machine), **ask the member which application they work on and
    which branch to use** (offer the three rows of the table above), then
    create or update `CLAUDE.local.md` with exactly:

    ```markdown
    # Local settings (not committed)
    - Application: <Astrologer App | User App | Platform Admin>
    - Working branch: <branch from the table above>
    ```

  - If it is already set, use it without asking again. Change it only when
    the member asks to.
  - Never commit or push `CLAUDE.local.md`.
- Before changing anything, confirm the current branch is the working branch
  recorded in `CLAUDE.local.md` (or, for shared repository files, the branch
  the user approved under 6.4). If it is not, stop and tell the member
  instead of working on another branch.
- Do not change another application's folders from your branch, and do not
  switch away from your working branch without the user's explicit approval.
- Commit and push an application's changes only to that application's
  branch. Never push one application's work into another application's
  branch, and never push directly to `main`.
- Before committing, inspect the complete diff and confirm that every changed
  file is inside the approved scope. If files of another application, a
  shared repository file (6.4), or any other unexpected file is changed,
  stop and ask.

### 6.2 Sync with `main` before every coding task (applies to every branch)

1. `git fetch origin`, then compare the working branch and local `main` with
   `origin/main`. Report the incoming commits and the files they change.
2. If `origin/main` has moved forward, ask the user for explicit approval
   before any merge. With that approval:
   - fast-forward local `main` to `origin/main` without leaving the working
     branch (`git fetch origin main:main`; fast-forward only), and
   - merge `main` into the working branch (merge, never rebase).
   Commit or set aside uncommitted work safely first, with approval; never
   discard it.
3. If there are conflicts, follow 6.6.
4. Rebuild and re-test after the sync, following 6.7, then report what came
   in from `main`, how any conflicts were resolved, and the build/test result.
5. Push the synced working branch to `origin` (normal push, never
   `--force`) right after a successful sync and build, so the branch is
   never left "ahead of origin" by the merge commit from `main`. The user's
   approval of the sync covers this push. Check afterwards with
   `git status -sb` that the branch matches its `origin` copy. If the build
   fails or conflicts are unresolved, do not push; report it instead.
6. Do not start the coding task until the branch is synced, or the user
   explicitly decides to continue without syncing.

- Never modify, commit to, push to, rebase, or force-update `main` directly;
  local `main` only moves by fast-forwarding to `origin/main`.

### 6.3 Shipping work to `main` (applies to every branch)

When a member asks to commit, push, and create a pull request, that request
approves exactly these steps, all from the working branch:

1. Run the sync in 6.2 first (including its approval step), so the branch
   already contains the latest `main` and any conflicts are resolved on the
   branch, not on `main`.
2. Check `git status` and the complete diff. Before committing:
   - show the user the complete diff and the exact list of files to be
     committed;
   - obtain the user's explicit approval for that exact file list and scope;
   - commit only those approved files — never `CLAUDE.local.md`, secrets,
     credentials, or build output;
   - if any unexpected or unrelated file appears, stop and ask;
   - never automatically include all modified files.
3. Rebuild and re-test; do not ship a failing build.
4. Push the working branch to `origin` (normal push, never `--force`).
5. Open a pull request from the working branch into `main` with a summary of
   the changes and the build/test result.
6. **Do not merge the pull request** unless the user explicitly approves the
   merge; a request to commit, push, and create a pull request never
   authorizes merging. With that approval, merge with a normal merge commit
   (no squash, no rebase, no admin override). If GitHub reports conflicts,
   failing checks, or required reviews, stop and tell the member instead of
   forcing it.
7. After an approved merge, report the PR link and merge commit. Bringing
   `main` back into the working branch follows 6.2, including its approval.

### 6.4 Shared repository files

- The root `CLAUDE.md` and `CONTEXT.md` are shared repository files. They are
  not owned by any application and are not assigned to an application
  branch by default.
- Application documentation stays with its application (6.1):
  `docs/01-user-app/` → `user-side`, `docs/02-astrologer-app/` →
  `astrologer-side`, Platform Admin documentation → `platform-admin` once its
  path is finalized. Do not move application documentation into a shared
  branch.
- Change shared files only when the current approved task explicitly covers
  them. Before committing a shared change, the user must approve the branch
  it is committed on. Never create a new branch without the user's explicit
  approval, and never invent a branch name.
- For any other file outside the application folders, stop and ask which
  workflow applies.
- Keep shared changes in their own commits, separate from application code.
  Shared changes reach `main` only through a reviewed pull request.

### 6.5 Changes reach other teams only through `main`

- Completed work — application or shared — reaches other teams only through
  a reviewed pull request merged into `main`.
- A push to one working branch never changes the other working branches.
- After another team's pull request is merged into `main`, every other team
  receives it by syncing its own branch with the latest `main` (6.2).
- Never copy changes manually between branches, and never merge an
  unapproved working branch into another team's branch.

### 6.6 Merge conflicts

- Before merging, inspect the incoming files and identify possible conflicts
  with other applications and with shared files (configuration, routing,
  package files, contexts, common components, and the shared repository
  files of 6.4). Never assume a merge will be conflict-free.
- Keep application-specific changes inside their own folders.
- If conflicts occur, inspect both sides and preserve every valid change from
  both teams. Never automatically choose "ours" or "theirs" for an entire
  file, and never delete or overwrite another team's implementation to
  resolve a conflict.
- Whenever the correct resolution is unclear, or either team's functionality
  may be affected, stop and ask the user before resolving.

### 6.7 Cross-application checks after a sync, merge, or conflict resolution

- Identify the applications and shared files affected.
- Verify the affected functionality, run the relevant available tests, and
  run the build where appropriate.
- Report failed tests, unresolved conflicts, and possible regressions.
- Never claim that an application works unless it was actually verified.

