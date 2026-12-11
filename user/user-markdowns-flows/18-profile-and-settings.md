# 18. Profile and settings

**Route(s):** `/profile` (hub), `/profile/edit`, `/profile/notifications`, `/profile/security`, `/profile/privacy`, `/profile/language`, `/profile/reminders`, `/profile/deactivate`, `/profile/delete`; `/edit` redirects to `/profile/edit` · **Main code:** `user/src/pages/Profile/Profile.jsx`, `EditProfileScreen.jsx`, `NotifPrefs.jsx`, `Security.jsx`, `Privacy.jsx`, `LanguageScreen.jsx`, `ReminderPrefs.jsx`, `DeactivateAccount.jsx`, `DeleteAccount.jsx`, `Sheets.jsx`, `ui.jsx`, `profileData.js` (all in `user/src/pages/Profile/`); `user/src/pages/EditProfile/EditProfile.jsx` (older page, imported in `App.jsx` but not routed); logout in `user/src/auth/session.js`

## What it is for
The Profile hub shows the user's name and verified mobile and links to their content and account settings. Sub-screens let the user edit the profile, manage login and security, privacy, notification and reminder preferences, language, and deactivate, delete or log out.

## Where the user comes from
- Navbar profile menu / "View profile" (`go('profile')`), see [Navbar](03-navbar-and-navigation.md).
- Back buttons on Kundli, Help, Saved Journals and `/notifs` return to `/profile`.
- Old link `/edit` → `/profile/edit`.
- Notification "New login to your account" etc. (Security category) opens `/profile/security`.

## Screens and sections
- **Hub:** avatar (initials, or "+" when photo removed), name, masked mobile "· ✓ Verified", "Edit Profile"; birth-details cue; group (Birth Profiles & Kundli, Help & Support); "My Activity" group (Subscriptions & Plans, Saved Posts, Saved Astro Journals, My Astrologers, Benefits & Contents); "Account Settings" group (Notification Preferences, Login & Security, Privacy & Visibility, Default Language with current value, Reminder Preferences); danger group (Deactivate Account, Delete Account); Logout.
- Each sub-screen has a back arrow and title. Unknown sub-path shows "This screen was not found."
- Modal sheets (close on Cancel, Escape or outside click): verify contact, recover, reset password, Google, logout, deactivate, delete final, Kundli consent.

## Step-by-step flow

### A. Hub links
| Row | Goes to |
|---|---|
| Birth Profiles & Kundli | `/kundli` |
| Help & Support | `/help` |
| Subscriptions & Plans | `/perks/plans` |
| Saved Posts | `/perks/contents` |
| Saved Astro Journals | `/journals` |
| My Astrologers | `/follow` |
| Benefits & Contents | `/perks/benefits` |
| Notification Preferences … Reminder Preferences | `/profile/<screen>` |
| Deactivate / Delete Account | `/profile/deactivate`, `/profile/delete` |
| Logout | opens logout sheet |

Birth-details cue: if there is no Self birth profile → "Add your birth details" (`/kundli/new`); if Self has no time or time unknown → "Add your birth time" (`/kundli/<id>/edit`).

### B. Edit Profile (`/profile/edit`)
1. Opens with the saved name, language, theme (current app theme) and photo state.
2. Photo: "Change" marks a photo as set (toast "New photo selected"); "Remove" clears it (avatar shows "+").
3. Full name text box.
4. Mobile and Email rows show masked values, a "Verified" badge and "Change" (opens the verify sheet, see D).
5. Language select and Theme (Light / Dark).
6. "Save Changes": if name is empty → error. Else saves name (app-wide), language and photo, switches theme if changed, toast "Profile updated" and back to `/profile`. The app-level save also shows its own toast "Profile saved".
7. "Cancel" returns to `/profile` without saving.

### C. Login & Security (`/profile/security`)
1. **Contact information:** Mobile and Email rows (masked; "Verified" badge; "Change" or "Add"). "Lost access to your mobile or email?" opens the recovery sheet (two options, each closes with a toast).
2. **Password & recovery:** "Change password" (sub "Last changed 3 months ago") expands a form: Current password, New password (live strength), Confirm. "Update password" checks rules, then toast "Password updated" and the form closes and clears.
3. "Forgot / reset password" sheet: step 1 choose Mobile or Email → "Send code"; step 2 code + new password + confirm → "Reset password" → toast "Password reset".
4. **Login methods:** "Mobile / email + password" (badge Active); "Google" (Linked / Not linked) with "Manage" → sheet to Link or Unlink → toast.
5. **Login activity:** 3 sample sessions (current marked "This device"). "Log out from other sessions" removes the others, toast.

