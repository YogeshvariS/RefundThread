# Which refund credits can I explain?

**Focused MVP approved by the owner on 26 December 2026.** Help an Indian online shopper compare a written refund promise with posted credits, check the source of every amount and prepare a factual follow-up on their device.

## The decision a buyer faces

A seller says a refund was processed. A buyer can see one credit. Should they ask about a difference, look for a second payment or wait for proof? A receipt shows the purchase price, a message may show an intention, and a posted entry shows what arrived. Treating those as interchangeable can produce an inaccurate complaint.

The [earlier comparison](competitor-analysis.md) documents grievance activity. The [updated matrix](research/competitor-analysis.md) shows that tracking, matching and cited reports have precedents. The open question is whether an updated explanation helps the buyer avoid a wrong claim. Difficulty assembling proof and preference for local processing remain hypotheses. [Proposed users](personas.md) have not been interviewed.

## The two-minute demonstration

Proposed on 28 December. The [scenario tests](../tests/investigation-feasibility.test.js) model the monetary subset. [The original CLI](../example.json) still has only a promise and one posting. The A/B/C records are separate research exercises. The labels here follow the demonstration inventory.

| December 2026 | Fictional source | Role in the case |
| --- | --- | --- |
| 1 | E01 · Mallow Quay earbuds invoice for ₹4,999 | Purchase context only |
| 4 | E02 · delivery confirmation | Context |
| 5 | E03 · defect photograph label | Attributed buyer observation. Image authenticity and cause unknown. |
| 6 | E04 · support chat requesting a return | Ask about pickup proof if applicable. |
| 10 | E05 · seller confirmation for ₹4,999 | Applicable promise after review |
| 15 | E06 · posted ₹3,999, POST-1 | Confirmed credit |
| 18 | E07 · separate posted ₹600, POST-2 | New evidence to preview, then review and confirm |

1. **0–30 seconds.** Open the synthetic case and review E05 and E06. ₹4,999 less ₹3,999 gives ₹1,000 for review. The invoice supplies context only.
2. **30–60 seconds.** Open the cited record beside each amount. Show that pickup evidence is missing without asserting that pickup never occurred.
3. **60–90 seconds.** Preview E07. The possible result is ₹400. Discard once and show the unchanged ₹1,000. Explicitly confirm the posting from its source.
4. **90–120 seconds.** Show ₹4,599 received and ₹400 for review. Verify that the timeline, explanation and report preview all agree. Export on request. Send nothing.

Example of a revised, supported request

> You confirmed a ₹4,999 refund on 10 December [E05]. I can see ₹3,999 on 15 December [E06] and ₹600 on 18 December [E07]. Could you help me reconcile the remaining ₹400 [E05, E06, E07]?

Two separate variants test a different 12 December promise for ₹4,399 (E08) and a second screenshot of POST-1 (E09). Require explicit resolution, then show the updated citations. The optional combined walkthrough can begin with both promises and only display ₹1,000 after the buyer selects E05.

## Agreed scope and indicative estimates

| Decision | Benefit and trade-off | Rough solo effort and upkeep | Evidence it produces |
| --- | --- | --- | --- |
| Build one INR order, one confirmed promise and several posted credits first | Makes every term checkable. Keep competing messages visible until one is selected. Excludes multi-order allocation and currency conversion. | 2–4 days for the manual flow, maintain one calculation path | Boundary tests and an observable user journey |
| Use manual entry plus source previews and corrections | Reliable even if OCR fails. Costs typing time. Keep a stable source ID, page or line, original text and user decision. | 2–3 days, simple storage migration tests | Correction and deletion trace, privacy tests |
| Add duplicate review and a clear unknown state | Avoid counting two screenshots of the same entry. Matching amounts alone cannot justify merging. | 1–2 days, maintain conflict fixtures | Reviewable rule tests and demo reversal |
| Generate a template and an editable, cited report | Reproducible, no paid API. Mark user prose separately. Invalidate stale exports after changes and preserve edits for comparison. | 2–3 days, review wording, pagination and fonts | Source-to-report regression and human review |
| Gate image OCR and PDF suggestions on measured benefit | Faster capture if accurate. Adds assets, mobile memory and maintenance costs. | 1–2 days for experiments, integration only if it passes | [Feasibility gates](research/technical-feasibility.md) |

Internal estimates overlap and exclude release work. The recommended minimum also includes local save with a visible failure state, delete/reset, manual missing-proof checklist, keyboard access and a small-screen path. Keep the draft editable, export only after review, and distinguish user-entered notes from documented facts.

The updated brief requests a searchable case list. Add basic title and status filtering after the single-case flow works. Keep reminders, filing, legal scoring, general AI chat and account connections outside this release. Defer multilingual OCR, sync, redaction, advanced classification and PWA installation. If scope tightens, cut automatic extraction before source review, deletion, accessible manual entry or export. A print-to-PDF fallback must be labelled accurately.

## Product risks

- A folder and calculator may suffice. Measure errors, source lookup and time against that alternative. If only writing matters, reassess a space already served by drafting tools.
- Store credit, coupons, fees and reversals can explain differences. Surface outside-scope records separately and ask for clarification. Never net them into confirmed INR credits automatically.
- A dispute may be a one-off task. Avoid an assumed subscription business. Test whether participants voluntarily keep a summary. The [name review](research/naming.md) identified similar products. Check whether buyers understand what RefundThread does.
- Users may assume “local” means permanent or encrypted. Explain browser-profile access, clearing data and downloaded copies. An exported report can itself disclose sensitive details.
