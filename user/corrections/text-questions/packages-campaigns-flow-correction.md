# Text Questions: packages, campaigns and slots flow (US-38)

**Date:** 2026-12-27 · **Source:** the user's HTML flow "Astro Converse Question Flow - Packages, campaigns and my slots". The user asked to implement it end to end in place of the current Text Questions flow.

## Decisions
1. Replace the buying screens with the flow, keep the rules and data underneath (rating, dispute, complaint, benefit questions, attachments, Wallet payment, answer-alert links), so the other files that use the engine keep working.
2. The flow's layout in the app's own theme.
3. No voice note, voice answer or PDF (the service is written answers; the question box already has speech-to-text).
4. No question status bar (the app has no Read or In process stages); My Questions keeps its old layout. The Purchased Slots progress bar stays.
5. **No General / Personal split in buying** (the user: "what is in the html file"). Every slot is one question at the astrologer's standard (General) price; the offer on it is kept. Old purchases keep their type.
6. **Campaigns and Ask anything open on the next page**, not inside the Ask New list.

## What changed (`user/src/pages/TextQuestion/askEngine.js`, `AskAstrologer.css`)
- **Ask New (list page):** the heading and chips, then the astrologer cards, each with a **View campaigns** button. The General and Personal prices on the cards and the "Browse campaigns by category" section are removed.
- **Next page (one astrologer):** a back button ("Astrologers"), the astrologer's name, the subscription line, the tabs **Campaigns** and **Ask anything**, campaign cards (name, category, valid until, "N slots available" or "Sold out", one price with the old price struck out, offer text, Details, one +/− stepper capped at the slots left) and the Ask anything row (one price, stepper up to 20).
- **One cart across campaigns and Ask anything:** the bar at the bottom lists "name × n, ..." with "Slots expire 7 days after purchase" and **Review and pay ₹total**. For an astrologer the user has not subscribed to, the cards show locked behind the subscribe gate.
- **Review and pay, receipt:** the summary has one line per campaign or "Ask anything"; the receipt shows each line's purchase ID (for example "2 · P-81262") and the use-by date. **Ask later** opens Purchased Slots; **Ask now** opens the question form.
- **Purchased Slots:** a progress bar of used against bought slots in each row.
- **Unchanged because they already matched the flow:** write (for whom, birth details, 1,000 characters, language), preview, "Submit this question?" confirmation, "Question submitted" with View My Questions, My Questions.
- For the cart bar to stick, the screen's outer shell uses `overflow: clip` instead of `hidden`, only on this screen (`:has(.aa-root)`).
- A link from a profile (Ask now on an astrologer) opens that astrologer's page directly.

## No General / Personal wording anywhere in the flow (user: the HTML flow has none)
Removed from: the "Question type" rows in the write step, the preview and Purchased Slots details; the Type column and the "All question types" filter in Purchased Slots (the table and the filter row have one column less); the type text under the astrologer name in My Questions (it now shows the campaign name or "Ask anything"); the hint under Ask now. Old slots keep their type in the data (a Personal slot still shows the attachments section in the form), only the wording is gone. The unused browse and type-row code is still in `askEngine.js` but nothing opens it.

## Astrologer card: one line for experience, rating and slots
On the Ask New cards, "8 yrs exp", the rating and "205/385 slots left" now sit on one line, also with three-digit counts. The row no longer wraps, the gaps are tighter and the slots chip is slimmer. When the card is narrow (about 250 px or less, for example three columns on a tablet) the words "slots left" are hidden and only "205/385" shows (the tooltip still says "Question slots remaining"). Measured on all six cards: fits from 274 px down to 220 px; below 220 px it would overflow, which no layout of the app uses. Real phone and tablet widths were simulated by setting the card width, not by resizing the browser (it would not resize). Files: `AskAstrologer.css`.

## Campaign cards: same layout, aligned rows
Every campaign card has the same rows in the same place: badges and slots chip (one line), name, category and date, price, offer line (kept as an empty line when there is none), and a bottom row with Details on the left and the stepper on the right. Cards in a row are the same height (measured on 7 cards: 224 px each; each row starts at the same offset). The name is kept to one line. Files: `askEngine.js`, `AskAstrologer.css`. Not tested: narrow phone width, expanded Details text.

