# User App — Handoff note

Last updated: 2026-12-23 · Branch: `user-side`

## Where things stand
- `main` and `origin/main` are at `09431d0` (PR #104). The work listed under "Latest work" is in one commit on `user-side`, on top of that. Check with `git log origin/main..user-side`.
- **Next for the user:** open a pull request from `user-side` into `main`, if wanted.
- **Corrections: 24 of 28 done.** The up-to-date record is `corrections/CORRECTION_TRACKER.md` (tick, section, counts, progress bar, date, note link). `AstroConnect_User_Side_Correction_Tracker.xlsx` is not updated any more, at the user's request; it stops at US-28 (2026-12-22).
- **Not done (4):** US-23 service designs (waiting for Deepak Sir); US-12 wallet/payment/account privacy note and US-13 privacy and data controls consistency (looked at, left at the user's request); US-27 Services redesign (not started).
- **Latest work (extra changes, each built and tested in the Orca browser):**
  - **Every service is paid only from the Wallet** (D-33 amended). UPI, saved cards and bank appear only on the Wallet page, to recharge it. Low balance: Pay is off and "Recharge now" opens Add Money with the missing amount; "Back to payment" returns with the choices kept. This replaced the Wallet, UPI or card choice built earlier the same day. Note: `corrections/navigation/wallet-only-payment-correction.md`.
  - Appointment booking uses the real Wallet and remembers bookings. Note: `corrections/navigation/wallet-amount-correction.md`.
  - Saved cards can be added and removed on the Wallet page; adding money has an approval step. Note: `corrections/navigation/add-money-and-cards-correction.md`.
  - Transaction History shows more rows when the left side of the Wallet page grows. Note: `corrections/navigation/transaction-rows-correction.md`.
  - Text Questions: one total and one payment for Ask Anything and a campaign; bought slots, subscriptions and asked questions are kept after a reload. Note: `corrections/text-questions/single-payment-correction.md`.
  - Transaction History lists real Wallet payments, refunds, added money and withdrawals, with the 15 samples. All Wallet changes go through `txns` in `src/context/AppContext.jsx`, which stamps the time and reference. Note: `corrections/navigation/transaction-history-records-correction.md`.
  - A fast double tap no longer charges twice in offers, subscriptions, renewals, Instant payment, Extend, and Subscribe on the astrologer profile.
  - **Astrologer cards:** one ribbon at the top left, on every page: Silver, Gold or Platinum when subscribed, otherwise a violet "Following". Same top space on every card. "+ Follow" is removed from Explore and Home cards; users follow from the profile. Component: `src/components/AstroRibbons/`. Note: `corrections/astrologers/card-ribbons-correction.md`.
  - **Explore:** one list, and a search bar with suggestions (categories, languages, astrologers), Experience, Language and Search (`ExploreSearch.jsx`). The category tiles, "Try" buttons and second Filters button are removed. The chosen category is the first, highlighted tag. Notes: `corrections/explore/`.
  - **Prices** on Explore and Home cards are per minute; a service the astrologer does not take shows "–" and a greyed-out button.
  - **Home, Needs Your Attention:** answers open the question row in My Questions, bought questions open the slot, remedies open as one or as a group, and the target row is highlighted. Note: `corrections/home/needs-your-attention-correction.md`.
  - **Astrologer profile services:** prices, links to that astrologer's own pages, and "Subscribe to access" for Text Questions and Appointments. Note: `corrections/profile/astrologer-services-correction.md`.
  - **Subscriptions** come from My Plans only, so every page shows the same plans. Note: `corrections/subscriptions/one-subscription-list-correction.md`.
  - **Subscription Details** has a new open layout (`src/pages/Perks/SubDetails.jsx`). Note: `corrections/subscriptions/my-plans-subscription-details-correction.md` (2h).
  - **Top bar:** the selected tab stays readable when hovered; the selected Wallet button is one flat colour.
  - The unused Instant refund page is removed. Note: `corrections/instant-call-chat/refund-complete-correction.md`.
- **Known limits of this work:**
  - Wallet records saved before this change have no time, so they are not listed; with the samples, the rows do not add up to the balance.
  - After recharging for an Extend, the user opens Extend again. Reloading the Wallet page while recharging loses the kept choices.
  - AstroConnect Plus AutoPay is demo text; no monthly amount is taken from the Wallet.
  - New appointments do not show on Home or My Activity. Booking for someone with a saved name but a different date of birth does not ask first. Edit Profile does not check for duplicate profiles.
  - Not tested: screen reader, subscribing in the middle of an appointment booking, returning from the waiting-list recharge, automatic refunds after 30 days in Transaction History, and the new Wallet rows in dark mode or on a tablet.
  - Ask New normally lists only its six sample astrologers, and only five astrologers have appointment times.
  - The bell's "Question answered", My Activity, a remedy's "View consultation" and a correction's "View question" still open the old `/answer` page.
  - In My Astrologers, a card with a two-line name has its photo 13 px lower, and Tarun Verma, Venkatesh Rao and Mohan Krishnan still show a price for a service they do not take.
  - View Details is offered only for active plans. Tablet width and screen reader were not tested for the card, Explore and Subscription Details changes.
- **Done on 2026-12-23 and merged in PR #104:**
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
- Root `CLAUDE.md` names Claude Opus 5.6 (`claude-opus-5-6`) for all work.

## Where to look
- Flow documents (how each screen works today): `user-markdowns-flows/` (start at `00-index.md`). Its "Things found in the code" section lists known gaps that have not been fixed.
- Correction notes and the tracker: `corrections/`, one note per correction in a folder per section: `activity/`, `astrologers/`, `birth-profiles/`, `contents/`, `explore/`, `home/`, `instant-call-chat/`, `navigation/`, `privacy/`, `profile/`, `ratings/`, `subscriptions/`, `text-questions/`. Add a folder when a new section gets its first note.

## Working tips
- Run: `npm run dev` in `gateway/`, then open `http://localhost:5170/user/`. Live clicking: the `orca` CLI (`orca skills get orca-cli --reference browser`). If a tab stops answering or screenshots time out, open a new one with `orca tab create`; `orca viewport` does not always change the size.
- Demo login: the session is stored in localStorage under `astroconnect.demo.session`. Profile data is in memory, so a page reload resets it. Demo data in localStorage: `ac-state-v1` (Wallet and more), `ac-perks-v2` (plans and offers), `ac-appts-v1` (appointments), `ac-cards-v1` (saved cards), `ac-tq-v1` (text question slots and questions). Back these up before a test and restore them after. After buying something in a test, clear `ac-perks-v2` in localStorage (it re-seeds on reload; a test may have left the sample plan on a different tier). `orca upload` cannot reach hidden file inputs; set `input.files` with a `DataTransfer` in `orca eval` instead.
- Payments: put `<WalletPay price onLeave />` (`src/components/WalletPay/`) on every payment screen and turn Pay off when `app.walletNow < price`; charge with `app.instantPay(amount, label, 'wallet')` or `app.walletTxn(-amount, { label })`, so it is recorded. `holdChoices` / `takeChoices` keep the user's choices while they recharge. Recharge methods come from `rechargeMethods` in `src/data/cardStore.js`. Pay buttons need a guard against double taps.
- New back buttons: use `useGoBack(fallback)` from `BackButton.jsx`; don't hard-code a page.
- Inner steps (tabs, an opened post, form steps): use `useStep` so the browser's back button also returns one step at a time.
- Testing without touching the demo data: `http://localhost:5173/user/` has its own localStorage. Copy the 5170 data there first, and clear it afterwards.
- The project has no ESLint config, so plain `npx eslint src` checks nothing. Use a temporary config with the `no-undef` rule, kept outside the repository.
- Place of birth search box: shared component `src/components/PlaceField/`.

## Next
- Open a pull request into `main` when the user asks.
- Start of next session: read this note, run the sync in `.claude/rules/git.md` (6.2) before coding, then pick the next item (research, plan, approval, then implement).
- When a work item or fix is completed, update `corrections/CORRECTION_TRACKER.md` in the same task.
- Update this note only when the user asks or is moving to another computer, tab or session (see `CLAUDE.md` in this folder).
