# User App — Handoff note

Last updated: 2026-12-22 · Branch: `user-side`

## Where things stand
- `main` is at `3137b4f` (PR #100). `user-side` has the 2026-12-22 work on top of it; no pull request yet.
- **Committed on `user-side` (2026-12-22):** items 2, 6, 7, 8, 9, 11, 15 and 24 (code in `src/pages/` Kundli, Profile, Appointment, Perks, Instant, InstantList and `src/data/instantRates.js`), their notes, `corrections/` sorted into folders, the tracker spreadsheet and its Markdown copy `corrections/CORRECTION_TRACKER.md` (update both together), and this note. Build and browser checks passed; dark mode not tested. **Uncommitted:** the model rule in the root `CLAUDE.md` (Opus 5.6), a shared file that needs its own commit and an approved branch.
- Notes and test results for each correction are in `corrections/`, one file per correction, in a folder per section: `birth-profiles/`, `profile/`, `privacy/`, `subscriptions/`, `instant-call-chat/`, `navigation/`. Add a folder when a new section gets its first note.
- Done 2026-12-21 (all clicked through in the Orca browser, build passing):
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

## Next: the user's 28-item correction list (status on 2026-12-22)
- **Done (13):** 1 duplicate Profile in navbar, 4 Myself/Family/Others differentiation, 7 lock Myself type, 8 no same profile as Myself and Family (not checked in Appointment booking or Edit Profile), 19 Default Language and Reminder rows.
  Also done: 2 Verified label, 3 OTP before mobile change (codes simulated), 5 Place of birth search (Appointment and Perks place fields not tested), 6 upload limits (5 MB; not the Perks Ask form), 9 Others with relationship text, 11 Profile Visibility, 15 offers in View Details, 24 Instant Both choice and availability (sample data; list only, not the astrologer profile).
- **Partly (1):** 28 Duplicate My Activity in More: the Profile group is gone; More still has one "Activity" entry. Confirm which one is meant.
- **Not started (11):** 10 sharing consent, 12 wallet/payment privacy note, 13 privacy/data controls consistency, 14 My Activity duplicates, 16 Contents collapsed display, 17 subscription benefits and Perks redesign, 18 simplify login methods, 22 Need Your Attention, 25 wallet balance in Profile, 26 Skip and Close on Ratings and Reviews, 27 redesign Services.
- **Waiting on a decision (3):** 20 Home quotes backend or API, 21 Runner functions keep or remove (which functions?), 23 confirm service designs with Deepak Sir.
- Start of next session: read this note, run the sync in `.claude/rules/git.md` (6.2) before coding, then pick the next item (research, plan, approval, then implement).
- When a work item or fix is completed, update `corrections/CORRECTION_TRACKER.md` in the same task (tick, section, counts, progress bar, date, note link), and the spreadsheet with it.
- Update this note only when the user asks or is moving to another computer, tab or session (see `CLAUDE.md` in this folder).
