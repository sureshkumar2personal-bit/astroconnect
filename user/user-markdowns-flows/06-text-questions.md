# 6. Text questions (Ask an Astrologer)

**Route(s):** `/text`, `/text/new`, `/text/purchased`, `/text?open=<question ID>`, `/answer` · **Main code:** `user/src/pages/TextQuestion/TextQuestion.jsx`, `user/src/pages/TextQuestion/askEngine.js` (all logic and sample data for `/text`), `user/src/pages/AnswerDetail/AnswerDetail.jsx`, `user/src/context/AppContext.jsx` (Activity question records, `advance()` simulation, `ans` object, dialog handlers), `user/src/components/Dialog/Dialog.jsx` (rate / dispute / complaint / correction dialogs), `user/src/data/perkStore.js` (benefit questions)

## What it is for
The user buys question slots from an astrologer they subscribe to, then writes a question and gets a written answer within 30 days.
The user can track every question, rate the answer, or raise a dispute within 7 days.
There are two separate implementations: the `/text` screen (its own sample data) and the `/answer` page (shared Activity data in AppContext).

## Where the user comes from
- Services page: "Text Question" card ("Ask an astrologer a written question and receive an answer.") opens `/text`.
- Home: "Ask an Astrologer" card, button "Ask Question" opens `/text/new`.
- Notifications with category Questions open `/text` (for example slot-expiry reminders, CTA "Use a slot").
- Activity empty state: "Ask a question" opens `/text`. Activity feed item "Question sent to <astrologer>" opens `/text`.
- Perks and Benefits: a question sent from My Benefits is listed in My Questions (via `getPerkQuestions()`). A link like `/text?open=BQ-123456` opens My Questions with that question expanded.
- Activity question cards: "View answer" / "View question" open `/answer`.
- Back button on `/text`: "← Services". Back button on `/answer`: "← Activity".

## Screens and sections
- Page header: "Text questions" with "Written answers from astrologers you follow, within 30 days."
- Tabs: **My Questions**, **Ask New**, **Purchased Slots** (count badge = slots available now).
- **My Questions**: filters (search, status, category, date), list grouped by month, 5 per page, expandable rows.
- Row detail: Question timeline, Your question (person + answer language), Astrologer's answer, Attachments and references, Your dispute, Astrologer's response, Your review, action banner.
- **Ask New**: "Ask Anything" hero, Step 1 "Choose an astrologer" (6 astrologer cards), selected astrologer panel (Ask Anything box + "Or pick one campaign" box, or a Subscribe gate), "Browse campaigns by category" section.
- **Purchased Slots**: filters (search, status, question type), list of purchases, expandable detail (Purchase details, Slots, Transaction, callout, "Ask now").
- Overlays: payment sheet, question form sheet (3 steps), submit confirmation dialog, dispute / rating sheet, inline rating popup, image lightbox, toasts.
- **Answer detail page** (`/answer`): question card with status pill, waiting card, correction card, cancelled card, answer card, "Not satisfied?" dispute card.

## Step-by-step flow

