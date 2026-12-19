# Content Management

Benefits & Content is where astrologers create posts and predictions, check delivery, configure benefits and look at offer performance. These diagrams use §3.12 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in the same file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Screen and section map](diagrams/architecture.html) · architecture. Read the rows from left to right. Solid arrows show confirmed relationships. Each dashed arrow marks one open question or pending dependency. Select a box for details and source references.
- [Create and publish a post](diagrams/create-and-publish.html) · workflow. Start in Content Studio and follow the editor to preview, publish, schedule or save a draft.
- [Post and delivery statuses](diagrams/post-and-delivery-status.html) · lifecycle. Read the post statuses and the delivery statuses separately. Follow arrows for the documented changes and use the detail cards for retry actions.

## What this covers

- **Home → Benefits & Content.** The Home quick action opens the module. Content Studio contains Your content, Templates and Delivery history (AD-21, AD-138, AD-179, AD-180).
- **Audience and subscriptions → post access.** The editor has a single audience choice. The Audience page tracks follower and subscriber relationships, and expired subscribers lose access to subscriber-only content (AD-140, AD-181, AD-185).
- **Benefits & Offers → Earnings.** View Earnings opens the page that holds balances, withdrawals and payouts (AD-183).

## Decisions

| ID | Meaning |
|---|---|
| AD-138 | The Home quick action opens one dedicated module for general posts and subscriber benefit content, including creation, scheduling and delivery. |
| AD-139 | General posts support text and images, publishing, scheduling, drafts, editing, deletion, engagement history, likes and comments. AD-181 amends audience selection. |
| AD-140 | Daily, Weekly, Monthly and Special Predictions can differ by tier. Daily and Weekly can recur. Delivery shows Delivered, Missed or Pending where applicable. Expired subscribers lose access to subscriber-only content. |
| AD-141 | Daily, Weekly and Monthly predictions have a default template with fields for all 12 Rasis for the relevant date, week or month. |
| AD-142 | All astrologers can use the optional astrology event templates, with no forced recurrence. AD-180 describes the templates shown in Content Studio. |
| AD-143 | The custom editor supports a title, text, image upload, audience selection, publish now, schedule and save draft without a template. |
| AD-144 | Live User App preview updates as the astrologer edits and is available before all three submission choices. Mobile can show Editor and Preview tabs. |
| AD-179 | Benefits & Content has Content Studio and Benefits & Offers tabs, with swipe support on phones. All content creation and management stays in Content Studio. |
| AD-180 | Content Studio has Create a post, Your content, Templates and Delivery history. Search or filter posts, use actions by status, and retry Failed or Missed delivery. |
| AD-181 | Choose a content type, format and one audience. A title is required to publish or schedule. Scheduling uses a date and time. Save draft keeps a Draft. |
| AD-182 | For Followers and the three subscriber tiers, nine service benefits can be configured visually. Service and eligibility rules stay in effect. |
| AD-183 | Offer performance shows sample calculations and counts. Offer transactions include only applied offers or benefits. View Earnings opens Earnings, whose rules set the actual commission and payouts. |
| AD-184 | The editor and full preview each have one Back button. A preview opened from the editor returns to the same post with unsaved changes and image. A preview opened from the list, or Back from the editor, returns to Content Studio. |

Related decisions include AD-03 (five bottom tabs), AD-21 (Home quick action), AD-124 (standard service commission), AD-185 (Audience relationships) and AD-197 (on Post details, the astrologer can reply to or hide comments and report the User). AD-197 resolves AP-12-03. Deleting a User's comment is unavailable. X-22 records cross-app alignment on posts, with their User App placement still open under P-14-07.

## Pending discussion

| ID | Meaning |
|---|---|
| AP-12-01 | Confirm actual offer and benefit rules, platform fee calculation and the source of the figures. |
| AP-12-02 | Confirm whether a post still needs multiple audiences. |
| AP-GL-02 | The review list is missing the placement of Content Management under the five main tabs. |
| X-14 | User App subscription price, term options, detailed renewals and cancellation or refund rules are on hold. |
| P-14-07 | The User App location for posts remains open, as recorded in X-22. |
| PA-11 | Platform Admin documentation for applying standard service commission rates consistently is pending. |

## Glossary

- **Content Studio** — the tab for creating posts and predictions, using templates, managing existing posts and checking delivery.
- **Benefits & Offers** — the tab for benefit configuration, offer performance and offer transactions.
- **Rasi** — a zodiac sign. The default prediction template includes all 12.
- **Draft** — a post kept with Save draft.
- **Live preview** — a User App view of the post that updates while it is edited.
- **Delivery history** — a list of sends, with their statuses and details.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **PA** — a Platform Admin dependency.
- **X** — a cross-app conflict or dependency.
- **Pending discussion** — an item awaiting a decision or missing information.
