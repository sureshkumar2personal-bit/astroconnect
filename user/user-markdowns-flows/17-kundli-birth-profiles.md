# 17. Kundli and birth profiles

**Route(s):** `/kundli` (list), `/kundli/new` (add), `/kundli/:id` (view), `/kundli/:id/edit` (edit) · **Main code:** `user/src/pages/Kundli/Kundli.jsx`, `user/src/pages/Kundli/kundliData.js`, `user/src/data/savedProfiles.js`

## What it is for
The user keeps birth details for self, family members and others. Each profile shows a sample Kundli (charts and key signs), uploaded documents, and a history of when the Kundli was shared with astrologers.

## Where the user comes from
- Profile hub row "Birth Profiles & Kundli" (`/kundli`).
- Profile hub cue "Birth details incomplete." with "Add your birth details" (`/kundli/new`) or "Add your birth time" (`/kundli/<self id>/edit`).
- Appointment booking also reads these saved profiles and can add a new one (`addProfileFromDetails` in `savedProfiles.js`, used by `Appointment.jsx`) — see [Appointments](07-appointments.md).

## Screens and sections
- **List:** back to Profile, title "Birth Profiles & Kundli", heading "Saved birth profiles (n)", "Add Birth Profile" button, one row per profile (initials avatar, name, type badge, date of birth · place, "View Kundli", "⋮" menu with Edit / Delete), empty state.
- **Add / Edit form:** Profile type (Self / Family Member / Other), Relationship (Family Member) or Relationship / label (Other), Full name, Gender, Date of birth, Time of birth, "I don’t know the birth time" checkbox, Place of birth, error line, Cancel / Save Profile.
- **View (Birth Profile Details):** header card (initials, name, type badge, "Added by you" for user-made profiles, Edit), details (Date of birth, Time of birth, Birth place, Gender); chart card (tabs Rasi, Navamsa, Hora, Drekkana, Chandra; 4x4 chart; Moon sign, Lagna, Nakshatra); Uploaded documents; Sharing history & consent; consent note.
- **Delete sheet:** confirm dialog.
- **Toast** at the bottom (2.6 s).

## Step-by-step flow

### A. List
1. Open `/kundli`. All saved profiles are listed (3 sample profiles at start: Priya Raman – Self, Sanu – Family · Daughter, Arun – Other · Friend).
2. Badge text: Self → "Myself"; Family Member → "Family · <relation>"; Other → "Other" or "Other · <label>".
3. "View Kundli" opens `/kundli/<id>`. "⋮" opens a menu (closes on Escape or outside click).

### B. Add a profile
1. Tap "Add Birth Profile" → `/kundli/new` with a blank form (type Self, place Chennai).
2. Choose type. Self sets relation "Self"; Family Member sets relation "Son" and shows a Relationship select; Other clears relation and shows a free text field.
3. Fill Full name, Gender (optional), Date of birth, Time of birth, or tick "I don’t know the birth time" (time field becomes disabled).
4. Choose Place of birth from the fixed list.
5. Tap "Save Profile". If name, date or time (unless unknown) is missing, an error shows. Otherwise the profile is added with an empty document list, toast "Profile saved. Kundli generated." and the app returns to `/kundli`.
6. "Cancel" returns to `/kundli` without saving.

### C. Edit a profile
1. From the "⋮" menu → Edit, or the Edit button on the view → `/kundli/<id>/edit`. The form is filled with the saved values.
2. Same checks as Add. On save: toast "Profile updated. Kundli refreshed." and the app opens `/kundli/<id>`.
3. If the id does not exist: "This profile was not found."

### D. View Kundli
1. `/kundli/<id>` shows details and the Rasi chart by default.
2. Tap a chart tab to switch chart (Rasi, Navamsa, Hora, Drekkana, Chandra). The centre shows "<chart> chart" and the name.
3. Moon sign, Lagna and Nakshatra are shown. When birth time is unknown, Lagna shows "Approximate" and a note appears.

### E. Documents
1. Tap "Upload JPG, PNG or PDF" and pick one file.
2. Only `.jpg`, `.jpeg`, `.png`, `.pdf` names are accepted; otherwise a toast error. Accepted file → added with its size, toast "Document added".
3. "View" shows a text preview line "Preview: <file name>"; button changes to "Hide".
4. "Remove" removes the document at once (no confirmation, no toast).

### F. Sharing history and consent
1. The view lists each share of this profile: astrologer, service, "Consent <date>", and a status badge.
2. There is no button to share, revoke or extend from this page. The rows are fixed sample data.

### G. Delete a profile
1. "⋮" → Delete opens the sheet "Delete this birth profile?".
2. "Cancel", Escape or click outside closes it. "Delete" removes the profile, toast "Birth profile deleted"; if on the view page, the app returns to `/kundli`.