### A. Choose astrologer and buy slots (Ask New)
1. Open the Ask New tab. The hero shows "Answer within 30 days", "Slots valid for 7 days", "Full refund if unanswered".
2. Tap an astrologer card. Each card shows name, speciality, Subscribed (until date) or Not subscribed (price/month), rating, a slots-left chip (total of the astrologer's campaigns) and General / Personal prices (with struck price when an offer exists). Tap again or ✕ to clear.
3. If **not subscribed**: a gate "Subscribe to <name> first" shows the monthly price ("per month, renews monthly"), three benefits and the button "Subscribe for ₹<price>". The buy boxes below are locked ("Unlocks after subscribing").
4. If **subscribed**: "Subscription active · Valid until <date>". Two boxes:
   - **Ask Anything**: a row per question type with a − / + stepper (0 to 5 each). General and Personal can be bought together. A summary shows each line, "Offer savings" and "Total payable (N questions)".
   - **Or pick one campaign**: first 3 campaigns as radio rows (name, category, valid until, "from" price, Special / offer badge, slots left, Details). "View all N campaigns" shows all; with 6+ campaigns and more than one category, category chips appear. Picking a campaign opens a buy area with steppers. A campaign's remaining slots are shared by both types.
5. Or use **Browse campaigns by category**: a category select (Marriage, Career, Health, Wealth, Family, Education with counts). First 4 campaigns show; "View all N <cat> campaigns" / "Show fewer". "View campaign" opens details (long text, astrologer, validity, slots-left bar). Subscribed: steppers + buy button. Not subscribed: prices read-only + compact subscribe gate.
6. Tap "Review and pay ₹<total>" (disabled with "Choose at least one question" when nothing is chosen).

### B. Payment (subscription or slots)
1. **Review**: sheet "Purchase summary" (astrologer, campaign or "Ask Anything (none)", count per type, price summary, 7-day callout) or "Subscribe" (plan Monthly subscription, Valid for 30 days from payment, price, info callout). Button "Pay ₹<amount>".
2. **Processing**: button shows "Processing payment…" for 1.3 seconds; close is disabled.
3. **Success (slots)**: "Payment successful", transaction ID, counts, total slots, amount, use-by callout. Buttons "Ask later" (closes and toasts) or "Ask now" (opens the question form for the first new purchase). One purchase record per question type is created, all with the same transaction ID. Campaign slots left go down.
4. **Success (subscription)**: "Subscription active", "Continue to question slots". The astrologer becomes subscribed for 30 days.
5. **Failed**: red callout and "Try again, pay ₹<amount>". (See Demo section: no control in the UI turns failure on.)

### C. Purchased Slots
1. Each row: astrologer, campaign or "Ask Anything", purchase ID, purchased date, type, "Available X of N", expiry with time left, status pill.
2. Expand for details, transaction, a callout and "Ask now" (only when slots are available).
3. Slot status: Used (all used), Expired (past expiry), Expiring soon (under 2 days left), Active.

### D. Ask form (Write → Preview → Submitted)
1. **Write**: prefilled box (astrologer, campaign, question type, slot ID with "X of N available, use by <date>").
2. Type the question (max 1,000 characters, counter "n / 1,000"). Optional mic button "Speak your question" if the browser supports speech recognition.
3. Choose **Preferred answer language**: English, Tamil, Tanglish (also sets voice language: en-IN / ta-IN / en-IN).
4. Choose **Who is this question for?**: Myself, Family, Others.
   - Myself: the profile horoscope (Priya Sundaram) is selected automatically. "From your profile. To change these details, edit your profile."
   - Family / Others: pick a saved horoscope card, or "Add a person" (Name, Relationship, Date of birth, Birth time, Birth place, Gender, "Birth time unknown", "Save to my horoscopes for next time"). "Add and select" saves; unticking save keeps the person "This question only".
5. **Attachments** (Personal questions only): the chosen person's horoscope is pinned ("Linked horoscope, included automatically"). Up to 2 extra items: "Upload image" (JPG, PNG, WebP, max 5 MB) or "Add saved horoscope" (hidden once a person's horoscope is linked). Each item has Replace and Remove. General questions show no attachment section.
6. "Preview question" stays disabled with a hint until text, language, who and person are set.
7. **Preview**: shows all details and an "Important Notice". Buttons "Edit question" or "Final submit".
8. **Confirm dialog**: "Submit this question?" → "Yes, submit" or "Cancel".
9. **Submitted**: one slot is used; a new question (status waiting) is added. Shows question ID, astrologer, person, language, submitted time, "Answer expected by" (+30 days) and the refund callout. "View My Questions" opens the tab with the row expanded.
10. Closing the form with text typed shows a toast; clicking the backdrop does nothing while text is typed.

### E. After the answer (My Questions)
1. Status "Answered" shows "N days left to act" and a banner "Your answer has arrived".
2. **Rate**: "Share your experience" opens an inline popup: 1–5 stars (required), optional feedback (300 chars), Submit. If the question was Answered, it becomes Completed.
3. **Dispute**: "Raise a dispute" opens a sheet with a reason (500 chars). "Raise dispute" sets status Disputed. "Back to rating" switches to a rating sheet ("Submit rating" also completes the question).
4. No action in 7 days: status becomes Completed automatically (tag "Auto-completed, 7 days passed").
5. Disputed: astrologer answers once within 3 days → Dispute answered. Not answered in 3 days → Admin review (sample data only on `/text`).
6. Not answered in 30 days → cancelled, refund (Cancelled, refund processing → Cancelled, refunded). Benefit questions are returned instead of refunded.

