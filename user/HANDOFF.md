# User App — Handoff note

Last updated: 2026-12-27 · Branch: `user-side`

## Where things stand
- `main` is at `0a5db1b` (PR #117) and `user-side` was synced with it on 2026-12-27. The Text Questions rework of 2026-12-27 below may still be uncommitted: check with `git status` and `git log origin/main..user-side`.
- **The record of finished work is `corrections/CORRECTION_TRACKER.md`**, with a note per item. `AstroConnect_User_Side_Correction_Tracker.xlsx` is not updated any more, at the user's request.
- **Open items (left for now; the user asked for new corrections first):**
  - US-38 (Text Questions packages and campaigns flow) is built and tested but waiting for the user's approval to commit; see below.
  - US-34 in progress: "Ask Now" on a profile opens Ask New with that astrologer; see the tracker for what is left.
  - Not started: US-27 Services redesign, US-33 Posts and reviews design.
  - Left at the user's request: US-12 and US-13 privacy items.
  - Waiting for a decision: US-23 (Deepak Sir), US-28 (new) about showing four services in Explore (ma'am).

## Done on 2026-12-27
- **Earlier today (committed `5c00d6b`, merged into `main`):** 2 MB total upload limit, 7-day question offers (D-07), a details-only Subscription details window, and Home, Instant and Navbar corrections.
- **US-38, Text Questions follows the user's HTML flow ("Astro Converse Question Flow"):** Ask New lists astrologer cards with a **View campaigns** button; it opens a **separate page** for that astrologer with tabs Campaigns and Ask anything, campaign cards (one price, one +/- stepper, capped at the slots left), and one cart bar (campaigns and Ask anything mixed) with "Review and pay". **No General / Personal wording anywhere in the flow** (not in buying, the write step, preview, Purchased Slots or My Questions); new slots are always bought as General at the astrologer's usual price, old slots keep their type. The receipt shows each purchase ID; **Ask later** opens Purchased Slots; Purchased Slots rows have a used/bought progress bar. No voice note, voice answer or PDF; My Questions keeps its old layout. Everything below the buying step (write, preview, confirm, rating, dispute, complaint, benefit questions, attachments, Wallet-only payment, alert links `/text?open=`) is unchanged. Code: `src/pages/TextQuestion/askEngine.js` (`apcInner`, `cartLines`, `astroPanel`, `renderAN`) and `AskAstrologer.css`. Note: `corrections/text-questions/packages-campaigns-flow-correction.md`.
- **Same round, small changes:** Ask New cards show experience, rating and slots on one line (no review count; "slots left" is hidden on narrow cards); a subscribed astrologer's card shows "From ₹199/month" beside the plan medal; the campaign cards have the same layout and aligned rows; the "Astrologers" back button is on the right of the astrologer page.
- **Selected chips and tab are one solid layer** (no pale halo): `.chip.on` in `src/styles/global.css` (light mode; also affects Remedy, Perks and Edit Profile chips), and the chips and the selected tab in `AskAstrologer.css`.

## Done on 2026-12-25
- **Answer alerts:** "Question answered" and "Dispute answered" (bell and Activity > Notifications) and answered questions in My Activity open Text Questions > My Questions with that question open: `/text?open=QTN-…`, built by `questionLink` in `src/data/notifications.js`. "Question slot expiring" opens Purchased Slots. The opened question now has the rating box (it opens by itself from the alert, D-17), "Raise Platform Complaint" and "View remedy". Note: `corrections/text-questions/answer-notification-links-correction.md`.
- **US-30, live icon:** a small red icon with the number of lives beside the name on the profile (`LiveBadge.jsx`) opens a list; a live opens its own page. The large Live section and `LiveCoverflow` are deleted. Offline astrologers have no sample lives. Note: `corrections/astrologers/live-badge-correction.md`.

## Done on 2026-12-24 (PR #109, #113 and #115)
- **Home, Needs Your Attention:** always three rows: remedies, subscription, text question. Astrology Updates has no posts from blocked astrologers.
- **Status ring** around astrologer photos (green online, red busy, grey offline), in `AstroAvatar` through the `status` prop. No ring in Appointments and Text Questions. Note: `corrections/astrologers/status-ring-correction.md`.
- **Explore:** the search icon opens a window with search, shortcuts, and Sort & Filter (`ExploreSearch.jsx`, `ExploreFilter.jsx`). No Country or Gender filter. Call and Chat are greyed out with "Busy". Notes: `corrections/explore/`.
- **Astrologer profile:** a three-dots menu with Share, Report and Block (`ProfileMenu.jsx`). Every profile has its own address, `/user/astro?id=2`. Manage Subscription opens that astrologer's Manage plan window in My Plans. Note: `corrections/astrologers/profile-more-actions-correction.md`.
- **Block** (`src/data/blockStore.js`, saved in the browser as `ac-blocked-v1`): hidden from lists, new bookings and Home; what is already paid goes on. In `AppContext.jsx`, `vis` hides blocked and Do Not Disturb astrologers, `notDnd` only the second. Decisions D-52 (share and report) and D-53 (block) are in the review list.
- **Saved lists:** the save icon in My Astrologers and in the Contents tab row. The Saved Posts page is deleted; `/journals` opens Contents. Note: `corrections/profile/profile-saved-posts-correction.md`.
- **Card order on every page:** name, special field, language, experience, star rating. Explore also has tags under the special field, followers beside the rating, and a small "N" for new. Note: `corrections/astrologers/card-order-correction.md`.
- **My Astrologers:** Subscribed on top, Following below; an astrologer who is both is only under Subscribed. Small horizontal cards: photo with ring, name, special fields under it, save icon at the bottom right. Four in a row on desktop, three on a tablet, one on a phone. The search is an icon beside the title that opens to the right; on phones the title hides while it is open. No Filters button and no "Recommended for You". The user and ma'am rejected two halves side by side, wide cards and upright cards; sections 5 to 10 of `corrections/astrologers/my-astrologers-cards-correction.md` tell why.
- **Plan medal:** subscribed astrologers have a small medal at the top right of the card on every page, in place of the plan ribbon, without text; the plan name is the tooltip. Text Questions does not know the plan, so its medal is teal. The "Following" ribbon stays at the top left, but not in My Astrologers. One drawing for all pages: `src/components/AstroRibbons/AstroRibbons.jsx` (`planBadgeHtml` is for `askEngine.js`). On Explore the save icon is above the Chat button. Note: `corrections/astrologers/card-ribbons-correction.md`.

## Known limits
- **From 2026-12-27:**
  - Not tested: a real phone and tablet width, Sold out campaign cards, dark mode of the new cards, chips and tab, Family and Others as the question's subject, benefit questions and attachments after the rework, recharging from the pay dialog and coming back to the cart, the Perks and Edit Profile chips after the global chip change.
  - The unused browse-by-category and question-type code is still in `askEngine.js`; nothing opens it. `data/mockData.js` still has "General question" and "Personal question" text.
  - D-22 (General / Personal) is no longer shown in buying, and D-35 (10 MB per file) still disagrees with the 2 MB total: the documents need the team's decision. A Personal question with attachments can no longer be bought.
  - The user's own browser (5170) still has the mock data from before; the `platform-admin` dependencies are not installed.
- **From 2026-12-25:**
  - `framer-motion` and `lucide-react` are in `package.json` but no file uses them; removing them needs the user's approval.
  - Not tested: tablet width and a screen reader. The complaint and remedy parts were tested with changed demo records only.
  - The user's own browser has two mock questions (ids 101 and 102) and a mock remedy (`ATN-MOCK-1`) for testing the alerts. They are not in the code. Remove them when the user asks.
- **From 2026-12-24:**
  - `CONTEXT.md` does not list D-52 and D-53. It is a shared file: ask the user for approval and the branch first.
  - A shared profile link sends a logged-out person to the login page; after logging in they must open the link again.
  - A changed mobile number or email goes back after leaving Profile.
  - My Appointments does not offer a new time or refund for an appointment the astrologer cancelled; that choice is only on Home.
  - On phones the Contents tab row must be slid sideways to see all of "My Plans".
  - On phones only the medal's colour tells the plan, because there is no hover. Platinum was checked in a picture only; no demo astrologer has it.
  - Not tested in My Astrologers: the reduced motion setting, and the open search box and medals at tablet width.
  - Not tested: a screen reader, tablet width, sending by WhatsApp or email, the phone's own share list, and blocking someone while in their waiting list.
- **Conflict to raise with the team:** uploads are 2 MB in total per place (`src/data/uploadLimits.js`), but D-35 says 10 MB per file for Personal Question attachments. The documents were not edited. Phone photos are often over 2 MB.
- **Known limits of the 2026-12-23 work:**
  - Wallet records saved before this change have no time, so they are not listed; with the samples, the rows do not add up to the balance.
  - After recharging for an Extend, the user opens Extend again. Reloading the Wallet page while recharging loses the kept choices.
  - AstroConnect Plus AutoPay is demo text; no monthly amount is taken from the Wallet.
  - New appointments do not show on Home or My Activity. Booking for someone with a saved name but a different date of birth does not ask first. Edit Profile does not check for duplicate profiles.
  - Not tested: screen reader, subscribing in the middle of an appointment booking, returning from the waiting-list recharge, automatic refunds after 30 days in Transaction History, and the new Wallet rows in dark mode or on a tablet.
  - Ask New normally lists only its six sample astrologers, and only five astrologers have appointment times.
  - A remedy's "View consultation" and a correction's "View question" still open the old `/answer` page.
  - View Details is offered only for active plans. Tablet width and screen reader were not tested for the card, Explore and Subscription Details changes.
- **Not tested (2026-12-23 work):** a real phone and widths between 721 and 1000 px for the navbar and Instant rows; the new hero style at narrow widths and on a phone; Gold and Platinum in View Details after the details-only change; the font when offline (falls back to Georgia); the Expired state of a 7-day offer; Appointment uploads with more than one member and all upload screens on a phone. Upload screens tested live (file picks simulated in the page): Kundli, Help, Perks Ask, Edit Profile photo, Remedy, text question, Appointment, Instant details, Instant chat session. Not reachable from any screen, so untested: the reading dialog (`app.onRdFile`) and the old `pages/EditProfile/EditProfile.jsx`.
- Earlier known gaps (from the notes): the Appointment and Perks place-of-birth fields were not clicked; US-08 is not checked in Edit Profile; OTP codes are simulated; availability on Instant Call & Chat is sample data; arrow-key choice of place suggestions is not done. "Team verified" is still empty for all items.
- Flow documents in `user-markdowns-flows/` are out of date for these changes (for example `02-home-dashboard.md` still describes the old quote and the runner); not updated on purpose.
- Root `CLAUDE.md` names Claude Opus 5.6 (`claude-opus-5-6`) for all work.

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

## Next
- Nothing is half done. Wait for the user's next correction, or pick an open item above with them.
- The user wants to hear the plan first and approve it before any change.
- Commit, push, pull request and merge only when the user asks for each.
- Start of next session: read this note, run the sync in `.claude/rules/git.md` (6.2) before coding, then pick the next item (research, plan, approval, then implement).
- When a work item or fix is completed, update `corrections/CORRECTION_TRACKER.md` in the same task.
- Update this note only when the user asks or is moving to another computer, tab or session (see `CLAUDE.md` in this folder).
