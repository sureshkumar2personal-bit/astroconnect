---
paths:
  - "docs/**"
---

# Documentation rules (moved verbatim from CLAUDE.md section 5)

## 5. Documentation rules

- Documentation lives in `docs/`, one folder per application
  (`docs/01-user-app/`, …). Only folders approved by the user may be created.
- **One module per file.** Do not merge unrelated modules into one file.
- **Do not invent business rules.** Record only decisions the user has
  confirmed.
- Every unresolved question must be marked **`PENDING DISCUSSION`** and given
  an ID in the application's review list (e.g. `P-06-03`).
- Never silently turn a `PENDING DISCUSSION` item into a decision. A pending
  item is closed only when the user confirms the answer. When it is answered:
  1. **Keep** the question in the review list with its **original ID** and set
     its status to **Resolved**, recording the finalized answer.
  2. **Record** the confirmed decision in the decision register (new or
     amended `D-xx` / `AD-xx` entry) and reference it from the resolved
     question.
  3. **Record** the resolution, with the date, in the review log.
  4. Do **not** mark a question **Retired** merely because it has been
     answered.
- **Retired** is reserved for questions that are genuinely withdrawn,
  obsolete, duplicated, or invalid. Retire such a question following the
  existing retirement process: remove it from the open list, record the reason
  and date in the review log, and add its ID to the retired-IDs list.
- **Never reuse** a resolved or retired ID.
- Keep status counts and summaries (open, resolved, retired) in the review list
  accurate whenever a question's status changes.
- **Single owner per rule.**
  - The decision register in each application's `00_…_REVIEW_LIST.md` is the
    official decision log. It records each confirmed decision **verbatim**,
    with an ID (e.g. `D-07`); this is not a duplicate.
  - Each module specification file contains the **detailed rules and
    implementation requirements** for the decisions it owns.
  - All other files (including `CONTEXT.md` and non-owning module files)
    **reference the decision ID and the owning file** instead of repeating
    the full rule.
- Specification files describe product behaviour, not implementation. Do not
  put code in specification files.
- Keep the application's review list (`00_…_REVIEW_LIST.md`) up to date
  whenever a specification file changes status or a pending item is resolved.