### F. Answer detail page (`/answer`, AppContext data)
1. Shows "Your question", "To <astrologer> · <when>", title, status pill.
2. Waiting: waiting card with due date. Correction requested: "Replace question" opens the correction dialog (replacement General Question, max 1,000 chars, "Resubmit question").
3. Answered: answer text, "<n> / 1,500 characters", attachments (up to 3; tapping shows "Download is not available yet"), links, a Remedy card ("Saved in your Remedy Tracker ›").
4. Rating is required: the rating dialog opens automatically and has no close button. "Submit rating" needs at least 1 star.
5. "Not satisfied?" card: dispute window bar "X of 7 days left", "Raise dispute", dispute pill, admin review note, dispute answer.
6. After a dispute answer: "Raise Platform Complaint" within 7 days of the dispute answer.

### G. Simulated server (AppContext `advance()`)
- Online astrologer: question opened after 10 s, answered after 25 s (sample answer, 3 attachments, 1 link, a remedy). Toast "<who> answered your question - please rate the answer".
- Offline astrologer: after 30 days (prototype clock) the question is cancelled and the paid amount goes to the Wallet.
- Dispute: online astrologer answers after 20 s; if 3 days pass first, it moves to Admin Review.
- Correction request not answered within the original 30 days: cancelled and refunded to the Wallet.
- Slot reminders 3, 2 and 1 day before expiry; expired slots are removed with no refund.

## Flow diagram
```text
Ask New -> pick astrologer -> [not subscribed] -> Subscribe -> Pay -> Subscription active
                           -> [subscribed] -> Ask Anything / Campaign -> qty -> Review and pay
Review -> Processing (1.3 s) -> Success -> Ask now | Ask later (Purchased Slots)
                             -> Failed  -> Try again
Slot: Active -> Expiring soon (<2 days) -> Expired (7 days, no refund)
      Active -> Used (all slots used)
Ask now -> 1 Write -> 2 Preview -> Confirm -> 3 Submitted

Question status lifecycle (/text):
waiting --answer--> answered --rate--> completed
   |                   |--7 days no action--> completed (auto)
   |                   '--dispute--> disputed --astrologer answers (3 days)--> dispute_answered
   |                                          '--no answer in 3 days------> admin_review
   '--30 days no answer--> refund_processing --> refunded
(cancelled: defined label, not used by sample data or filter)

Answer page (/answer) labels: New -> Pending -> Completed | Cancelled · refunded
  dispute: Dispute raised -> Dispute answered | Admin Review
```

## Rules and limits
| Rule | Value (from code) |
|---|---|
| Question types | General question, Personal question only |
| Answer deadline | 30 days from submission |
| Slot validity | 7 days from payment; unused slots not refunded |
| "Expiring soon" | less than 2 days left |
| Max per type per purchase | 5 (campaign also capped by its slots left) |
| Question length | 1,000 characters |
| Attachments | Personal only; up to 2 extra (images or saved horoscopes) + linked horoscope; JPG/PNG/WebP, 5 MB |
| Rating / dispute window | 7 days after answer; then auto-complete |
| Dispute answer | once, within 3 days; else Admin review |
| Dispute reason | 500 characters (`/text` sheet) |
| Rating feedback | 300 characters (`/text`) |
| Platform complaint | within 7 days of dispute answer (`/answer`) |
| Refund (/text text) | automatic; "Usually credited within 5–7 working days to your original payment method" |
| Refund (/answer, AppContext) | to the Wallet |
| Subscription | monthly; 30 days from payment |
| Slot reminders | 3, 2, 1 day before expiry (AppContext) |
| List paging | 5 questions per page |

| Status key | Label | Meaning |
|---|---|---|
| waiting | Waiting for answer | Submitted, no answer yet |
| answered | Answered | Answer in; 7 days to rate or dispute |
| completed | Completed | Rated, or auto-completed after 7 days |
| disputed | Disputed | Dispute raised; astrologer has 3 days |
| dispute_answered | Dispute answered | Astrologer answered the dispute once |
| admin_review | Admin review | Dispute not answered in 3 days |
| refund_processing | Cancelled, refund processing | 30 days passed, refund in progress |
| refunded | Cancelled, refunded | Refund credited (has Refund ID) |
| cancelled | Cancelled | Label only |

