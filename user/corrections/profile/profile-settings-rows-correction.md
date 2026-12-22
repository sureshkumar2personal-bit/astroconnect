# Profile page: Default Language and Reminder Preferences rows removed (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/profile`.
- **Branch:** `user-side`

## 1. The change

In the **Account Settings** group on the Profile page, the **Default Language** and **Reminder Preferences** rows were removed. The group now has Notification Preferences, Login & Security and Privacy & Visibility.

## 2. Left in place on purpose

- The two screens themselves (`pages/Profile/LanguageScreen.jsx`, `pages/Profile/ReminderPrefs.jsx`) and their routes (`/user/profile/language`, `/user/profile/reminders`) were not removed. Nothing in the app links to them any more; typing the address still opens them.
- `user/user-markdowns-flows/18-profile-and-settings.md` still describes both rows.

## 3. File changed

- `user/src/pages/Profile/Profile.jsx`

## 4. Test results

| Test (Orca browser) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Profile page | Account Settings shows only Notification Preferences, Login & Security, Privacy & Visibility; Deactivate and Delete Account follow |
| Click each of the three rows | Each opens its screen; browser back returns to Profile |

Not tested: phone width.
