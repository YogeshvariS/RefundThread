# Reviewing a refund

[Scope and acceptance checks](PRD.md) · [Data model](data-model.md)

![Desktop duplicate review, a resolved comparison and a mobile state with missing proof](wireframes.svg)

## Primary walkthrough · 28 December

Follow the [₹1,000 to ₹400 walkthrough](problem-statement.md) for the competition. A buyer opens the amount, checks the source, previews, discards and confirms a second credit, then checks each revised sentence. On a phone, return focus to the triggering amount after source inspection. Keep preview and real case visibly distinct. The sketches above show earlier states of the same review problem.

## Alternate walkthrough · duplicate and full resolution

Start again with case A. A separate ₹1,000 posting clears the initial ₹1,000 difference. This case excludes E07.

| Time budget | Buyer action | What should be visible |
| --- | --- | --- |
| 0–20 s | Choose the earbuds example. | The seller's promise and the question “Are these the same credit?” Two dated records have reference A15. No difference yet. |
| 20–50 s | Compare A1 with A4 and confirm one transfer. | One timeline credit cites both records. ₹4,999 less ₹3,999 leaves ₹1,000 for review. A5 stays in the timeline as initiated. |
| 50–75 s | Select ₹3,999 to inspect both sources. Exclude the credit, then restore and reconfirm it. | Missing payment proof replaces the calculation immediately. Restoring a supported credit restores the calculation. |
| 75–100 s | Add a distinct confirmed ₹1,000 credit. | The comparison reaches zero. No stale request for ₹1,000 remains. |
| 100–120 s | Review the updated report preview, then reset the demo. | A neutral draft, source links and a missing-proof checklist are available for review. No communication has been sent. |

The time boxes are design targets. The volunteer exercise measures unaided behaviour separately.

## Information architecture

- **Start.** Offer “Try an example” and “Start a case”. Set expectations for local storage and deletion before importing anything.
- **Case.** Lead with one question or result. Keep the timeline, sources and correction controls on the same route. On desktop, show source details alongside the timeline. On mobile, open a full-width detail view and restore focus and position when closing it.
- **Review.** Show both source locations before a decision. Let buyers link matching entries, correct a mistaken reference or leave the issue open. If two records disagree on amount or date, require correction or exclusion before linking. Never infer a second payment from a second file.
- **Report.** Reuse the reviewed data. A source link returns to the exact entry. If facts change, invalidate the generated draft and retain buyer edits separately until confirmed.

## Design review

A checklist alone would hide why two files can represent one transfer. A totals-first screen can anchor the buyer on the wrong number. Show the decision before the arithmetic when blocked. Use teal for actions, amber for questions and plain text for missing evidence. Avoid a success score. Name sources in addition to showing IDs.

The sketch is an internal walkthrough, not a browser or participant test. On the first interactive version check keyboard navigation, screen-reader announcements when totals change, small-screen text wrapping, focus after deletion and whether buyers can undo a mistaken link.
