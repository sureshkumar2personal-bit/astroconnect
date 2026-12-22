# User App — Handoff note

Last updated: 2026-12-23 · Branch: `user-side`

## Where things stand
- `main`, `origin/main` and `user-side` were all at `aa914c5` (PR #103) at the start of this session. Everything below from 2026-12-22/23 is **uncommitted** (33 paths including this note, see the list at the end). Nothing has been committed or pushed since `aa914c5`.
- **Corrections: 24 of 28 done.** The up-to-date record is `corrections/CORRECTION_TRACKER.md` (tick, section, counts, progress bar, date, note link). `AstroConnect_User_Side_Correction_Tracker.xlsx` is not updated any more, at the user's request; it stops at US-28 (2026-12-22).
- **Not done (4):** US-23 service designs (waiting for Deepak Sir); US-12 wallet/payment/account privacy note, US-13 privacy and data controls consistency, US-27 Services redesign (not started).
- **Done on 2026-12-23 (all uncommitted; each checked with `npm run build` and in the Orca browser):**
  - US-21 Home Updates runner (moving bar) **removed** (earlier decision was "keep"). Note: `corrections/home/updates-runner-correction.md`.
  - US-20 Home hero: the old fixed quote ("Today's insight · Leo ...") is removed; one fixed positive note "A calm mind is a quiet strength." shows with no label, in an italic serif (Cormorant Garamond, added in `src/styles/global.css`, so every page downloads one more small font) with a gold line and quote mark. Same text for everyone every day; a real source (backend/API or a team-approved list) can come later. Note: `corrections/home/hero-insight-removed-correction.md`.
  - US-24 Instant Call & Chat: every row shows **Call Now** and **Chat Now**, greyed out with "Busy" or "Not available" when it cannot be used; the "Call available / Chat available" text is gone; busy rows keep the Call | Chat switch, Notify me and Join Waiting List. Note: `corrections/instant-call-chat/instant-availability-correction.md` (2c).
  - Extra: the top bar stays on screen on wider screens (it hides on scroll only on phones, 720 px or less), and the More dropdown is no longer cut off by the scrolling tab row up to 1100 px (it opens as a fixed panel under More). Note: `corrections/navigation/navbar-always-visible-correction.md`.
  - US-15 My Plans View Details (final form): the dialog shows Plan, Valid, Status, Auto-renew and a **Package** with details only, no usage or counts: Benefit questions ("N question(s) to this astrologer, valid 7 days from receipt"; 1 Silver, 3 Gold, 4 Platinum), Daily & weekly, Monthly, Special occasion predictions, Live access. The "Offers from this astrologer" section, payments and "days left" were removed. Note: `corrections/subscriptions/my-plans-subscription-details-correction.md` (2c-2g).
  - Question offers follow D-07: valid **7 days** from purchase (Career Clarity Pack and Marriage Compatibility were 30 and 45; Muhurtham Selection, a consultation, stays 15). The offer page says unused questions expire after 7 days with no refund. The sample Career Clarity purchase was changed to bought 5 days ago. There is no campaign end date in the sample data, so only the 7 days apply.
  - **Uploads: 2 MB in total per place** (one profile, booking, question, chat session or ticket) on every upload screen, replacing 5 MB per file. Shared code: `src/data/uploadLimits.js`. The Perks Ask form now also checks the file type. Note: `corrections/birth-profiles/upload-limits-correction.md`. **Conflict to raise with the team:** D-35 says 10 MB per file for Personal Question attachments; documents were not edited. Phone photos are often over 2 MB.
- **Not tested:** a real phone and widths between 721 and 1000 px for the navbar and Instant rows; the new hero style at narrow widths and on a phone; Gold and Platinum in View Details after the details-only change; the font when offline (falls back to Georgia); the Expired state of a 7-day offer; Appointment uploads with more than one member and all upload screens on a phone. Upload screens tested live (file picks simulated in the page): Kundli, Help, Perks Ask, Edit Profile photo, Remedy, text question, Appointment, Instant details, Instant chat session. Not reachable from any screen, so untested: the reading dialog (`app.onRdFile`) and the old `pages/EditProfile/EditProfile.jsx`.
- Earlier known gaps (from the notes): the Appointment and Perks place-of-birth fields were not clicked; US-08 is not checked in Edit Profile; OTP codes are simulated; availability on Instant Call & Chat is sample data; arrow-key choice of place suggestions is not done. "Team verified" is still empty for all 28.
- Flow documents in `user-markdowns-flows/` are out of date for these changes (for example `02-home-dashboard.md` still describes the old quote and the runner); not updated on purpose.
- Root `CLAUDE.md` names Claude Opus 5.6 (`claude-opus-5-6`) for all work; this session ran Sonnet 5.5.

## Where to look
- Flow documents (how each screen works today): `user-markdowns-flows/` (start at `00-index.md`). Its "Things found in the code" section lists known gaps that have not been fixed.
- Correction notes and the tracker: `corrections/`, one note per correction in a folder per section: `activity/`, `birth-profiles/`, `contents/`, `home/`, `instant-call-chat/`, `navigation/`, `privacy/`, `profile/`, `ratings/`, `subscriptions/`. Add a folder when a new section gets its first note.

## Working tips
- Run: `npm run dev` in `gateway/`, then open `http://localhost:5170/user/`. Live clicking: the `orca` CLI (`orca skills get orca-cli --reference browser`). If a tab stops answering or screenshots time out, open a new one with `orca tab create`; `orca viewport` does not always change the size.
- Demo login: the session is stored in localStorage under `astroconnect.demo.session`. Profile data is in memory, so a page reload resets it. After buying something in a test, clear `ac-perks-v2` in localStorage (it re-seeds on reload; a test may have left the sample plan on a different tier). `orca upload` cannot reach hidden file inputs; set `input.files` with a `DataTransfer` in `orca eval` instead.
- New back buttons: use `useGoBack(fallback)` from `BackButton.jsx`; don't hard-code a page.
- Inner steps (tabs, an opened post, form steps): use `useStep` so the browser's back button also returns one step at a time.
- Place of birth search box: shared component `src/components/PlaceField/`.

## Uncommitted files (2026-12-23)
- Components and context: `src/components/Dialog/Dialog.jsx`, `Navbar/Navbar.jsx`, `Navbar/Navbar.css`, `src/context/AppContext.jsx`
- Data: `src/data/perkStore.js`, `src/data/uploadLimits.js` (new)
- Pages: `Appointment/Appointment.jsx`, `EditProfile/EditProfile.jsx`, `Help/TicketForm.jsx`, `Home/Home.jsx`, `Home.css`, `homeData.js`, `Instant/InstantDetails.jsx`, `InstantRow.jsx`, `InstantSession.jsx`, `InstantList/InstantList.css`, `Kundli/Kundli.jsx`, `kundliData.js`, `Perks/Perks.jsx`, `Perks.css`, `perksData.js`, `Profile/EditProfileScreen.jsx`, `profileData.js`, `Remedy/Remedy.jsx`, `TextQuestion/askEngine.js` (all under `src/pages/`)
- `src/styles/global.css`
- Notes: `corrections/CORRECTION_TRACKER.md`, `birth-profiles/upload-limits-correction.md`, `home/updates-runner-correction.md`, `home/hero-insight-removed-correction.md` (new), `instant-call-chat/instant-availability-correction.md`, `navigation/navbar-always-visible-correction.md` (new), `subscriptions/my-plans-subscription-details-correction.md`
- this note

## Next
- Commit and push these after the user approves the file list; then a pull request if asked.
- Start of next session: read this note, run the sync in `.claude/rules/git.md` (6.2) before coding, then pick the next item (research, plan, approval, then implement).
- When a work item or fix is completed, update `corrections/CORRECTION_TRACKER.md` in the same task.
- Update this note only when the user asks or is moving to another computer, tab or session (see `CLAUDE.md` in this folder).
