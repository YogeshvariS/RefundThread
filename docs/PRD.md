# RefundThread · One-order refund review

**Plan, 26 December 2026.** The owner approved the [focused scope](problem-statement.md). The buyer study is pending. This document defines what the product should do. See the [current implementation](../README.md) for what runs.

## Outcome

An Indian online shopper can explain a refund discrepancy in under two minutes using only records they choose. They can show how much the seller promised, how much they can confirm as posted, which records support each figure and what still needs clarification. The time target is a hypothesis. Test it against a calculator and a folder using the [study protocol](research/validation-plan.md).

## First release

| Priority | Buyer action | Acceptance check |
| --- | --- | --- |
| 1 | Open a synthetic case or start an empty one | The demo works without an account or API key. Reset affects only the demo. The empty case asks for a promise and posted credit. |
| 2 | Review a dated INR amount beside its source | Show the source label and exact location. Manual entry works without OCR. The buyer can correct, confirm or exclude the record. Unsupported money and impossible dates cannot enter the sum. |
| 3 | Resolve repeated records | Two records for the same reference block the figure until reviewed. A single payment can cite both. Equal amounts with distinct confirmed references count separately. Do not merge automatically. |
| 4 | Explain the result | Sort events by calendar day. Count one confirmed promise and confirmed posted credits. Show purchase and initiation as context. Show missing proof or conflicts in words and withhold the difference. A negative value means credits exceed the promise. |
| 5 | Correct or remove evidence | Recompute from the current case. If a surviving event loses support, require reconfirmation. Disable stale generated statements and preserve user edits for review. |
| 6 | Prepare a follow-up | Preview a neutral editable message, timeline, source index and open questions. Every generated amount links to its inputs. Let the buyer review the report before exporting. Never send it automatically. |
| 7 | Save and delete locally | A failed save is visible. Reopen a saved case with citations intact. Deletion removes associated source data. Warn that downloaded copies are separate. |

## Tests that matter

Use the [fictional records](research/buyer-cards.md) as examples, separately from the participant exercise.

| Situation | Required observation |
| --- | --- |
| A before review | A1 and A4 both cite A15. Identify both entries. Withhold the comparison. |
| A after linking | Count 399900 paise once with both citations. A3 minus that payment gives 100000 paise for review. A5 does not settle it. |
| B after linking | Use B5, not the 350000 paise invoice. B2 and B4 together support one 260000 paise credit. Difference 60000 paise. |
| C | C2 and C3 provide no posted credit. Payment confirmation missing. No numeric difference. |
| A with an additional distinct, confirmed 100000 paise credit | Show zero. Retire the previous request for clarification. |
| Two conflicting promises, earlier credit, unresolved candidate or invalid record | Explain what needs review. Do not select a winner or show an unsupported balance. |

## Boundaries

One order, INR only, one effective promise. Avoid multi-order allocation, exchange rates, automated filing, legal judgments, inbox or bank connections and cloud sync. Defer OCR until it improves on manual entry under the [technical gates](research/technical-feasibility.md). Maintain a keyboard path, visible focus and text explanations independent of colour. Test a 360 px viewport and a physical phone before release.

Next decisions depend on buyer observations. Look for time spent matching credits versus locating documents, misunderstandings about “initiated” and signs that a folder already suffices. See [success criteria](success-criteria.md).
