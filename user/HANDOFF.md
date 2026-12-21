# User App — Handoff note

Last updated: 2026-12-21 · Branch: `user-side`

## Where things stand
- All of today's work is committed and merged: commit `36570e7`, PR #99, merge commit `70c9b0c` on `main`. `user-side`, local `main` and `origin/main` are all at `70c9b0c`. Nothing else is uncommitted except this note.
- Notes and test results for each correction are in `corrections/` (one file per correction).
- Done today (all clicked through in the Orca browser, build passing):
  - Back button goes to the previous page; Home post back; Instant details Back and tabs as history steps.
  - Navbar Profile tab removed. Profile page: My Activity group, "Verified" text, Default Language and Reminder rows removed; Saved Posts moved up and renamed.
  - Kundli: Myself / Family / Others tabs; Add form has no Other button and an optional relationship text field.
  - Privacy: "Who can view your profile?" checkboxes removed.
  - My Plans: simpler View Details, clickable Payment details popup, upgrade/downgrade options.
  - Instant Call and Chat merged into one tab (Call Now / Chat Now; busy rows have a Call | Chat switch).
  - Edit Profile: browser photo upload (JPG/PNG/WEBP, 5 MB, session only); code check before changing mobile or email; Gender, Date and Place of birth from the My Self profile; Language English and Tamil only.
  - Place of birth: search over a bundled India city list, any text allowed, now required. Shared component `src/components/PlaceField/`.
- Not tested: phone width, Appointment and Perks place forms, creating My Self from Edit Profile, the unrouted older `src/pages/EditProfile/EditProfile.jsx` (build only), arrow-key choice of place suggestions, the Instant busy-row Notify me per service.
- Flow documents in `user-markdowns-flows/` (08, 09, 10, 18 and others) are now out of date for these changes; not updated on purpose.

## Where to look
- Flow documents (how each screen works today): `user-markdowns-flows/` (start at `00-index.md`). Its "Things found in the code" section lists known gaps that have not been fixed.
- Correction notes: `corrections/`.

## Working tips
- Run: `npm run dev` in `gateway/`, then open `http://localhost:5170/user/`. Live clicking: the `orca` CLI (`orca skills get orca-cli --reference browser`).
- Demo login: the session is stored in localStorage under `astroconnect.demo.session`. Profile data is in memory, so a page reload resets it.
- New back buttons: use `useGoBack(fallback)` from `BackButton.jsx`; don't hard-code a page.
- Inner steps (tabs, an opened post, form steps): use `useStep` so the browser's back button also returns one step at a time.

## Next: the user's 28-item correction list (status at end of day)
- **Done (3):** 1 duplicate Profile in navbar, 4 Myself/Family/Others differentiation, 19 Default Language and Reminder rows.
- **Partly (9):**
  - 2 Verified label: still shown beside Mobile and Email on Edit Profile and Login & Security.
  - 3 OTP before mobile change: done with a code to the current contact; check it matches what the user wants.
  - 5 Place of birth search: done; Appointment and Perks forms not clicked.
  - 6 Upload limits: type limit on Kundli uploads, no size limit yet.
  - 9 "Others" with relationship text: the Add form has no Other button (user asked); the item wording may need rechecking.
  - 11 Profile Visibility: checkboxes gone; the "Profile visibility" heading and Fine-tune row remain.
  - 15 View Details: benefits and payments shown; offers not (no offer data on the plan).
  - 24 Instant merge: one tab with Call Now / Chat Now; no "Both" selection and no new availability indicators.
  - 28 Duplicate My Activity in More: the Profile group is gone; More still has one "Activity" entry. Confirm which one is meant.
- **Not started (14):** 7 lock Myself type, 8 no same profile as Myself and Family, 10 sharing consent, 12 wallet/payment privacy note, 13 privacy/data controls consistency, 14 My Activity duplicates, 16 Contents collapsed display, 17 subscription benefits and Perks redesign, 18 simplify login methods, 22 Need Your Attention, 25 wallet balance in Profile, 26 Skip and Close on Ratings and Reviews, 27 redesign Services (plus the Edit Profile "Verified" badge on a contact that is "Not added").
- **Waiting on a decision (3):** 20 Home quotes backend or API, 21 Runner functions keep or remove (which functions?), 23 confirm service designs with Deepak Sir.
- Start of next session: read this note, run the sync in `.claude/rules/git.md` (6.2) before coding, then pick the next item (research, plan, approval, then implement).
- Keep this note up to date at the end of each task (see `CLAUDE.md` in this folder).