## Smaller changes in the same round
- Ask New cards: the review count "(7)" is removed; a subscribed astrologer's card shows "From ₹199/month" beside the plan medal (same card size).
- Astrologer page: the "Astrologers" back button is on the right of the header.
- Selected chips and the selected tab are one solid purple layer (no pale halo or outline ring): `.chip.on` in `user/src/styles/global.css` (light mode, so it also fixes Remedy, Perks and Edit Profile chips), the Campaigns / Ask anything chips and the selected tab in `AskAstrologer.css`. Not tested: dark mode, Perks and Edit Profile chips, phone width.

## Tabs inside the box, with a flip (2026-12-28)
The user asked to move the Campaigns / Ask anything buttons inside the section, remove the two headings, and flip when a tab is chosen ("only content flip not that the buttons").
- The two buttons sit at the top of the box. The "Campaigns" and "Ask anything" headings under them are gone; the Ask anything row keeps its name. The locked view (not subscribed) has no buttons, so it keeps its headings.
- Choosing a tab turns only the content over like a card (about half a second): Ask anything one way, Campaigns back the other way. The box height changes smoothly with it. With reduced motion set on the device, the content changes at once.
- Files: `askEngine.js` (`astroPanel`, `flipAp`), `AskAstrologer.css`.
- Tested in headless Firefox (light, dark, 390 px, reduced motion): both flips, fast repeated clicks, Enter key with focus kept on the button, quantities and cart kept, buttons do not move, no sideways scroll, locked view, no console errors. Not tested: a real phone, other browsers.

## Solid payment bar, slots label not cut off (2026-12-28)
- The payment bar at the bottom has a solid background (white in light mode, dark purple in dark mode), so the campaign cards no longer show through its text.
- On narrow campaign cards the label is "38 left" instead of a cut-off "38 slots available"; on the narrowest cards "Special Campaign" is shortened to "Special" so all three labels fit. It depends on the card's width, so it also applies on tablets and small laptops. Wide cards keep the full words.
- Files: `askEngine.js` (`apcInner`), `AskAstrologer.css`.
- Tested in headless Firefox at 360, 390, 600, 768, 1024, 1096 and 1240 px in light and dark, for both subscribed astrologers. Not tested: a real phone, Sold out cards.

## Select circle removed from the astrologer cards (2026-12-28)
The empty circle at the top right of each Ask New card is removed, because a click opens the astrologer's page and nothing stays selected. The plan medal and "From ₹199/month" move into its place at the right edge. Files: `askEngine.js` (`astroCard`), `AskAstrologer.css`, `components/AstroRibbons/AstroRibbons.css`.

## Amount moved to the bottom of the astrologer cards (2026-12-28)
The user: ma'am said the amount at the top disturbs the cards. "From ₹199/month" is now in the bottom row on the left, with a shorter **View campaigns** button on the right. The plan medal stays at the top right beside the name, and the empty line kept for the amount is removed, so the cards are shorter. On narrow cards the amount takes two lines.
Files: `askEngine.js` (`astroCard`), `AskAstrologer.css`. Tested in headless Firefox from 340 to 1240 px in light and dark: all six cards the same height, nothing cut off or overlapping, a click opens the astrologer's page. Not tested: a real phone.

## View campaigns button readable in dark mode (2026-12-28)
In dark mode the button is light green, so its text is now dark instead of white. Light mode is unchanged (white on deep green). File: `AskAstrologer.css`.

