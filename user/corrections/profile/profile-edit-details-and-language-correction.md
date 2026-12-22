# Edit Profile: gender, date and place of birth; language English and Tamil (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/profile/edit`.
- **Branch:** `user-side`

## 1. The problems
1. Edit Profile had no gender, date of birth or place of birth.
2. Language offered 6 choices.

## 2. The change
1. Edit Profile now shows **Gender**, **Date of birth** and **Place of birth** (same search box as Add Birth Profile, any place can be typed) between the contacts and Language.
2. The values come from the user's **My Self** birth profile. **Save Changes** updates that profile, so Edit Profile and Birth Profiles never disagree. If there is no My Self profile yet, saving creates one only when date and place of birth are filled (birth time stays unknown until added on the Birth Profile page).
3. Language is only **English** and **Tamil** (Edit Profile and the unlinked Account Settings Language screen). Any other saved language shows as English.
4. The place search box is now a shared component, `user/src/components/PlaceField/`, used by Add Birth Profile and Edit Profile.
5. The older page `user/src/pages/EditProfile/EditProfile.jsx` got the same two-language list and a Place of birth row from My Self. **No screen links to it** (it is imported in `App.jsx` but never routed), so this is checked by build only.

## 3. Files changed (all under `user/src/`)
- `pages/Profile/EditProfileScreen.jsx`, `Profile.jsx`, `profileData.js`
- `components/PlaceField/PlaceField.jsx`, `PlaceField.css` (new)
- `pages/Kundli/Kundli.jsx`, `Kundli.css` (search box moved out to the shared component)
- `pages/EditProfile/EditProfile.jsx`

## 4. Test results
| Test (Orca browser) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Open Edit Profile | Gender Female, date 14 Mar 1992, place "Chennai, Tamil Nadu, India" (from My Self) |
| Language list | English, Tamil |
| Type "madur", pick Madurai, Save | Profile page opens; Kundli view of the My Self profile shows "Madurai, Tamil Nadu, India" |
| Add Birth Profile place search after the move | Suggestions show and are styled |

Not tested: creating My Self from Edit Profile when none exists, the older EditProfile page (not reachable), phone width.
