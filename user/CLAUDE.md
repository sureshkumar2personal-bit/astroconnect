# CLAUDE.md — User App (`user/`)
These rules add to the root `CLAUDE.md`. If the two conflict, stop and ask the user.

## Handoff check
1. **Session start:**
   - Read `user/HANDOFF.md` before any task.
   - Check it against the real state: `git status`, `git log -1`.
   - Tell the user about any difference (for example, work the note calls uncommitted is already committed).
2. **Update only when needed:** do not update `user/HANDOFF.md` after every task or before every commit. Update it only when the user asks, or says they will continue on another computer (home, laptop) or in a new tab or session. Then write a few short lines:
   - what changed;
   - what was tested and what was not;
   - what is uncommitted;
   - the next step.

   Keep the note short and current. Replace old lines; don't add a log.
