# Edit Profile: photo upload and code check before changing mobile or email (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/profile/edit`.
- **Branch:** `user-side`

## 1. The problems

1. **Change** on the profile photo did not open a file picker; it only showed "New photo selected" and nothing was uploaded.
2. Changing the mobile number or email asked for the new value straight away, with no check that the user owns the current one.

## 2. The change

### Profile photo
- **Upload photo** opens the browser's file picker. Allowed: JPG, PNG or WEBP, up to 5 MB. Anything else shows "Choose a JPG, PNG or WEBP picture." or "The picture is larger than 5 MB."
- The chosen picture shows in the circle at once; **Save Changes** keeps it and it also shows on the Profile page avatar. **Remove** clears it.
- The picture is kept for the session only (like the other Profile settings in this prototype). The top-bar avatar still shows initials.

### Mobile number and email (Edit Profile and Login & Security)
Changing an existing contact is now:

| Step | What the user does |
| --- | --- |
| 1 of 2 · Confirm it's you | "We'll send a code to your current mobile number (+91 ••••• 3210)" → **Send code** → enter the code → **Verify** |
| 2 of 2 · New number or email | Enter the new value → **Send code** → enter the code → **Verify**; the contact is updated |

If no number or email exists yet, the button says **Add** and the flow starts at the new value (no confirm step). Codes are simulated: any 4–6 digits are accepted, and "Resend code" shows a toast.

## 3. Files changed (all under `user/src/pages/Profile/`)

- `EditProfileScreen.jsx` (photo upload, Change/Add buttons)
- `Sheets.jsx` (the four-step contact sheet)
- `Security.jsx` (starts the same flow)
- `Profile.jsx` (hub avatar and Edit starting values)
- `profileData.js` (photo limits, flow start helper)
- `Profile.css` (picture inside the avatar circle)

## 4. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Upload a text file | "Choose a JPG, PNG or WEBP picture." |
| Upload a 6 MB PNG | "The picture is larger than 5 MB." |
| Upload a small PNG, then Save Changes | Shown in the Edit circle, then on the Profile page avatar |
| Change mobile number | Confirm step (masked number) → code → new number step (bad number rejected) → new code → updated to +91 ••••• 6780 |
| Change email from Login & Security | Same steps (bad email rejected) → updated to n•••@example.com |
| Cancel in the sheet | Sheet closes, contact unchanged |
| Browser reload | Demo values back to the originals (session-only) |

Not tested: the **Add** path (the demo account already has both contacts), phone width, a wrong code (any 4–6 digits are accepted by design).
Seen but not changed: the Edit Profile rows show a "Verified" badge even when a contact is "Not added".
