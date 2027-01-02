# RefundThread

**Every refund has a story. Trace yours.**

Compare a seller’s refund promise with the credits you can confirm. See which records support each amount and what still needs review.

## Try the browser prototype

Use fictional data only. This local trial uses Node.js 22.13+ on the 22.x line or 24+, npm and a current desktop browser. The first install requires registry access. The CLI examples below still run without an install.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the loopback address printed by Vite, normally [the local workspace](http://127.0.0.1:5173/). Stop the server with Ctrl+C. For the production bundle run `npm run build` followed by `npm run preview`. Browser storage is specific to the profile, hostname and port.

### Create a case

1. In **My cases**, choose **New case**. Try a fictional keyboard, seller Example Store, order KEY-71, purchase ₹3,500 on 1 December 2026, destination Bank account.
2. Choose **Add promise**. Enter ₹3,200 on 12 December. Give the source a label such as “Seller chat” and a location such as “Message 3”. Review and confirm. Without a posted credit the difference stays unknown.
3. Choose **Add credit**. Enter ₹2,600 on 18 December, reference TX-84731, source “Bank activity”, location “Row 12”. Check the order and destination. Confirm to see ₹600 for review. A separate ₹600 posting with a different reference would settle it. Leave out initiations and vouchers.
4. Select a figure or evidence row to inspect, edit or remove a record. Each confirmed change saves locally. The timeline and follow-up use the current entries. Manual citations identify the buyer's own notes. There is no transaction authentication.
5. Use **My cases** to search by product, seller or order ID and filter by status. **Close case** makes the order read-only until reopened. **Matched** describes the arithmetic. The bin permanently deletes the saved case after confirmation.

Use one INR order and one refund destination per case. An attached record or purchase file locks the seller, order ID and destination. Check the actual account yourself. A destination such as “Bank account” is only a category.

### Review evidence

- **Two sources for one payment**. Add a second ₹2,600 credit dated 18 December, reference “tx 84731”, source “Bank alert”, location “Alert 4”. Choose **Review as one credit** and compare both records. Use **Link and count once** only if they show one posting. The difference stays ₹600. If the amounts or dates disagree, check the original records. The same reference and destination on another order also block a new credit.
- **Competing seller promises**. Choose **Add another** and enter a ₹3,000 correction dated 14 December. The comparison and message pause. Use **Compare promises**, pick the applicable record and explain why. Choosing the correction changes the difference to ₹400. Review the decision again when the terms change. Both messages stay visible.
- **Optional files**. Open an event, choose **Attach file**, and select a fictional PNG, JPEG or PDF. Check the preview and page before attaching. Use **View file** to inspect, replace or delete it. The [fictional exercise](output/pdf/shopping-exercise.pdf) is a two-page sample for the preview. It describes separate examples.
- **Privacy and limits**. Use one file per source, at most 5 MiB, up to 12 pages per PDF, up to 12 megapixels and 8,000 pixels per side for images. Use unencrypted PDFs. The original bytes, including embedded metadata, stay in this browser profile. Anyone with access to the profile may see them. Attaching a file alone never changes an amount. Reading text requires a separate choice. The follow-up contains no original PDF or extracted quotation. A shared PDF stays in the order until its final linked record is deleted.

### Read a digital PDF

1. Create a **new** fictional order with product Wireless earbuds, seller Example Store, order ID **A**, purchase ₹4,999 on 1 December 2026 and destination Bank account.
2. Choose **Read a PDF** in the evidence checklist. Select the [two-page exercise](output/pdf/shopping-exercise.pdf). Use page 1 for order A. Page 2 describes a different order.
3. Choose **Show line** to see the promise on the page, then **Check promise**. The text offers ₹4,999. Enter 10 December 2026 from the adjacent date column. Review the values, tick the source check and choose **Confirm promise**. Closing the dialog before confirmation discards the candidate.
4. Open the saved promise, choose **View file**, then **Find another record in this PDF**. Check the first ₹3,999 posting, enter 15 December 2026, verify A15 and confirm. The difference is ₹1,000. The second A15 line is the same posting. Review and link it once to keep both citations.
5. Select the citations to reopen the supporting page and excerpt. A confirmed correction updates the calculation. If it changes a suggested amount, date or transfer reference, the app pauses sharing. Check the document and use the matching value, or remove the incorrect record and enter the correct evidence separately.

The reader looks for explicit English INR promises, posted credits, store credits and deductions in selectable text. It handles individual lines, some wrapped statements and aligned tables with recognizable headings. A row highlight can include a balance. Verify the actual amount column. Ambiguous dates and missing references need buyer input. Scans, unsupported layouts and unclear wording may require manual entry. Confirming saves the **whole PDF**, including other pages and metadata, plus the selected excerpt. Use only fictional documents.

### Check a mixed refund

Start with the fictional KEY-71 order in step 1 of [Create a case](#create-a-case). Skip the manual examples in steps 2 and 3. Use a fresh browser profile if this order is already saved.

1. Choose **Read a PDF** and open the [practice refund](output/pdf/mixed-refund.pdf). Check the wrapped ₹3,200 promise and enter 12 December 2026 from the seller agreement. Confirm it.
2. Reopen the same PDF for each remaining suggestion. Confirm the ₹500 store credit, ₹100 deduction and ₹2,200 posted credit. Check TX-35. Leave out the pending and reversed rows. For evidence without a readable PDF, use **Add store credit** or **Add deduction** and record the source location.
3. Select **Review terms**. Choose the agreed, issued split and the agreed fee. Explain how the agreement supports both choices. Confirm to see **₹2,600 cash expected, ₹2,200 received and ₹400 to clarify**. Follow the citations back to the page.
4. Try **Revisit terms**. If a fee was already reflected in the quote, leave cash unchanged for that item. An unrelated voucher or unagreed fee also leaves cash unchanged. When a voucher is agreed but still outstanding, choose **awaiting issue** so the follow-up asks about it separately.

### Explore the fictional demos

1. Choose **Demo cases** and open **Wireless earbuds**. Select ₹1,000 to inspect E05 and E06. Press Escape to return.
2. Choose **What if?** to see ₹400 as a possible outcome. **Discard** leaves ₹1,000 confirmed. Use **Review credit** and confirm E07 separately. The received total becomes ₹4,599 and the follow-up now cites all three sources.
3. Try **Save case**, reload, then use the bin to delete the saved copy. **Reset demo** restores the original working example. It leaves any saved version in place until you save or delete it.
4. Open **Demo cases** for A, B and C. Try **Count once** on the repeated credits. Open a record to correct an amount and confirm it again. A buyer adjustment that disagrees with its source blocks the cited message.

The text download and clipboard are user-controlled copies. They survive deleting a case. Other users of this browser profile can access saved examples. Clearing site data can erase them. No account, hosted AI, bank access or upload is involved.

### Verify locally

Run `npm run check` with Google Chrome installed. It runs Node tests, type-checks, builds, then runs [manual case checks](e2e/manual.spec.ts), [PDF checks](e2e/pdf.spec.ts), [mixed refund checks](e2e/mixed.spec.ts) and [demo checks](e2e/trial.spec.ts) against development and production on loopback ports 5186 and 4186. The tests use new browser contexts. The [browser trial](codex-evidence/02-browser-trial.md), [manual case record](codex-evidence/03-manual-cases.md) and [evidence review](codex-evidence/04-evidence-review.md) describe coverage and open risks. See the [PDF suggestions report](codex-evidence/05-pdf-suggestions.md) for extraction limits and checks.

## Run the local examples

Use Node.js 22 or later from this folder. No packages, account or network required. All records are fictional.

```sh
node demo.js
node review.js
node --test
```

[The case demo](demo.js) replays three [synthetic exercises](docs/research/buyer-cards.md). It pauses the comparison when a bank alert and statement might describe the same transfer. It then **simulates** an explicit buyer decision to link the two records. It never contacts a bank or merchant.

| Example | Expected result |
| --- | --- |
| A · Earbuds | A1 and A4 support one ₹3,999 posting. A3 promises ₹4,999. Difference ₹1,000 for review. |
| B · Keyboard | B5 promises ₹3,200. The ₹3,500 invoice is context. B2 and B4 support one ₹2,600 posting. Difference ₹600 for review. |
| C · Lamp | The seller initiated the refund. Without a posted credit the difference is unknown. |

[The original CLI](review.js) still prints INR 1000.00 for the [two-entry fixture](example.json). It assumes pre-confirmed, distinct events and cannot check payment identity. Use [case review](src/domain/review-case.js) for decisions, citations and potential repeats. Both paths use [one calculator](src/domain/reconcile.js) with integer paise and validated dates. A negative difference means confirmed credits exceed the promise. No result establishes liability.

## What is ready

The [browser workspace](web/main.tsx) and CLI share the same [case review engine](src/domain/review-case.js). [Tests](tests/review-case.test.js) cover duplicate review, confirmation, correction, missing proof, removal and the three cases in every input order. Reference matching is a warning heuristic. Different dates, amounts or inconsistent labels can still obscure a duplicate.

The [scenario tests](tests/investigation-feasibility.test.js) also demonstrate how a separate ₹600 posting changes a ₹1,000 difference to ₹400 in a copied case. The [optional PDF experiment](docs/research/technical-feasibility.md) uses separate research tools. Neither a browser nor an OCR package is needed to run the commands above.

The [requirements](docs/PRD.md), [buyer journey and sketches](docs/user-flows.md), [case model](docs/data-model.md) and [architecture](docs/architecture.md) describe the browser plan. The workspace saves manually entered cases separately from bundled demos and downloads a cited text message. Manual orders support competing promises, linked payment evidence and local file previews. Digital PDF suggestions require buyer confirmation. In-app OCR, PDF reports and buyer validation remain open. Keep real documents out of this project.

[Project context](PROJECT_CONTEXT.md) · [Research and experiments](codex-evidence/01-understand.md) · [Evidence log](EVIDENCE.md) · [Roadmap](docs/roadmap.md)

[Why we chose RefundThread](docs/research/naming-research.md) · [GitHub repository](https://github.com/YogeshvariS/RefundThread)