Sample prices (Ask Anything): Raghavan Iyer ₹199/₹349, Meera Krishnan ₹249/₹449 (15% off Personal), Vikram Sharma ₹299/₹499, Lakshmi Narayanan ₹179/₹299 (10% off General), Sanjana Rao ₹149/₹279, Arvind Desai ₹199/₹329. Campaigns set their own prices and offers.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | Page header | Written answers from astrologers you follow, within 30 days. |
| Info/Indicator | Ask New hero chips | Answer within 30 days · Slots valid for 7 days · Full refund if unanswered |
| Badge/Status label | Astrologer card | Subscribed / until <date> · Not subscribed / ₹<price>/month |
| Badge/Status label | Panel | Subscription active · Valid until <date> |
| Badge/Status label | Campaign | ✦ Special Campaign · <N>% off · Up to <N>% off · <N> slots left |
| Info/Indicator | Lock | Unlocks after subscribing |
| Info/Indicator | Subscribe gate | Subscribe to <name> first · per month, renews monthly · Buy Ask Anything and campaign question slots · Weekly forecasts and posts from <name> · Early access to new campaigns and live sessions |
| Empty state | Astrologer with no campaigns | No active campaigns from this astrologer right now. Ask Anything is always available. |
| Empty state | Category with no campaigns | No active <cat> campaigns right now. Try Ask Anything instead. |
| Info/Indicator | Campaign detail (subscribed) | You’re subscribed to <name>. Slots must be used within 7 days of payment. |
| Placeholder/Helper text | Buy button disabled | Choose at least one question |
| Info/Indicator | Payment review (slots) | Slots must be used within 7 days of payment. Unused slots expire and aren’t refunded. |
| Info/Indicator | Payment review (subscription) | This payment covers only the subscription. Question slots are paid separately, with their own transaction ID. |
| Info/Indicator | Processing | Processing payment… |
| Error | Payment failed | Payment failed. You weren’t charged and no slots were added. Check your payment method and try again. (subscription: "your subscription wasn’t activated") |
| Success | Slot payment | Payment successful · Your slots are ready to use. |
| Info/Indicator | Slot payment success | Use your slot(s) by <date time>. Unused slots expire after 7 days and aren’t refunded. |
| Success | Subscription payment | Subscription active · You’re subscribed to <name> · You can now buy question slots from this astrologer. |
| Toast | "Ask later" | Saved to Purchased Slots. Use it/them by <date>. |
| Callout | Slot active/expiring | Use this slot/these slots by <date time> (<time left>). Unused slots expire 7 days after payment and aren’t refunded. |
| Warning | Slot expired | <n> unused slot(s) expired on <date time>. Expired slots can’t be used or refunded. |
| Info/Indicator | All slots used | All slots from this purchase have been used. Track your questions in My Questions. |
| Placeholder/Helper text | Under "Ask now" | Opens the question form for <name>, <type><, campaign>. |
| Badge/Status label | Slot status | Active · Expiring soon · Expired · Used |
| Empty state | Purchased Slots no match | No purchases match these filters · Clear the filters, or buy slots from Ask New. |
| Empty state | My Questions no match | No questions match these filters · Try a different search or clear the filters. |
| Placeholder/Helper text | Search boxes | Search by astrologer or question ID · Search by astrologer or purchase ID |
| Placeholder/Helper text | Question box | Describe your situation and what you’d like to know. Include any dates or details that matter. |
| Placeholder/Helper text | Voice | Your words are added to the box, and you can edit them before sending. · Speak your question · Listening… tap to stop |
| Validation hint | Preview disabled | Write your question to continue. · Choose a preferred answer language to continue. · Choose who this question is for to continue. · Select or add a horoscope to continue. |
| Info/Indicator | Form | Your astrologer will answer within 30 days. · Once submitted, this question cannot be edited. |
| Placeholder/Helper text | Attachments label | Optional, up to 2 images or saved horoscopes |
| Info/Indicator | Attachment limit | Attachment limit reached. Remove or replace one to change it. |
| Empty state | Saved horoscope picker | All your saved horoscopes are already included. |
| Empty state | No family/others | No saved family horoscopes yet. / No saved other horoscopes yet. |
| Error | Add person invalid | Fill in all details. Tick “Birth time unknown” if you don’t know the time. |
| Toast | Person added | <name> added to your saved horoscopes. / <name> added for this question only. |
| Toast | Bad file type / size | Please choose a JPG, PNG or WebP image. · Images must be 5 MB or smaller. |
| Toast | Voice errors | Microphone access is blocked. Allow the microphone to speak your question. · No speech was heard. Tap the mic and try again. · Voice input stopped. You can keep typing. |
| Warning | Preview notice | Important Notice · Please review your question and attachments carefully before submitting. · Once submitted, your question cannot be edited or modified. The astrologer will provide an answer within 30 days of submission. |
| Confirmation dialog | Final submit | Submit this question? · Are you sure you want to submit? You won’t be able to edit this question after submission. (Cancel / Yes, submit) |
| Toast | Slot gone at submit | This slot is no longer available. |
| Success | Submitted | Question submitted successfully · Your astrologer will answer within 30 days. |
| Info/Indicator | Submitted | If there’s no answer by <date>, the question is cancelled and ₹<amount> is refunded automatically. |
| Toast | Form closed with text | Question not submitted. Your slot is still available in Purchased Slots. |
| Badge/Status label | Question status | Waiting for answer · Answered · Completed · Disputed · Dispute answered · Admin review · Cancelled, refund processing · Cancelled, refunded · Cancelled |
| Badge/Status label | Row tags | <n> day(s) left to act · Auto-completed, 7 days passed |
| Timeline note | Waiting | Answer expected by — <n> days left. If there’s no answer by then, the question is cancelled and you’re refunded automatically. (benefit: "the benefit question is returned to you") |
| Timeline note | Answered | Answer received · Answer deadline — Answered within the 30-day commitment. |
| Timeline note | Auto complete | 7-day review window closed — No rating or dispute, so the question was completed automatically. |
| Timeline note | Dispute | Dispute raised — Your astrologer answers a dispute once, within 3 days (by <date>). · Astrologer answered your dispute — A dispute is answered once. No further dispute can be raised. · Moved to Admin Review — Your astrologer did not answer within 3 days, so AstroConnect Admin is reviewing it. |
| Timeline note | Refund | 30-day deadline missed — The astrologer didn’t answer in time, so the question was cancelled automatically. · Refund of ₹<amt> started / Benefit question returned · Refund credited to your original payment method (Refund ID <id>) · Refund in progress — Usually credited within 5–7 working days to your original payment method. |
| Warning | Banner, answered | Your answer has arrived · You have <n> day(s) left to rate it or raise a dispute. With no action, the question completes automatically after 7 days. |
| Info/Indicator | Banner, disputed | Waiting for your astrologer’s answer · You raised a dispute on <date>. Your astrologer answers once, within 3 days (by <date>). |
| Success | Banner, dispute answered | Your astrologer answered your dispute · Answered on <date>. A dispute is answered once, so no further dispute can be raised. |
| Info/Indicator | Banner, admin review | With Admin Review · Your astrologer did not answer the dispute within 3 days, so AstroConnect Admin is reviewing it. |
| Success | Banner, rated | Completed after your rating · You rated this answer <n> out of 5 on <date>. |
| Info/Indicator | Banner, auto | Completed automatically · You did not rate or dispute this answer within 7 days (closed <date>), so it was marked completed. Rating and disputes are now closed. |
| Info/Indicator | Rate banner | Rate this answer · Tell us how helpful the answer was. |
| Placeholder/Helper text | Rating popup | Share a few words about this answer |
| Toast | Rating saved | Thank you. Your rating was saved and the question is completed. / Thank you. Your rating was saved. |
| Info/Indicator | Dispute sheet | Tell us what was wrong with the answer. AstroConnect support will review it. (placeholder: Describe the problem) |
| Toast | Dispute raised (/text) | Dispute raised. Support will review it. |
| Empty state | Dispute w/o reason | No reason was recorded for this dispute. |
| Info/Indicator | /answer waiting | Waiting for <who> to answer. Answer due by <due> (30 days, IST). If it is not answered in time, the question is cancelled and refunded to your Wallet. We will notify you. |
| Info/Indicator | /answer correction | The astrologer asked you to correct this question. Replace it with another General Question: same slot, no extra payment, no upgrade to Personal. The original deadline (<due> IST) continues. |
| Info/Indicator | /answer correction count | Corrections so far: <n>. The astrologer may ask again; the original deadline continues. |
| Info/Indicator | /answer cancelled | Not answered within 30 days: this question was cancelled and the amount refunded to your Wallet. |
| Info/Indicator | /answer answer meta | <n> / 1,500 characters · typed or converted from voice · cannot be edited after delivery |
| Info/Indicator | /answer attachments | Attachments (<n> of 3 · JPEG, PDF or TXT) |
| Toast | Attachment tapped | Download is not available yet |
| Info/Indicator | /answer remedy | REMEDY ATTACHED · Open the Remedy Tracker to see the remedy attached to this answer. · Saved in your Remedy Tracker › |
| Info/Indicator | /answer dispute card | Not satisfied? · Dispute window: <n> of 7 days left · You can dispute within 7 days of receiving the answer, to request an additional answer. |
| Info/Indicator | Window closed | The 7-day dispute window has closed. |
| Badge/Status label | Dispute raised | Dispute raised on <date> · one dispute per question |
| Info/Indicator | Admin review | The astrologer did not answer within 3 days, so the dispute moved to Admin Review. |
| Info/Indicator | Dispute answered | No further dispute can be raised after the dispute answer. · <n> of 7 days left |
| Badge/Status label | /answer status | New · Pending · Completed · Cancelled · refunded · Dispute raised · Dispute answered · Admin Review · Platform Complaint submitted |
| Confirmation dialog | Rate (AppContext) | Rate this answer · A rating is required after every answer. It does not stop you from raising a dispute. · Written review (optional) · A submitted review cannot be edited or deleted. Ask Platform Support for changes. |
| Toast | Rate errors/success | A rating is required · Thank you. Your review cannot be edited or deleted; ask Platform Support for changes. |
| Confirmation dialog | Dispute (AppContext) | Raise a dispute · A dispute asks the astrologer for an additional answer. It must be raised within 7 days of receiving the answer. (placeholder: What was missing from the answer?) |
| Toast | Dispute (AppContext) | Dispute raised - the astrologer answers once within 3 days · A dispute is no longer available for this question |
| Confirmation dialog | Complaint | Platform Complaint · Use this only for an inappropriate or improper answer, within 7 days of the dispute answer. The Platform handles complaints separately from disputes. |
| Toast | Complaint | Describe the problem first · Platform Complaint submitted |
| Confirmation dialog | Correction | Replace your question · The astrologer asked you to correct your question. You can only replace it with another General Question, using the same slot at no extra cost. A General Question allows no attachments, and upgrading to Personal is not available. · The original deadline (<due> IST) does not restart. If you do not reply before it, the question is cancelled and refunded to your Wallet. |
| Toast | Correction | Write the replacement General Question first · Questions are limited to 1,000 characters · There is no correction request to answer · Replaced with a General Question - it returned to the astrologer · Simulated: the astrologer requested a correction |
| Toast | Simulation | <who> answered your question - please rate the answer · Not answered in 30 days - question cancelled and refunded to your Wallet · Dispute not answered in 3 days - moved to Admin Review · Dispute answered by <who> · No reply to the correction request before the original deadline - question cancelled and refunded to your Wallet · <n> unused slot(s) expired - no refund |
| Notification | Slot reminder | Reminder: <n> <type> question slot(s) with <astrologer> (<label>) expire in <d> day(s), on <date> (IST). Expired slots are not refunded. |
| Notification | Correction | <who> asked you to correct your question. Replace it with another General Question: same slot, no extra payment. The original deadline (<date> IST) continues. · Your corrected General Question went back to <who>. The original deadline continues. |

