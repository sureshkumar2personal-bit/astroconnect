# Sharing consent: history removed, consent shown once (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/kundli/p1`.
- **Branch:** `user-side`
- **Correction list item:** 10

## 1. The change

1. The **Sharing history & consent** heading and its list are removed from the Birth Profile Details page.
2. The bottom text "Kundli is shared only with your consent and only for the selected paid service." is removed.
3. The sample sharing data is deleted. The page now ends with **Uploaded documents**.
4. Privacy & Visibility showed the same consent twice. The "Kundli sharing consent" row is removed; the switch **Share Kundli only for selected paid services** stays. Turning it off withdraws the consent and shows "Consent withdrawn".
5. The consent window no longer mentions "Sharing History".

**Reason:** the user asked for this section to be removed from the page.

## 2. Decision D-37

D-37 was amended on 2026-12-22: the page does not show a sharing history or consent list. The consent rule is unchanged: birth details are shared only with the user's consent for the paid service. Consent is still asked for before a Personal Question, and the consent settings stay on Privacy & Visibility.

## 3. Files changed

- Code (`user/src/pages/Kundli/`): `Kundli.jsx`, `kundliData.js`
- Code (`user/src/pages/Profile/`): `Privacy.jsx`, `Sheets.jsx`
- Documents (`docs/01-user-app/`): `00_USER_APP_REVIEW_LIST.md`, `13_BIRTH_PROFILES_AND_KUNDLI.md`

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Myself profile, desktop | No sharing section or consent text; page ends with Uploaded documents |
| Others profile, 390 px | Same; no sideways scrolling |
| Privacy: turn the switch on, consent, allow, turn off | Works; "Consent withdrawn" shown; no second consent row |

Not tested: dark mode.
