# Settings and Preferences

Settings groups account details, alerts, language and region, app options, privacy and security, and account actions. These diagrams use §3.15 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in the same file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Settings groups and items](diagrams/settings-tree.html) · tree. Read from Settings to a group and its items. Each branch takes its decision ID from the connected group or item. The cards list the individual settings.
- [Account requests and open Settings questions](diagrams/account-requests.html) · workflow. Follow either account request to Platform Admin approval. The separate lanes show the time-zone question and missing Settings tab placement. Each dashed arrow flags one pending item.

## What this covers

| Group | Items |
|---|---|
| Account Settings (AD-152) | Account details, Registered mobile and email, Change Password, Login/Security Activity |
| Notification Preferences (AD-153) | Push notifications On/Off, Sound/Vibration, Category-specific preferences, Event-specific preferences, Mandatory important security alerts |
| Language and Regional Settings (AD-154) | English, Tamil and other supported app languages, Date format, Time zone (IST by default) |
| App Preferences (AD-155) | Light Mode, Dark Mode, Camera permissions, Microphone permissions, Photos/Files access |
| Privacy and Security (AD-156) | Privacy Policy, Terms and Conditions, Data/Privacy Information, Active Login Sessions, Logout from other devices |
| About and Account Actions (AD-157) | App Version, About AstroConnect, Logout, Request Account Deactivation, Request Account Deletion |

Both account requests require Platform Admin approval before the requested action can take effect. The Platform Admin workflow documentation is pending under PA-08.

## Decisions

| ID | Meaning |
|---|---|
| AD-152 | Account Settings shows account details, registered mobile and email, Change Password and Login/Security Activity. |
| AD-153 | Set push notifications, sound and vibration, and category- and event-specific preferences. Important security alerts are mandatory. |
| AD-154 | Choose the app language, date format and time zone. IST is the default. |
| AD-155 | Choose Light or Dark Mode and manage camera, microphone, and Photos/Files access. |
| AD-156 | Find policies, privacy information and active sessions, and log out from other devices. |
| AD-157 | View app information, log out or request account deactivation or deletion. Both requests are routed to Platform Admin for approval. |

AD-150 confirms that important security alerts cannot be disabled. AD-151 keeps notification preferences separate from Service Availability. AD-71 sets IST for calendar-day business rules, and X-15 records the aligned User App rule.

## Pending discussion

| ID | Meaning |
|---|---|
| AP-15-01 | Confirm whether changing the time-zone setting affects display only. |
| AP-GL-02 | The review list is missing the placement of Settings under the five main tabs. |
| PA-08 | Platform Admin documentation for deactivation and deletion approval is pending. |

## Glossary

- **IST** — Indian Standard Time, the default time zone and the basis for calendar-day business rules.
- **Active Login Sessions** — active sign-ins listed under Privacy and Security.
- **Account deactivation and deletion requests** — two account actions that are sent to Platform Admin for approval.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **PA** — a Platform Admin dependency.
- **X** — a cross-app conflict or dependency.
- **Pending discussion** — an item awaiting a decision or missing documentation.
