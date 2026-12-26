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

## Worked example

A1 and A4 are distinct sources for transfer A15. After review there is one refund event with two citations. Its event ID is independent of both document IDs and the bank reference. A3 is the promise. The input references for the displayed subtraction lead back to A3 and A1/A4. See the [original synthetic records](research/buyer-cards.md).