## Flow diagram
```text
Profile hub ──► /kundli (list) ──Add──► /kundli/new ──Save (valid)──► /kundli + toast
                   │  ├─View Kundli──► /kundli/:id ──Edit──► /kundli/:id/edit ──Save──► /kundli/:id
                   │  │                    ├─ chart tabs (Rasi/Navamsa/Hora/Drekkana/Chandra)
                   │  │                    ├─ Upload / View / Remove document
                   │  │                    └─ Sharing history (read only)
                   └─ ⋮ ─► Edit | Delete ──► confirm sheet ──Delete──► removed + toast
```

## Rules and limits
- Required: Full name (trimmed), Date of birth, and Time of birth unless "I don’t know the birth time" is ticked. When unknown, saved time is empty.
- Profile types: Self, Family Member, Other.
- Family relationships: Son, Daughter, Husband, Wife, Father, Mother, Brother, Sister, Other Family Relationship.
- Other: free text label (optional); saved as "Other" if empty.
- Gender options: Prefer not to say (empty), Female, Male, Other. View shows "Not specified" when empty.
- Places (fixed list): Chennai, Tamil Nadu; Coimbatore, Tamil Nadu; Kochi, Kerala; Mumbai, Maharashtra; Hyderabad, Telangana; Bengaluru, Karnataka (all "…, India").
- Documents: one file at a time; JPG, JPEG, PNG or PDF by file name; size shown in KB/MB. No size limit in code.
- No limit on number of profiles; nothing stops deleting the Self profile or adding a second Self.
- Date format "14 Mar 1992"; time "6:42 AM" or "Time unknown"; empty shows "—".
- Appointment booking quick-add: a new profile is Self if none exists, otherwise Other.

**Sharing statuses:**

| Status | Badge tone | Meaning (from sample data) |
|---|---|---|
| Active | green (ok) | Consent currently given for that service |
| Revoked | red (bd) | Consent was taken back |
| Expired | grey (nt) | Consent period ended |

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | List title | Birth Profiles & Kundli |
| Info/Indicator | List heading | Saved birth profiles (`<n>`) |
| Empty state | No profiles | No birth profiles yet — Add your own or a family member’s birth details to generate a Kundli. (button "Add Birth Profile") |
| Badge/Status label | Profile type | Myself / Family · `<relation>` / Other / Other · `<label>` |
| Badge/Status label | User-made profile (view) | Added by you |
| Info/Indicator | Form titles | Add Birth Profile / Edit Birth Profile |
| Placeholder/Helper text | Other label field | e.g. Friend, Colleague |
| Info/Indicator | Checkbox | I don’t know the birth time |
| Error | Save with missing fields | Enter name, date of birth and time of birth (or mark it unknown). |
| Error | Bad id on edit or view | This profile was not found. |
| Toast | Profile added | Profile saved. Kundli generated. |
| Toast | Profile edited | Profile updated. Kundli refreshed. |
| Info/Indicator | View title | Birth Profile Details |
| Info/Indicator | Time unknown | Time unknown |
| Info/Indicator | Lagna when time unknown | Approximate |
| Warning | Time unknown, under chart | Birth time unknown: ascendant-based views are approximate. |
| Info/Indicator | Chart centre | `<chart>` chart |
| Empty state | No documents | No documents uploaded. |
| Placeholder/Helper text | Upload button / note | Upload JPG, PNG or PDF — Documents are separate from the generated Kundli. |
| Error (toast) | Wrong file type | Only JPG, PNG or PDF files are allowed |
| Toast | File added | Document added |
| Info/Indicator | Document preview | Preview: `<file name>` |
| Info/Indicator | Share row | `<service>` · Consent `<date>` |
| Badge/Status label | Share status | Active / Revoked / Expired |
| Empty state | No shares | This Kundli has never been shared. |
| Info/Indicator | Under sharing list | Kundli is shared only with your consent and only for the selected paid service. |
| Confirmation dialog | Delete | Delete this birth profile? — `<name>`’s details, Kundli and uploaded documents will be removed from your account. (Cancel / Delete) |
| Toast | Deleted | Birth profile deleted |

## Links to other flows
[Profile and settings](18-profile-and-settings.md) (hub row, birth details cue, Kundli sharing consent) · [Appointments](07-appointments.md) (uses saved profiles) · [Help and support](19-help-and-support.md)

## Demo / not connected yet
- Charts, Moon sign, Lagna and Nakshatra are mock values computed from the name length and place index; not a real horoscope.
- Profiles and documents live in memory only (`savedProfiles.js`); they reset on page reload. Starts with 3 sample profiles and one sample document.
- Uploaded files are not stored; only the name and size are kept. "View" shows a text line, not the file.
- Sharing history is fixed sample data (`SEED_SHARES`); no share/revoke actions exist.
- Place list is fixed to 6 cities; no search.
