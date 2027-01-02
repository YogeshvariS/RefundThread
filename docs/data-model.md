# One case, many records

The unit of money is a financial event. A document is evidence for an event. Two sources can support the same event, and a single statement can support more than one event at different locations.

## Snapshot contract

A review snapshot represents one order. It has two arrays. Keep raw document bytes, OCR text and unreviewed extraction suggestions outside this contract.

| Object | Required fields | Meaning |
| --- | --- | --- |
| Source | `id`, `label` | Stable local ID and readable description. No file path or URL needed. |
| Citation | `sourceId`, `location` | A source in this case and a locator such as “page 1, line 4”. Every event has at least one. |
| Event | `id`, `type`, `date`, `paise`, `currency`, `status`, `citations` | A distinct event ID, an ISO calendar day, positive safe integer paise and explicit INR. A refund may also have a transaction `reference`. |
| Decision | `pending`, `confirmed` or `excluded` | Only the buyer can confirm or exclude an entry. Edited financial facts return to pending. A fixture can represent an already reviewed example. |

The financial slice supports `purchase`, `promise`, `initiated` and `refund`. Refund means a posted credit. Purchase and initiation supply context only. Delivery, defect and replacement notes are planned timeline additions without monetary fields. A candidate missing a date or amount belongs in the correction view before admission. No time zone conversions.

## When to withhold a figure

- No confirmed promise or no confirmed credit produces a missing-proof message. Missing proof is distinct from a confirmed balance of zero.
- Pending promises and credits require explicit review. Two confirmed promises or a credit before the promise need a buyer decision. Keep incompatible entries visible.
- Compare nonblank transaction references for possible duplicates, trimming outer whitespace and ignoring letter case. Keep punctuation and leading zeros. When an identifier is unavailable, matching amount and day are a reason to ask. Distinct references can support separate same-day credits when they cite separate postings. Reusing the same source and location for different credits pauses the comparison. These checks cannot identify every duplicate.
- Only an explicit buyer action links two compatible credits. Preserve both citations on the surviving event. Never silently reconcile contradictory values. After deleting the last citation remove the unsupported event. After partial deletion mark a surviving confirmed event pending and clear its transaction reference. The current model cannot prove which citation supplied the reference, so check it again against the surviving source.
- Never persist a derived difference as an independent fact. Recalculate from the snapshot after any decision. Reject malformed snapshots, broken links and unsafe totals.

## Manual workspace · Day 8

One case holds a purchase (O1), seller promises (P) and posted credit records (C). Labels are stable within the order. When multiple promises exist, the buyer selects one source ID and records a reason. Alternatives remain visible but excluded. Adding or editing a promise clears the choice. Removing a promise requires checking any remaining single promise before confirming removal.

A supporting credit record keeps its own label, location and transfer reference, plus a link to the primary record. They must agree on order, destination, normalized reference, date and integer paise. A statement and alert can therefore supply two citations for a single event. The [manual path](../web/CaseForms.tsx) requests reconfirmation of the surviving evidence before removing a linked record. If the primary is removed, the first survivor becomes primary. The demo engine can still leave a partial removal pending when it lacks per-source references.

The [database](../web/case-store.ts) keeps optional file metadata by source ID. The original bytes are separate and a saved PDF page is one-based. Attaching a file by itself supplies no confirmed amounts.

## PDF sources · Day 9

A [suggestion](../web/pdf-text.ts) contains the proposed type and paise, a one-based page and extracted line, the source excerpt and optional highlight bounds, date, reference and order. The line number indexes the reader's text order. The line may differ from any printed numbering. Suggestions exist only in the open dialog.

On confirmation the [record](../web/manual.ts) retains the proposal and a local document identifier beside the reviewed fields. Reusing the same document, page and line is blocked in that order. Two lines quoting one payment can still be reviewed and explicitly linked. The entered note is kept separately. Missing dates or references supplied by the buyer are labeled. A change to a supplied amount, date or normalized transfer reference pauses sharing while the affected event is part of the comparison.

The [case store](../web/case-store.ts) stores shared PDF bytes under the order ID and document fingerprint. A manual attachment keeps its existing source key. Removing an excerpt releases its original only after the last link in that order is gone.

## Refund terms · Day 10

The version 1 manual case can also contain store credit (S) and deduction (D) records. Each has an amount in paise, date, case ID context and evidence location. Neither enters the bank payment list. Optional `terms` binds the selected promise ID to a choice per term ID and a reason. Existing cases with no terms retain the original comparison.

| Choice | Effect on cash expected |
| --- | --- |
| Agreed split issued, or agreed deduction | Subtract once from the original promise. |
| Agreed split awaiting issue | Subtract once and ask for confirmation of issuance. |
| Already reflected | Keep the quoted amount intact. |
| Separate credit or unagreed fee | Keep the quoted amount intact and ask for clarification. |

[Settlement](../web/settlement.ts) rejects incomplete decisions, sums above the promise and a zero-cash decision alongside posted money. Adding, changing or removing a term or promise invalidates the prior decision. Changing the selected promise also requires a fresh review. A positive cash obligation without posting evidence leaves the difference unknown.

## Worked example

A1 and A4 are distinct sources for transfer A15. After review there is one refund event with two citations. Its event ID is independent of both document IDs and the bank reference. A3 is the promise. The input references for the displayed subtraction lead back to A3 and A1/A4. See the [original synthetic records](research/buyer-cards.md).
