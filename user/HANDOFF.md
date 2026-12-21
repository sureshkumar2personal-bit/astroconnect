# User App — Handoff note

Last updated: 2026-12-21 · Branch: `user-side`

## Where things stand
- `user-side` was level with `main` after PR #98 (`58020d7`).
- **Back button correction:** committed and pushed (`2793c8e`).
  - Every User App page's "← Back" goes to the previous page, like the browser's back button; with no earlier page it goes to a parent page.
  - Shared code: `src/components/BackButton/BackButton.jsx` (`useGoBack`, `useStep`, `BackButton`).
  - Full notes and test results: `corrections/back-button-correction.md`.
- **Fourth and fifth corrections, not yet committed:**
  - Fourth: a post opened from Home's Astrology Updates goes back to Home (`src/pages/Perks/Perks.jsx`). Build passed and clicked through in the Orca browser.
  - Fifth: Instant Call/Chat details page Back returns to the previous page, and the Call / Chat / History tabs are history steps (`src/pages/Instant/InstantDetails.jsx`, `src/pages/InstantList/InstantList.jsx`). Build passed and clicked through in the Orca browser.

- **Navbar Profile tab removed, not yet committed:** `src/components/Navbar/Navbar.jsx`; notes in `corrections/navbar-profile-tab-correction.md`. Build passed and clicked through in the Orca browser.

- **Profile page: Saved Posts, not yet committed:** My Activity section removed; Saved Posts moved up and opens the saved list, renamed from "Saved Astro Journals" (`src/pages/Profile/Profile.jsx`, `SavedJournals/SavedJournals.jsx`, `Perks/Perks.jsx`); notes in `corrections/profile-saved-posts-correction.md`. Build passed and clicked through in the Orca browser. The data files and CSS keep their old "journal" names. Also: "✓ Verified" removed from the Profile header (`Profile.jsx`, `Profile.css`).

- **Kundli tabs by profile type, not yet committed:** Myself / Family / Others tabs with counts, default Myself, Add preselects the type; in the Add form the Other type button is gone and "Other Family Relationship" opens a text field (`src/pages/Kundli/Kundli.jsx`, `Kundli.css`). The Others tab, Arun and the quick-add in `data/savedProfiles.js` were left unchanged on purpose; notes in `corrections/kundli-profile-tabs-correction.md`. Build passed and clicked through in the Orca browser; empty-tab message not tested.

- **Privacy: "Who can view your profile?" removed, not yet committed:** label and Public/Followers/Subscribers checkboxes gone; Fine-tune stays and uses the default audiences (`src/pages/Profile/Privacy.jsx`); notes in `corrections/privacy-profile-visibility-correction.md`. Build passed and checked in the Orca browser. `user-markdowns-flows/18-profile-and-settings.md` section E is now out of date.

- **My Plans: simpler View Details, not yet committed:** the "Subscription details" window is a short summary (plan, valid dates, status with days left, auto-renew, benefit questions left, posts unlocked, payments) that fits without scrolling (`src/pages/Perks/Perks.jsx`, `Perks.css`); notes in `corrections/my-plans-subscription-details-correction.md`. Build passed and checked in the Orca browser. No extra perks were invented; add more only with confirmed wording. Manage Plan now offers every other tier as an upgrade or downgrade (Silver: Gold, Platinum; Gold: Platinum, Silver; Platinum: Gold, Silver), tested by clicking.

- **My Plans: payment details popup, not yet committed:** each row in Payment history is clickable and opens a "Payment details" popup (type-specific details, "Back to payments") (`src/pages/Perks/Perks.jsx`, `Perks.css`); notes in `corrections/my-plans-payment-details-correction.md`. Build passed and clicked through in the Orca browser. No invoice/GST/transaction ID shown (not in the app data).

- **Profile: Default Language and Reminder Preferences rows removed, not yet committed:** only the two rows (`src/pages/Profile/Profile.jsx`); their screens and routes are still in the code (`LanguageScreen.jsx`, `ReminderPrefs.jsx`) but unlinked; notes in `corrections/profile-settings-rows-correction.md`. Build passed and checked in the Orca browser. `user-markdowns-flows/18-profile-and-settings.md` is out of date.

- **Instant Call and Chat merged, not yet committed:** one "Instant Call & Chat" tab plus History; every available row has Call Now and Chat Now with both rates; busy rows have a Call | Chat switch for Notify me / waiting list; `/services/call` and `/services/chat` both open the merged tab (`src/pages/InstantList/InstantList.jsx`, `Instant/InstantRow.jsx`, `InstantList/InstantList.css`); notes in `corrections/instant-call-chat-merge-correction.md`. Build passed and clicked through in the Orca browser. `user-markdowns-flows/08-instant-call.md`, `09-instant-chat.md` and `10-instant-history.md` are now out of date.

- **Edit Profile: photo upload and code check, not yet committed:** real file picker for the photo (JPG/PNG/WEBP, 5 MB, session-only, shown on Edit and Profile hub); changing mobile/email now first confirms the current one with a code, then new value + code; Add path skips the confirm step (`src/pages/Profile/EditProfileScreen.jsx`, `Sheets.jsx`, `Security.jsx`, `Profile.jsx`, `profileData.js`, `Profile.css`); notes in `corrections/profile-photo-and-contact-otp-correction.md`. Build passed and clicked through in the Orca browser; Add path not tested. Edit Profile still shows "Verified" on a contact that is "Not added" (not changed).

- **Place of birth search, not yet committed:** the Add/Edit Birth Profile place is a search box over a bundled India city list, "Use … as typed" for any other place, and now required; profiles store the place text (demo index values converted by `placeStr`) (`src/pages/Kundli/Kundli.jsx`, `kundliData.js`, `Kundli.css`, `src/data/savedProfiles.js`, `src/pages/Appointment/Appointment.jsx` suggestions and save check only); notes in `corrections/place-of-birth-search-correction.md`. Build passed and clicked through for the Kundli form; Appointment and Perks forms not clicked, no arrow-key selection yet.

- **Edit Profile details and language, not yet committed:** Edit Profile shows Gender, Date of birth and Place of birth from/to the My Self birth profile; Language is English and Tamil only; the place search box is now the shared `src/components/PlaceField/`; the older, unrouted `src/pages/EditProfile/EditProfile.jsx` got the same language list and a Place row (build only); notes in `corrections/profile-edit-details-and-language-correction.md`. Clicked through for the new page; create-My-Self path and phone width not tested.

## Where to look
- Flow documents (how each screen works today): `user-markdowns-flows/` (start at `00-index.md`). Its "Things found in the code" section lists known gaps that have not been fixed.
- Correction notes: `corrections/`.

## Working tips
- Run: `npm run dev` in `gateway/`, then open `http://localhost:5170/user/`. Live clicking: the `orca` CLI (`orca skills get orca-cli --reference browser`).
- Demo login: the session is stored in localStorage under `astroconnect.demo.session`.
- New back buttons: use `useGoBack(fallback)` from `BackButton.jsx`; don't hard-code a page.
- Inner steps (tabs, an opened post, form steps): use `useStep` so the browser's back button also returns one step at a time.

## Next
- Commit the fourth, fifth, navbar, Saved Posts, Kundli tab, Privacy and My Plans (details, payments) Profile rows, Instant merge, Edit Profile, Place of birth and Edit Profile details corrections after the user approves the file list.
- Keep this note up to date at the end of each task (see `CLAUDE.md` in this folder).
