# User App — Handoff note

Last updated: 2026-12-30 · Branch: `user-side`

## Where things stand
- `main` and `user-side` are both at `7037706` (PR #122, merged 2026-12-30). When this note was written, the only uncommitted change was this note.
- **Finished work is recorded in `corrections/CORRECTION_TRACKER.md`**, with a note per item. The `.xlsx` tracker is not updated any more, at the user's request.

## What changed (PR #122)
- **Plain CSS moved to Tailwind CSS with the same design:** all pages in use and all shared parts that had their own CSS file. Method, rules and results per page: `corrections/styling/tailwind-migration.md`. After pulling, run `npm install` in `user/` (new packages `tailwindcss`, `@tailwindcss/vite`).
- **Receipts removed** (D-54 withdrawn, P-10-07 open again).

## Tested and not tested
- Tested: the build passes. Old and new screens were compared in Firefox, light and dark, computer and phone sizes. They match, apart from colour differences too small to see and a few differences caused by the test itself.
- Not tested: Chrome, Safari, a real phone, a screen reader, and whether the Vercel build of PR #122 finished. Tailwind 4 needs Safari 16.4, Chrome 111 or Firefox 128, or newer.

## Next step: `global.css` clean-up (the last Tailwind step)
Proposed to the user, **not approved yet**. The user approves it by saying "next page".
- Remove styles nothing uses from `src/styles/global.css`. Keep the colours, backgrounds and shared card, button and input styles.
- Move the small `u-…` classes still in use to Tailwind: `Session`, `Remedy`, `InstantList`, `InstantPay`, `InstantWaiting`, `Perks`, `Appointment`, `AstrologerProfile`, `TextQuestion`, `BackButton` (`.jsx`). Add `BackButton.jsx` under `@source` in `tailwind.css`.
- Delete the unused `src/pages/Login/`. The real login page is in `gateway/`.
- Also change `tailwind.css` and the two notes (migration note and tracker).
- How the user wants it: styling only, same look, before and after screenshots in the report, nothing copied from the Astrologer App.

## Open items
- US-34 in progress; US-27 and US-33 not started; US-12 and US-13 left at the user's request; US-23 and US-28 wait for a decision.
- P-10-07 and P-10-08 are open. `CONTEXT.md` does not list D-52 to D-54 (shared file: ask for approval and the branch first).
- D-35 (10 MB per file) and D-22 (General / Personal) do not match the app (2 MB in total; no such wording in buying): the team must decide.
- Small faults seen during the Tailwind work and left as they were: "Mark all as read" wraps on phones; the sample Live dates have passed; the correction message still says General / Personal; six unused functions in `askEngine.js` (listed in the migration note).
- The user's own browser has mock notifications for testing. Remove them only when the user asks.
- Older known limits: the 2026-12-27 version of this note, `git show 7037706:user/HANDOFF.md`.

## Where to look
- Flow documents (how each screen works today): `user-markdowns-flows/` (start at `00-index.md`). Its "Things found in the code" section lists known gaps that have not been fixed.
- Correction notes and the tracker: `corrections/`, one note per correction in a folder per section: `activity/`, `astrologers/`, `birth-profiles/`, `contents/`, `explore/`, `home/`, `instant-call-chat/`, `navigation/`, `privacy/`, `profile/`, `ratings/`, `subscriptions/`, `text-questions/`. Add a folder when a new section gets its first note.

## Working tips
- Run: `npm run dev` in `gateway/`, then open `http://localhost:5170/user/`. Live clicking: the `orca` CLI (`orca skills get orca-cli --reference browser`). If a tab stops answering or screenshots time out, open a new one with `orca tab create`; `orca viewport` does not always change the size. Only one tab can be in front: in a hidden tab animations stand still and real clicks can get lost, so test one tab at a time.
- Demo login: the session is stored in localStorage under `astroconnect.demo.session`. Profile data is in memory, so a page reload resets it. Demo data in localStorage: `ac-state-v1` (Wallet and more), `ac-perks-v2` (plans and offers), `ac-appts-v1` (appointments), `ac-cards-v1` (saved cards), `ac-tq-v1` (text question slots and questions), `ac-blocked-v1` (blocked accounts), `ac-saved-astros-v1` (saved astrologers), `ac-journals-v1` (saved posts), `ac-support-v1` (support tickets). Back these up before a test and restore them after. After buying something in a test, clear `ac-perks-v2` in localStorage (it re-seeds on reload; a test may have left the sample plan on a different tier). `orca upload` cannot reach hidden file inputs; set `input.files` with a `DataTransfer` in `orca eval` instead.
- Payments: put `<WalletPay price onLeave />` (`src/components/WalletPay/`) on every payment screen and turn Pay off when `app.walletNow < price`; charge with `app.instantPay(amount, label, 'wallet')` or `app.walletTxn(-amount, { label })`, so it is recorded. `holdChoices` / `takeChoices` keep the user's choices while they recharge. Recharge methods come from `rechargeMethods` in `src/data/cardStore.js`. Pay buttons need a guard against double taps.
- New back buttons: use `useGoBack(fallback)` from `BackButton.jsx`; don't hard-code a page.
- Inner steps (tabs, an opened post, form steps): use `useStep` so the browser's back button also returns one step at a time.
- Testing without touching the demo data: `http://localhost:5173/user/` has its own localStorage. Copy the 5170 data there first, and clear it afterwards.
- The project has no ESLint config, so plain `npx eslint src` checks nothing. Use a temporary config with the `no-undef` rule, kept outside the repository.
- Place of birth search box: shared component `src/components/PlaceField/`.

## Rules to remember
- Plan first, then the user's approval, before any change. Commit, push, pull request and merge only when the user asks for each.
- Start of next session: read this note and run the sync in `.claude/rules/git.md` (6.2) before coding.
- When a fix is completed, update `corrections/CORRECTION_TRACKER.md` in the same task.
- Update this note only when the user asks or is moving to another computer, tab or session.
