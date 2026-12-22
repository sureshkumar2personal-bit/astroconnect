# Privacy & Visibility: "Who can view your profile?" removed (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/profile/privacy`.
- **Branch:** `user-side`

## 1. The change

In the **Profile visibility** section the "Who can view your profile?" label and its three checkboxes (Public, Followers, Subscribers) were removed.

Still there: the "Profile visibility" heading, the **Fine-tune what each audience sees** row with its dropdowns, and the note "Wallet, payments and account details are never visible to others."

**Side effect:** the audience choice can no longer be changed on this screen. It stays at its default (Followers + Subscribers), so the Fine-tune dropdowns offer Followers, Subscribers, Followers & Subscribers and Only me.

## 2. File changed

- `user/src/pages/Profile/Privacy.jsx` (the label, checkboxes, the unused audience-toggle helper and its import).

## 3. Test results

| Test (Orca browser) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Privacy page | "Profile visibility" heading, then the Fine-tune row; no checkboxes |
| Fine-tune row | Expands to its dropdowns (Profile details, Profile photo, Following list, Subscriptions, Public activity / profile info) |
| Change "Profile details" to Only me | Value changes |

Not tested: phone width.

## 4. Not updated

`user/user-markdowns-flows/18-profile-and-settings.md` (section E) still describes the checkboxes; it was left alone on purpose.