### D. Verify contact sheet (mobile or email)
1. Step 1: enter new value → "Send code". Mobile must be 10 digits (spaces ignored); email must look like `a@b.c`.
2. Step 2: enter 4–6 digit code ("Resend code" shows a toast) → "Verify". The value is updated, toast "<Mobile number|Email> verified and updated".

### E. Privacy & Visibility (`/profile/privacy`)
1. **Profile visibility:** "Who can view your profile?" checkboxes Public, Followers, Subscribers. Public is exclusive (ticking it unticks the others; ticking Followers or Subscribers unticks Public). At least one must stay on.
2. "Fine-tune what each audience sees" expands 7 selects (Profile details, Profile photo, Followers list, Following list, Subscriptions, Followed / subscribed hashtags, Public activity / profile info). Options depend on the chosen audiences.
3. **Privacy controls:** "Show only first name to astrologers" switch; "Share Kundli only for selected paid services" switch — turning on opens a consent sheet (must tick "I consent to this." then "Allow"); turning off is immediate. "Blocked accounts" expands a list with "Unblock".
4. **Data & consent:** switches Usage analytics, Personalised recommendations, Marketing communications; "Kundli sharing consent" with "Withdraw" when given; "Download my data" → "Request": status goes Requested → Preparing (after 1.8 s) → Ready (after 3.8 s). Button is disabled while Requested or Preparing.

### F. Notification Preferences (`/profile/notifications`)
1. **All notifications:** "All optional sources" master switch. Off saves the current choices and turns all optional sources off; on restores the saved choices (or defaults if none were on).
2. **Channels:** Push notifications, In-app notifications switches, with a note that explains the result.
3. **Notification sources:** one row per source. Critical ones show "Always on" and a locked switch. Optional ones toggle.
4. "Reset to defaults" sets push and in-app on and all sources to defaults.

### G. Default Language (`/profile/language`)
Radio list; choosing one saves at once with a toast. The hub row shows the current language.

### H. Reminder Preferences (`/profile/reminders`)
1. Daily Insight "Reminder time" (time input) → toast "Reminder time saved".
2. Atonement / Remedy reminder switch (toast on change) and its time (disabled when the switch is off).

### I. Deactivate Account (`/profile/deactivate`)
1. Info note, card "Take a break, keep your account", button "Deactivate account".
2. Sheet "Deactivate your account?" → "Deactivate". A warning note appears with "Reactivate now" (toast "Account reactivated"). Button is disabled while deactivated.

### J. Delete Account (`/profile/delete`)
1. Note and card; "Review account impact".
2. Impact list (7 items) with badges. "Open support tickets" uses the live count of open tickets from Help. If not resolved: error note and "Mark all resolved"; then "Continue".
3. Warning note, optional Reason select, checkbox "I understand this is permanent." → "Request deletion" (disabled until ticked).
4. Final sheet: type `DELETE` exactly → "Submit request". Note "Deletion request recorded." appears and the flow resets to the start.

### K. Logout
Hub "Logout" → sheet "Log out of AstroConnect?" → "Log out" removes the demo session from localStorage and loads `/login`.

## Flow diagram
```text
/profile (hub)
  ├─ Edit Profile ─► Save (name required) ─► toast ─► /profile
  ├─ Login & Security ─► change pw | reset pw sheet | verify contact sheet | Google sheet | log out other sessions
  ├─ Privacy ─► audiences ─► fine-tune ─► consent sheet ─► data request (Requested→Preparing→Ready)
  ├─ Notification Prefs ─► master switch | channels | sources (critical locked) | reset
  ├─ Language / Reminders ─► saved at once (kept in browser)
  ├─ Deactivate ─► confirm sheet ─► deactivated (Reactivate now)
  ├─ Delete ─► impact review ─► resolve ─► reason + ack ─► type DELETE ─► request recorded
  └─ Logout ─► confirm sheet ─► /login
```

