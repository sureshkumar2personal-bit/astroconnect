# Birth Profiles & Kundli: tabs by profile type (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/kundli`.
- **Branch:** `user-side`

## 1. The problem

The Birth Profiles & Kundli page showed all profiles in one list with the same grey label (Myself, Family · Daughter, Other · Friend), so the types were hard to tell apart at a glance. (A colour-coded version was tried first and dropped; separate tabs were wanted instead.)

## 2. The change

1. The list is split into three tabs above it: **Myself**, **Family**, **Others**, each with a count, for example "Family (1)". The list shows only the active tab's profiles.
2. The default tab is **Myself**.
3. **Add Birth Profile** (header button, or the button in an empty tab) opens the form with the active tab's type preselected: Myself → Self, Family → Family Member, Others → Other.
4. An empty tab shows "No profiles here yet", a short hint and the Add Birth Profile button.
5. A tab switch is a history step (`useStep`), so Back and the browser's back retrace the tabs one at a time. Back from the add form returns to the tab the user was on.
6. The heading "Saved birth profiles (n)" still shows the total. The Birth Profile Details page is unchanged.

## 2b. Second change: Add Birth Profile form only

1. The **Other** button is removed from the Profile type selector in the Add form (Self and Family Member remain). It is still shown when editing an existing Other profile (for example Arun), so that profile can be edited.
2. In the Family Member list, choosing **Other Family Relationship** now opens a text field, "Specify the relationship (optional)" (up to 30 characters). The typed text becomes the relationship, for example "Family · Cousin". If it is left empty, the label stays "Other Family Relationship". Editing such a profile shows the typed text again.
3. Not changed on purpose: the **Others** tab, the sample profile Arun (Other · Friend) and the quick-add in `data/savedProfiles.js`.

## 3. Files changed (all under `user/src/pages/Kundli/`)

- `Kundli.jsx` (tabs, and the Add form changes in 2b)
- `Kundli.css` (one small spacing rule; the existing pill style is reused for the tabs)

## 4. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Page opens | Tabs Myself (1), Family (1), Others (1); Myself selected, shows Priya Raman |
| Family tab / Others tab | Show Sanu / Arun only |
| Family tab → Add Birth Profile | Form opens with Family Member and a Relationship field |
| Add form → Back | List, Family tab still selected |
| Myself → Family → Others, then browser back ×2 | Family, then Myself |

| Add form type buttons | Self, Family Member only |
| Family Member → Other Family Relationship | Text field appears; hides again when another relation is chosen |
| Typed "Cousin", saved | Family tab shows "Family · Cousin" (count 2) |
| Edit that profile | Relationship shows Other Family Relationship with "Cousin" prefilled |
| Edit Arun (Other · Friend) | Other button and label field still shown |
| Test profile deleted afterwards | Demo data back to one profile per tab |

Not tested: the empty-tab message (all three tabs have one profile in the demo data), saving a new profile from a tab, phone width.