## Links to other flows
[Home](02-home-dashboard.md) · [Navbar](03-navbar-and-navigation.md) · [Explore astrologers](04-explore-astrologers.md) · [Astrologer profile](05-astrologer-profile.md) · [Wallet](12-wallet.md) · [Perks and Benefits](13-perks-and-benefits.md) · [My Astrologers](14-my-astrologers.md) · [Remedy Tracker](15-remedy-tracker.md) · [Activity and notifications](16-activity-and-notifications.md) · [Kundli and birth profiles](17-kundli-birth-profiles.md)

## Demo / not connected yet
- `/text` uses its own sample data in `askEngine.js` (6 astrologers, 16 campaigns, ~25 questions, 6 purchases, user "Priya Sundaram" and 4 saved horoscopes). Changes live only in memory and reset on reload.
- `/text` astrologers, subscriptions and prices are not the same as the shared AppContext / Perks data. Benefit questions from Perks show with "Included" paid and astrologers Meenakshi Iyer / Arvind Nair / Karthik Subramanian.
- Payment is simulated (1.3 s timeout, random TXN ID). The failure path reads a `pay-fail` checkbox that is never rendered, so it cannot be reached in the UI.
- No status in `/text` changes over time except auto-complete on load; dispute answers, admin review and refunds appear only in sample data.
- `/answer` uses AppContext sample data; answers, dispute answers and refunds are simulated by `advance()` with short real-time delays and a prototype clock (skew).
- Attachment download on `/answer` is not available ("Download is not available yet"). The "REMEDY ATTACHED" card always shows on answered questions.
- Saved horoscopes added in the `/text` form are not written to the shared birth profiles.