## Rules and limits
- Full name required (Edit Profile).
- Password: at least 8 characters including a number; new and confirm must match; current password must be entered (change only).
- Strength label: "Strong" if 12+ chars; "Good" if 8+ with a number; "Weak" otherwise; "–" when empty.
- Verification / reset code: 4–6 digits (any digits accepted). Mobile: exactly 10 digits. Email: `something@something.something`.
- Masking: mobile "+91 ••••• 3210"; email "p•••@example.com".
- Languages: English, Tamil, Hindi, Malayalam, Telugu, Marathi.
- Saved in browser (`ac-profile-prefs-v1`): language, daily reminder time, remedy reminder on/off and time. All other Profile settings reset when the Profile page is left and reopened.
- Audience fine-tune options: Public → Everyone, Only me. Followers + Subscribers → Followers, Subscribers, Followers & Subscribers, Only me. Only Followers → Followers, Only me. Only Subscribers → Subscribers, Only me.

**Notification sources:**

| Source | Critical (always on) | Default | Warning text in code |
|---|---|---|---|
| Appointments | Yes | on | You may miss reminders for your upcoming appointments. |
| Text Questions | Yes | on | — |
| Instant Call & Chat | No | on | — |
| Live Sessions | No | on | — |
| Subscriptions | Yes | on | — |
| Posts and updates from astrologers you follow | No | on | — |
| Remedy Tracker | No | on | — |
| Payments & Wallet | Yes | on | You may miss payment, refund and wallet alerts. |
| Security | Yes | on | You may miss alerts about new logins and your account's safety. |
| Account alerts | Yes | on | You may miss important notices about your account. |
| Offers and promotions | No | off | — |

Warning texts only show for a source that is off; all four sources that have one are critical and locked on, so they never show in practice.

**Data request statuses:** Not requested → Requested → Preparing → Ready.

**Delete impact items (sample):** Active appointments (1 upcoming: 3 Dec, 6:00 PM), Pending text questions (1 awaiting an answer), Active subscriptions (2 subscriptions), Wallet balance (₹240.00 remaining), Pending refunds (1 refund of ₹150 in progress), Open disputes (None → Clear), Open support tickets (live count). Badges: Clear / Action needed / Resolved.

