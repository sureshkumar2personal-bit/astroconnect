# My Assistants

My Assistants lets an astrologer invite an Assistant or Editor, manage access and review activity. The assistant uses a separate portal and starts on its Installation Dashboard. These diagrams use §3.19 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in that file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [My Assistants and the Assistant portal](diagrams/architecture.html) · architecture. Read each row left to right. Solid arrows show confirmed links. Each dashed arrow flags one open item. Select a box to read details and sources.
- [Assistant account states](diagrams/assistant-status.html) · lifecycle. Follow the arrows for acceptance, expiry, resend, suspension, reactivation and removal. Revocation applies to the invitation.
- [From invitation to Installation Dashboard](diagrams/invitation-sequence.html) · sequence. Read from top to bottom. Follow the link from the astrologer to the assistant, then email verification, setting a password, acceptance and entry to the portal.

## What this covers

| Area | How it works |
|---|---|
| My Assistants list and invite | Open from sidebar More. Invite by email with name, email address, Indian mobile number, role and permissions (AD-173). |
| Assistant details | Profile holds status-appropriate account actions. Permissions sets access per module. Activity is read-only and survives removal (AD-173). |
| Invitation link | Copy from Invitation sent or a Pending Profile. The current Astrologer App rule is 7 days. Resend gives a new link and invalidates the old one (AD-173, AD-186). |
| Assistant portal | Sign in with email and password after activation. The portal only allows granted modules and actions and blocks suspended or removed accounts (AD-186). |
| Installation Dashboard | First page after acceptance or sign-in. Module cards show actions, restrictions, granted and missing access, and who has access. Team entries show name, role and access level only (AD-188). |

Wallet transfers, withdrawals and Super Admin-only approvals can never be granted. My Assistants and Settings cannot be delegated. Saved permission changes apply immediately (AD-173). Pending, Expired and Suspended accounts have no effective access. Removed assistants are excluded from the team access list (AD-188).

The sequence shows the confirmed email-code flow. In the frontend prototype, the code appears on screen and the link works only in the browser that created it (AD-186).

## Decisions

| ID | Meaning |
|---|---|
| AD-173 | Invite an Assistant or Editor, manage account states and permissions, and use the Profile, Permissions and Activity tabs. Removal is permanent and blocks email reuse. |
| AD-186 | Copy or replace an invitation link. The assistant verifies email with a 6-digit code, sets a password and accepts, then uses the separate portal. |
| AD-188 | Installation Dashboard shows module access, restrictions, remaining permissions, team access, locked modules and account requirements from My Assistants records. |

## Pending discussion

| ID | Meaning |
|---|---|
| AP-20-01 | Confirm the real module list, role presets and permission actions, including Editor access. Portal module screens await this decision. |
| AP-20-03 | Resolve the review list's reported expiry conflict between 7 days in the Astrologer App and 24 hours in the Platform Admin draft. The Astrologer App keeps 7 days in the meantime. |
| AP-20-04 | Confirm password length, character types, reuse and Forgot Password rules. |
| AP-20-05 | Confirm whether modules require tools, resources, dependencies or installation steps beyond an Active account. |
| AP-GL-02 | Main-tab placement is open according to the My Assistants change log. Sidebar More is confirmed. |

AP-20-02 was retired when the Assigned Tasks tab was removed.

## Glossary

- **Assistant or Editor** — a role the astrologer chooses when inviting a team member.
- **Permission preset** — starting module and action permissions for a role, which the astrologer can customise.
- **Effective access** — access available through the current account status and granted permissions.
- **Installation Dashboard** — the first portal page, showing module access and account requirements.
- **Activity** — read-only audit history that is kept after removal.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **Pending discussion** — an item awaiting a decision or missing documentation.
