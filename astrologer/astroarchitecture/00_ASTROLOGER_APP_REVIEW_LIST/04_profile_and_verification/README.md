# Profile and Verification

Astrologers use Profile to update their information, check verification and preview how their profile appears in the User App. Start with the screen and section map. The decisions below come from §3.4 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Profile sections and links](diagrams/architecture.html) · architecture. Read each row left to right. Dashed arrows identify open items and the Platform Admin dependency.
- [Profile edits and document re-upload](diagrams/profile-approval.html) · workflow. The upper row shows selected important edits and what users see until approval. The lower row shows what Verification displays and the re-upload option.

## What this covers

- **Profile → Service Information** links to Text Questions, Appointments, Instant Call and Instant Chat (AD-84).
- **Profile → Verification** shows three status fields and offers re-upload (AD-85).
- **Profile → Profile Preview / Profile Completion** lets the astrologer see the User App view and a completion indicator (AD-86).
- **Verified astrologer → Live Sessions** can start a Live Session without Admin approval (AD-112).

## Decisions

| ID | Meaning |
|---|---|
| AD-79 | Profile has eight separate sections. Each information section is edited separately. |
| AD-80 | Personal Information covers name, photo, birth date, gender, mobile, email, location and bio. |
| AD-81 | Professional Information covers Astrologer ID, experience, education, certifications, professional introduction and languages. |
| AD-82 | Astrology Expertise covers types of astrology, specializations, areas of expertise and consultation languages. |
| AD-83 | Profile Media holds the profile photo, optional introduction video, qualification documents and supporting documents. |
| AD-84 | Service Information links to Text Questions, Appointments, Instant Call and Instant Chat. Manage pricing and availability in the respective modules. |
| AD-85 | Verification shows KYC, identity and certificate verification status fields and offers document re-upload. |
| AD-86 | Profile Preview shows the User App view. Profile Completion provides a completion indicator. |
| AD-87 | Selected important profile edits require Platform Admin approval. Until approval, the User App keeps showing the previously verified details. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-04-01 | The steps and possible approval statuses for KYC, identity and certificate verification are undecided. |
| AP-04-02 | The register does not specify which profile changes count as selected important changes. |
| PA-04 | Platform Admin dependency for KYC, identity and certificate verification, approval of selected changes and Verified status for Live eligibility. |

## Resolved User App references

- X-12 — DND hides the astrologer’s profile from users while active (AD-74).
- X-24 — The User App profile shows Instant Call and Chat packages (AD-106), and previously verified details stay visible while selected changes await approval (AD-87).

## Glossary

- **Verification** — the Profile section showing the KYC, identity verification and certificate verification status fields.
- **Profile Preview** — how the profile appears to users in the User App.
- **Profile Completion** — the indicator for how complete the profile is.
- **Verified astrologer** — the eligibility named by AD-112 for starting a Live Session without Admin approval.
- **AD** — confirmed decision.
- **AP** — open Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
