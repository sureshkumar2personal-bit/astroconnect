# User App — Handoff note

Last updated: 2026-12-21 · Branch: `user-side`

## Where things stand
- `user-side` was level with `main` after PR #98 (`58020d7`).
- **Back button correction, not yet committed:**
  - What it does:
    - Every User App page's "← Back" now goes to the previous page, like the browser's back button.
    - If there is no earlier page, it goes to a parent page instead.
  - Shared code: `src/components/BackButton/BackButton.jsx` (`useGoBack`, `useStep`, `BackButton`).
  - It changes about 21 page files.
  - Full notes and test results: `corrections/back-button-correction.md`. The latest fix there is the Atonement detail page: Back returns to the previous page, or to the list if the page was opened directly.

## Where to look
- Flow documents (how each screen works today): `user-markdowns-flows/` (start at `00-index.md`). Its "Things found in the code" section lists known gaps that have not been fixed.
- Correction notes: `corrections/`.

## Working tips
- Run: `npm run dev` in `gateway/`, then open `http://localhost:5170/user/`.
- Demo login: the session is stored in localStorage under `astroconnect.demo.session`.
- New back buttons: use `useGoBack(fallback)` from `BackButton.jsx`; don't hard-code a page.
- Inner steps (tabs, an opened post, form steps): use `useStep` so the browser's back button also returns one step at a time.

## Next
- Commit the back-button work, after the user approves the file list.
- Keep this note up to date at the end of each task (see `CLAUDE.md` in this folder).
