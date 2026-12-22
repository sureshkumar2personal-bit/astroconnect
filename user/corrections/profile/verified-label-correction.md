# Verified label removed from contacts (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/profile/edit`.
- **Branch:** `user-side`
- **Correction list item:** 2

## 1. The problem

The "Verified" badge was still shown beside the mobile number and email, even when a contact was "Not added".

## 2. The change

1. The badge is removed from both rows on Edit Profile and Login & Security. The Change / Add buttons are unchanged.

## 3. Files changed (under `user/src/`)

- `pages/Profile/EditProfileScreen.jsx`
- `pages/Profile/Security.jsx`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Edit Profile and Login & Security | No "Verified" badge; both Change buttons shown |
| Phone width (390 px) | No sideways scrolling |

Not tested: dark mode.
