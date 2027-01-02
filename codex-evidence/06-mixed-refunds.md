# Day 10 · Mixed refunds and statement layouts

**2 January 2027 · Build, Review, Test, Automate and Document**

A buyer can keep the seller's written promise, record non-cash terms and check the remaining cash against distinct confirmed postings. The owner requested more layouts and stronger payment detection. GitHub main and local main matched at [Day 9](https://github.com/YogeshvariS/RefundThread/commit/cb1f9ab46b1391f5356699f41fefe272cbfd3a52) before this local branch.

## Reproduce the result

Follow the [practice steps](../README.md#check-a-mixed-refund) using the [fictional order](../output/pdf/mixed-refund.pdf). Check the agreement date above the wrapped promise. The reader leaves this date for the buyer. The table contains five rows. TX-36 is pending and TX-37 is reversed. Neither changes the result.

| Source in the practice run | Amount | Treatment |
| --- | ---: | --- |
| Seller promise P1 | ₹3,200 | Preserve the original amount |
| Store credit S2 | ₹500 | Agreed and issued |
| Return fee D3 | ₹100 | Agreed and included in the original quote |
| Expected in the bank | ₹2,600 | Subtract the two agreed terms once |
| Confirmed posting C4 | ₹2,200 | Count TX-35 once |
| **To clarify** | **₹400** | Cite P1, S2, D3 and C4 |

Confirmed each suggestion, saved the terms, reloaded and downloaded the text in isolated Chrome. The final citation opened four records. The download contained the revised amount and source IDs. The transaction references and buyer's private rationale were absent. This checks one synthetic export.

- [PDF row and posting](screens/day10-table.png) shows the highlight on a separate browser-generated fixture with the same amounts.
- [Review terms](screens/day10-terms.png) shows the cash preview and required explanation. [Breakdown](screens/day10-breakdown.png) preserves the gross promise. These manual screenshots use P1, C2, S3 and D4 because the payment was entered second.
- A separate or unagreed item does not lower cash expected. A term already in the quoted net amount does not lower it twice. An outstanding agreed voucher prompts a question about issuance. A store-only settlement can have no cash due without inventing a bank credit.

## Checks and fixes

- Ran `node review.js` and `node demo.js`. The original example returned INR 1000.00. A and B yielded INR 1000.00 and INR 600.00 after simulated decisions. C remained unknown.
- The first 68 Playwright checks passed. The development console still reported an error while stopping the dense PDF stream. The installed reader requires an Error reason for cancellation. Waiting for acknowledgement could stall on a finished worker. Supplying the reason and letting preview teardown finish the work fixed the delay. Five successive oversized inputs returned manual guidance without a browser exception. The [dense-page test](../e2e/pdf.spec.ts) now checks browser exceptions too.
- An aligned statement initially yielded zero suggestions because the text layer merged the balance and reference. The reader now recognizes that pairing only with a corresponding header and matching text. It suggested ₹1,250.50 with TX-98. The ₹90,000 balance stayed in the excerpt. A debit, a two-sided entry, interest and a pending credit were excluded.
- The expanded run passed 70 of 74 checks. In both builds the dense page timed out and one assertion incorrectly expected an explicit store-credit refund to disappear. Corrected the test to require a store credit. The [mixed tests](../e2e/mixed.spec.ts) cover changed promises, revised terms, exact paise, reference ambiguity, corrections, shared PDF storage, zero cash and 360 px layout.
- The final `npm run check` passed all 30 Node tests, type-checking, the production build and all 74 Playwright checks. Each build ran three direct parser checks and 34 Chrome scenarios.
- The production PDF text chunk measured 5.03 kB gzipped and the main script 103.35 kB gzipped. The layout pass uses bounded page data and sorts cells within visual rows. It reuses the existing on-demand reader, local worker and shared original. No new runtime dependency. Two existing Lucide module directive warnings remain.

## Implementation and limits

[Page grouping](../web/pdf-layout.ts), [extraction](../web/pdf-text.ts), [payment references](../web/payment.ts), [suggestions](../web/PdfSuggestions.tsx) and [file review](../web/FilePanel.tsx) preserve source identity and explicit confirmation. [Term decisions](../web/Terms.tsx), [styles](../web/terms.css), [forms](../web/CaseForms.tsx), [workspace](../web/ManualWorkspace.tsx), [checklist](../web/Checklist.tsx), [timeline](../web/Thread.tsx) and [dashboard](../web/Dashboard.tsx) use the [case records](../web/manual.ts), [settlement](../web/settlement.ts) and [review model](../web/model.ts). See the [architecture](../docs/architecture.md) and [data model](../docs/data-model.md).

Only selectable English INR records were tested. The layout rules depend on alignment, reading order, recognizable labels and clear status wording. A sentence containing several amounts can require separate manual entries. Check the original page and actual destination. The prototype supports one cash destination category per case. No OCR, automatic bank verification, physical phone result, buyer study or deployment is claimed.

Next, test capacity, deletion and recovery of shared evidence. The owner is handling buyer validation separately. The internal target is 20 January, 18 calendar days away. The exact organizer cutoff is unconfirmed. See the [daily log](daily-log.md), [model record](model-usage.md), [capability matrix](capability-matrix.md) and [internal scorecard](scorecard.md).

Find this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/06-mixed-refunds.md`.
