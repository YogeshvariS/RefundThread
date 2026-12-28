# Which refund credits can I explain?

**Focused MVP approved by the owner on 26 December 2026.** Help an Indian online shopper compare a written refund promise with posted credits, check the source of every amount and prepare a factual follow-up on their device.

## The decision a buyer faces

A seller says a refund was processed. A buyer can see one credit. Should they ask about a difference, look for a second payment or wait for proof? A receipt shows the purchase price, a message may show an intention, and a posted entry shows what arrived. Treating those as interchangeable can produce an inaccurate complaint.

The [comparison](competitor-analysis.md) establishes adjacent tools and real grievance activity. Difficulty assembling proof and preference for local processing remain hypotheses. [Proposed users](personas.md) have not been interviewed.

## The two-minute demonstration

All labels refer to invented records. Only the last two rows exist in [the CLI fixture](../example.json). The rest are a proposed walkthrough.

| Date in December 2026 | Event | Source | Effect |
| --- | --- | --- | --- |
| 1 | Earbuds purchased for 499900 paise | E1 synthetic invoice, line 1 | Purchase context only |
| 4 | Parcel delivered | E2 delivery note, line 1 | Context |
| 5 | Buyer reports a defect | E3 dated buyer note, line 1 | Attributed observation |
| 6 | Replacement requested | E4 support chat, line 1 | Request only |
| 10 | Seller promises 499900 paise | E5 Synthetic seller message 1 | Confirmed promise |
| 15 | Posted credit of 399900 paise | E6 Synthetic bank entry 2 | Confirmed receipt |

1. **0–30 seconds.** Open the synthetic case. Show **₹4,999 [E5] − ₹3,999 [E6] = ₹1,000 for review**. Keep the invoice out of the subtraction.
2. **30–60 seconds.** Select an amount to see its original line and recorded value together. Show the buyer which record counts and why.
3. **60–90 seconds.** Temporarily exclude E6. The result becomes “Payment confirmation missing” and the draft drops the amount in question. Restore E6. Add a second confirmed ₹1,000 credit from a separate synthetic posting E7. The difference becomes zero. The old request must not survive.
4. **90–120 seconds.** Reset to the original example. Review and export the cited summary. Nothing is sent.

Example draft for the original pair

> Your 10 December message [E5] confirmed a refund of ₹4,999. I can identify a credit of ₹3,999 on 15 December [E6]. Could you explain the ₹1,000 difference or share the reference for any additional credit?

## Agreed scope and indicative estimates

| Decision | Benefit and trade-off | Rough solo effort and upkeep | Evidence it produces |
| --- | --- | --- | --- |
| Build one INR order, one confirmed promise and several posted credits first | Makes every term checkable. Excludes multi-order allocation, competing promises and currency conversion. | 2–4 days for the manual flow, maintain one calculation path | Boundary tests and an observable user journey |
| Use manual entry plus source previews and corrections | Reliable even if OCR fails. Costs typing time. Keep a stable source ID, page or line, original text and user decision. | 2–3 days, simple storage migration tests | Correction and deletion trace, privacy tests |
| Add duplicate review and a clear unknown state | Avoid counting two screenshots of the same entry. Matching amounts alone cannot justify merging. | 1–2 days, maintain conflict fixtures | Reviewable rule tests and demo reversal |
| Generate a template and an editable, cited report | Reproducible, no paid API. Mark user prose separately. Invalidate stale exports after changes and preserve edits for comparison. | 2–3 days, review wording, pagination and fonts | Source-to-report regression and human review |
| Gate image OCR and PDF suggestions on measured benefit | Faster capture if accurate. Adds assets, mobile memory and maintenance costs. | 1–2 days for experiments, integration only if it passes | [Feasibility gates](research/technical-feasibility.md) |

Internal estimates overlap and exclude release work. The recommended minimum also includes local save with a visible failure state, delete/reset, manual missing-proof checklist, keyboard access and a small-screen path. Keep the draft editable, export only after review, and distinguish user-entered notes from documented facts.

Remove dashboards, search across many cases, reminders, automated filing, legal scoring, general AI chat, mailbox and bank connections from this release. Defer multilingual OCR, sync, redaction, advanced classification and PWA installation. If scope tightens, cut automatic extraction before source review, deletion, accessible manual entry or export. A print-to-PDF fallback must be labelled accurately.

## Product risks

- A folder and calculator may suffice. Measure errors, source lookup and time against that alternative. If only writing matters, reassess a space already served by drafting tools.
- Store credit, coupons, fees and reversals can explain differences. Surface outside-scope records separately and ask for clarification. Never net them into confirmed INR credits automatically.
- A dispute may be a one-off task. Avoid an assumed subscription business. Test whether participants voluntarily keep a summary. The [name review](research/naming.md) identified similar products. Check whether buyers understand what RefundThread does.
- Users may assume “local” means permanent or encrypted. Explain browser-profile access, clearing data and downloaded copies. An exported report can itself disclose sensitive details.