**Delete reasons:** I no longer need the service; Privacy concerns; Switching to another app; Other.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Badge/Status label | Hub under name | ✓ Verified |
| Info/Indicator | Birth details incomplete | Birth details incomplete. Add your birth details / Add your birth time |
| Error | Unknown sub-screen | This screen was not found. |
| Toast | Edit: Change photo | New photo selected |
| Error | Edit: empty name | Full name is required. |
| Toast | Edit saved | Profile updated (plus app toast "Profile saved") |
| Badge/Status label | Contacts | Verified |
| Info/Indicator | No contact | Not added |
| Placeholder/Helper text | Change password row | Last changed 3 months ago |
| Placeholder/Helper text | New password | Strength: `<Strong/Good/Weak/–>` · min 8 characters with a number |
| Error | Change pw, no current | Enter your current password. |
| Error | Weak new password | Use at least 8 characters including a number. |
| Error | Mismatch | Passwords do not match. |
| Toast | Password changed | Password updated |
| Confirmation dialog | Verify sheet title | Change/Add mobile number / Change/Add email address |
| Error | Bad mobile | Enter a valid 10-digit number. |
| Error | Bad email | Enter a valid email address. |
| Info/Indicator | Verify step 2 | A verification code was sent. Enter the 4–6 digit code. |
| Error | Bad code | Enter the 4–6 digit code. |
| Toast | Resend code | Code resent |
| Toast | Contact verified | Mobile number verified and updated / Email verified and updated |
| Confirmation dialog | Recovery | Lost access to a contact? — If you still have another verified contact, use it to confirm it’s you and add a new one. If you have neither, the Platform team can review your request. |
| Toast | Recovery options | Code sent to your other verified contact / Request sent to Platform Support |
| Info/Indicator | Reset step 1 | We’ll send a reset code to your verified contact. |
| Placeholder/Helper text | Reset code label | Code (any 4–6 digits) |
| Toast | Reset done | Password reset |
| Info/Indicator | Login methods | Sign in with your verified contact and password. / Linked to priya.raman@gmail.com. Sign in with one tap. / Link Google to sign in with one tap. |
| Badge/Status label | Login methods | Active / Linked / Not linked / This device |
| Confirmation dialog | Google sheet | Unlinking Google means you will sign in with your mobile/email and password. Your account and data stay the same. / Link your Google account to sign in without a password. |
| Toast | Google | Google unlinked / Google linked |
| Toast | Sessions | Logged out from other sessions |
| Empty state | No other sessions | No other active sessions. |
| Toast | Privacy: last audience unticked | Choose at least one audience |
| Info/Indicator | Privacy note | Wallet, payments and account details are never visible to others. |
| Placeholder/Helper text | Personalised recommendations | Use your activity to suggest astrologers and content. |
| Toast | Unblock | `<name>` unblocked |
| Empty state | No blocked | No blocked accounts. |
| Confirmation dialog | Kundli consent | Share Kundli for selected paid services? — Your Kundli is shared only with the astrologer you book, only for that paid service, and each share appears in Sharing History. (checkbox "I consent to this.") |
| Toast | Consent given | Kundli sharing allowed for selected paid services |
| Info/Indicator | Consent given | Given for selected paid services only. |
| Toast | Withdraw consent | Consent withdrawn |
| Toast | Data request | Data request submitted |
| Info/Indicator | Data status | Status: Requested / Preparing / Ready |
| Placeholder/Helper text | Master switch on | Turn this off to stop every optional source at once. |
| Placeholder/Helper text | Master switch off | Every optional source is off. Turn this on to bring your choices back. |
| Warning | All optional off | All optional sources are off. Always-on alerts still reach you. |
| Toast | Master off / on | All notification sources turned off / Notifications turned back on |
| Info/Indicator | Channels note | Push is off: no push alerts are sent. / Updates still appear in your Notifications inbox. / In-app is off: updates will not appear in the inbox. |
| Info/Indicator | Locked source | Always on |
| Info/Indicator | Sources note | Appointment, question, payment and wallet, subscription, security and account alerts are always on. The other sources can be turned off on their own. |
| Toast | Reset prefs | Notification preferences reset to defaults |
| Toast | Language | Default language set to `<language>` |
| Toast | Reminder time | Reminder time saved |
| Info/Indicator | Remedy reminder | On / Off: you will not be reminded to do your atonement. |
| Toast | Remedy switch | Atonement reminder turned off / Atonement reminder turned on |
| Info/Indicator | Reminders note | Reminders arrive through the notification channels you have switched on. |
| Warning | Deactivate info | Deactivating hides your profile from astrologers and others until you log in again. Nothing is deleted. |
| Info/Indicator | Deactivate card | Take a break, keep your account — You can reactivate at any time by logging in. |
| Confirmation dialog | Deactivate | Deactivate your account? — Your profile will be hidden. You can reactivate by logging in again. |
| Warning | Deactivated | Account deactivated. Log in again to reactivate. Reactivate now |
| Toast | Reactivate | Account reactivated |
| Warning | Delete info | Deleting your account is permanent and cannot be undone. |
| Info/Indicator | Delete card | Delete your account for good — This cannot be undone. Financial, legal and transaction records may be kept as required. |
| Badge/Status label | Impact | Clear / Action needed / Resolved |
| Info/Indicator | Open tickets | `<n>` ticket is open / `<n>` tickets are open / None |
| Error | Unresolved impact | Resolve the items above before you can continue. |
| Warning | Delete step 2 | Warning: deleting removes your profile, birth profiles, Kundli and saved documents. |
| Placeholder/Helper text | Reason | Select a reason |
| Confirmation dialog | Final delete | Final confirmation — Type DELETE to submit your deletion request. |
| Success | Delete requested | Deletion request recorded. |
| Confirmation dialog | Logout | Log out of AstroConnect? — You’ll need to log in again to access your account. |

## Links to other flows
[Login and session](01-login-and-session.md) · [Navbar](03-navbar-and-navigation.md) · [Kundli and birth profiles](17-kundli-birth-profiles.md) · [Help and support](19-help-and-support.md) · [Saved journals](20-saved-journals.md) · [Perks and benefits](13-perks-and-benefits.md) · [My Astrologers](14-my-astrologers.md) · [Activity and notifications](16-activity-and-notifications.md)

## Demo / not connected yet
- Everything in the Profile section is simulated; code comments say "nothing here changes the real account".
- Mobile, email, Google account, sessions and blocked accounts are sample data. No code is sent; any 4–6 digits work.
- Password change/reset, deactivate, delete, data download and recovery only change local screen state.
- Notification and reminder preferences do not affect which notifications appear.
- Default language is saved but the app text does not change language.
- The photo "Change" button does not open a file picker; it only toggles the initials avatar.
- `user/src/pages/EditProfile/EditProfile.jsx` (older edit page with gender, date of birth, city, privacy switches, disabled "Delete account" and "Request" buttons titled "Coming soon") is imported but has no route; `/edit` goes to `/profile/edit` instead.
