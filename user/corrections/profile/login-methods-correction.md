# Login methods: clear Mobile number and Google rows (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/profile/security`.
- **Branch:** `user-side`
- **Correction list item:** 18

## 1. The problem

One row mixed three things ("Mobile / email + password") and did not say which number is used. Google had a plain globe icon and a "Manage" button that did not say what it does.

## 2. The change

1. **Mobile number** row: phone icon, the masked number, "Sign in with this number and your password." and **On**. With no number saved it shows "Not added".
2. **Google** row: Google logo, the linked address, "Sign in with one tap, no password." and **Linked** with **Unlink**, or **Not linked** with **Link**.
3. A small line below: "You can also use your email with the same password."
4. The confirmation window is now "Unlink Google?" or "Link Google?" with shorter text.

**Reason for password, not OTP:** password is what works on the login page today; OTP there is only a demo and does not sign anyone in. The login method is still an open question in the specification (P-02-01), so no document was changed.

## 3. Files changed (`user/src/pages/Profile/`)

- `Security.jsx`, `Sheets.jsx`, `ui.jsx` (Google logo)

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Both rows, desktop and 390 px | Shown as described; no sideways scrolling at 390 px |
| Unlink → Cancel | Nothing changes |
| Unlink, then Link again | Row and message change each time |

Not tested: an account with no mobile number or email, dark mode.

## 5. Not changed

The main login page (Google, Facebook, Instagram, Phone OTP) is in `gateway/`, shared by all three apps, and needs the other teams' agreement.

## Later change (2026-12-23)

Both rows can now be clicked, and unlinking Google asks for a code. See [login activity](login-activity-correction.md).