## Ask now with several slots (2026-12-28)
Before: Ask now opened the form for the first campaign only, and after submitting only View My Questions was shown, so the other paid slots were easy to forget. The user asked to choose many slots, switch between their questions, and submit them one after another.
- **Choose:** Ask now (after payment, or in Purchased Slots) opens "Choose the slots to use now": a tick box per campaign or Ask anything, and a stepper where more than one slot is available (each starts at 1). Slots not chosen stay in Purchased Slots. With only one slot available the form opens directly.
- **Write:** a button per question at the top; the user can switch at any time and nothing written is lost. Each question starts empty. The order in the form is now: who it is for, answer language, question (also for a single question). A tick marks a complete question. "Next question" goes to the next incomplete one; complete ones can be previewed before the rest are written.
- **Preview queue:** "Preview question 1 of 3" with Edit and Final submit. After a submit the next complete question comes up in the same preview with a "submitted" message; if only incomplete ones are left, the next one opens for writing.
- **End:** the submitted screen with all question IDs and View My Questions opens only after the last one. It also says how many slots are left.
- **Closing:** with unsent text a warning asks first (also for a single question). A slot is used only when its own question is submitted.
- Also fixed: spoken words that arrive after switching go to the question they were spoken for; the window no longer fades in again on every change.
- Files: `askEngine.js` (`startAsk`, `pickBody`, `batchTabs`, `batchFoot`, `submitQuestion`, `closeForm`), `AskAstrologer.css`.
- Tested in headless Firefox (1096 px light, 390 px dark): four campaigns bought and three asked, three slots of one campaign, partly complete questions, edit from the preview, closing halfway, Ask now from Purchased Slots, one slot only. Slots used and left were correct. Not tested: a real phone, voice input, attachments on old Personal slots, Family and Others.

## "Answer within 30 days" line removed from the question form (2026-12-29)
The user: remove it, because the time is not confirmed. The green line "Your astrologer will answer within 30 days." at the bottom of the question form is gone.
The user then approved removing the promise from the other places too: the Text Questions page heading, the chip on the Ask New page, the Important Notice in the preview, the submitted screens (also "Answer expected by") and the astrologer's services list. The refund message is now "If there is no answer, your money is refunded."
Kept until the new time is confirmed: the deadline in My Questions and on the answer page, and the automatic refund after 30 days (D-18).
Files: `askEngine.js`, `TextQuestion.jsx`, `AppContext.jsx`.

## Astrologer cards: whole card instead of the View campaigns button (2026-12-29)
The user wants the cards to have a hover effect and be clickable in place of the View campaigns buttons. The button is removed; the whole card opens the astrologer's page. Under the mouse the card lifts with a coloured border and a shadow; on a click or tap it presses in slightly. With reduced motion only the border and shadow change. "From ₹199/month" stays at the bottom.
Files: `askEngine.js` (`astroCard`), `AskAstrologer.css`.

## Payment bar covers the cards only when it is needed (2026-12-29)
From the user's screen recording: the large payment box stayed over the campaign cards while scrolling, also with nothing selected, and a strip of the cards showed below it.
- Nothing selected: the box stays in its place below the last campaign and does not follow the scroll.
- Something selected: a small bar (about 65 px instead of 122 px) stays at the bottom of the screen while scrolling, with the number of questions, their names and the pay button. It touches the bottom edge, so no cards show below it. At the end of the page it settles below the cards.
- Phones: the button says "Pay ₹896" instead of "Review and pay ₹896", so the number of questions is not cut off.
- "Slots expire 7 days after purchase." is now below the bar, at the end of the cards. The payment window also shows the rule.
Files: `askEngine.js` (`astroPanel`, `totalInner`, `refreshTotal`, `buyButton`), `AskAstrologer.css`. Tested in headless Firefox at 1096 px light and 390 px dark. Not tested: a real phone.

## History
The first version put the panel inside the Ask New list and kept General and Personal rows; the user rejected it (the flow has neither). It was reverted once, then rebuilt following the file.

## Tested (browser on port 5173 with its own storage, cleared afterwards)
Build passes. List: 6 astrologer cards, each with View campaigns, no General or Personal text, no browse section. Next page for Meenakshi Iyer: the list is hidden, the tabs and 7 campaign cards each with one stepper. A mixed cart (Ask anything + two campaigns, 4 questions, ₹896) paid from the Wallet; the receipt listed three purchase IDs. Ask later opened Purchased Slots. Ask now opened the form; question, English and Myself, preview, final submit, confirm: "Question submitted" and Q-24141 listed as Waiting for answer. A not-subscribed astrologer (Arvind Nair) shows the gate and two locked cards with no steppers; Back returns to the list. Earlier on the same screen: Pay is disabled when the balance is too low, and the cart bar sticks.
Also checked read-only on port 5170: My Questions rows and Purchased Slots (header, filter, details), the write step and the preview show no General or Personal text.
**Not tested:** a real phone width (the browser would not resize), Sold out cards, dark and light modes of the new cards, Family and Others as the question's subject, benefit questions and attachments after the change, recharging from the pay dialog and coming back to the cart.
