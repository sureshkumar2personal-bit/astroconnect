# Login methods and login activity: clickable and safer (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `/user/profile/security`.
- **Branch:** `user-side`
- **Correction list item:** follow-up to US-18

## 1. The problem

The login method rows could not be clicked, Google was unlinked with one tap, and only all other devices together could be logged out, without a question. The Google choice and logged-out devices came back after leaving Profile.

## 2. The change

1. **Mobile number** opens a window with Change number and Change password. It always stays on, so the user is not locked out (the user's decision).
2. **Google** opens a window with the linked address. Unlinking explains what changes and asks for a code sent to the mobile number (the user's decision). Without a mobile number it is blocked and offers Add mobile number.
3. **Login activity:** each other device has its own Log out button; "Log out from other sessions" stays. Both ask first. After a logout, "Was it not you? Change your password" is shown.
4. Phone, tablet and computer have their own icon; "This device" is on the right and no longer touches the name.
5. The Google choice and logged-out devices are kept in the browser.

## 3. Files changed (`user/src/pages/Profile/`)

`Security.jsx`, `Sheets.jsx`, `ui.jsx`, `profileData.js`, `Profile.jsx`

## 4. Tested

Build passes. Every window and button above, empty and too short codes, Cancel, leaving the page, reload, and no mobile number; desktop and 390 px without sideways scrolling; light and dark.

Not tested: tablet width, screen reader.

## 5. Known limits

Demo only: devices are samples, no real code is sent (any 4 to 6 digits work), and real logout needs the backend. A changed mobile number or email is still not kept after leaving Profile.

## Later change: several Google accounts (2026-12-23)

**Asked by the user:** the Google window has + (top right) to add an account, Remove, Change password and Close.

1. Up to **3** Google accounts (the user's decision); at 3 the + is greyed out. The same Gmail, also without dots or with capitals, cannot be added twice.
2. **Remove** replaces Unlink Google and still asks for a code. The last account cannot be removed without a mobile number. With other accounts left and no mobile number, the code goes to the email.
3. **Change password** changes the AstroConnect password, not the Google one (the user's decision); the window says so.
4. The accounts are kept in the browser. An older "unlinked" choice is still respected.

The app never asks for a Google password. In the real app, + opens Google's own account chooser.

**Files:** new `GoogleSheet.jsx`; `Sheets.jsx`, `Security.jsx`, `ui.jsx`, `profileData.js`, `Profile.jsx`, `Profile.css`.

**Tested:** build passes; add (empty, not Gmail, the same account), remove, cancel, code, 3-account limit, no accounts, no mobile number, leaving the page and an older saved choice; desktop and 390 px without sideways scrolling; light at 500 px, dark at 390 px. Not tested: tablet width, screen reader.
