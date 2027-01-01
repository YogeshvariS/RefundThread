# Day 9 · PDF suggestions with buyer confirmation

**1 January 2027** · Build, Review, Test, Automate and Document

The owner asked for text extraction, source-linked suggestions and buyer confirmation. [Day 8](04-evidence-review.md) was already on public main at [615abe0](https://github.com/YogeshvariS/RefundThread/commit/615abe06269f10f0616747621eecd6b608704e5e). An unfinished local implementation was present on `feat/pdf-suggestions`. This milestone completes that work with source highlighting, safer parsing, shared storage, tests and documentation.

## Reproduce the review

Follow the [local setup](../README.md#try-the-browser-prototype) and [PDF walkthrough](../README.md#read-a-digital-pdf). Use order **A** and the [fictional exercise](../output/pdf/shopping-exercise.pdf). A clean profile starts empty.

[Locate the line](screens/pdf-line.png) · [Compare before confirming](screens/pdf-confirmation.png) · [Reopen the saved citation at 360 px](screens/pdf-citation-mobile.png)

- On the first page, the reader identifies one ₹4,999 promise and two records of a ₹3,999 credit. The purchase and the ₹1,000 initiation do not supply a promise or payment. The second page belongs to a different order.
- The buyer inspects the original line and enters the full date from the adjacent column. A checkbox and confirmation are both needed. Back to edit clears the check. Canceling leaves the case and local files unchanged.
- The two credit lines share reference A15. The buyer compares the locations and confirms one posting. The resulting difference is **₹1,000**. A saved citation leads to the page, highlight and excerpt, even after a reload. Removing the first of two linked records retains the original. Removing the last releases it.
- A correction to ₹2,699 against a ₹3,200 promise yields ₹501. Sharing pauses because the source says ₹2,600.50. Reconfirming ₹2,600.50 restores the ₹599.50 difference. The text export uses the updated calculation and source IDs. It excludes the unrelated test marker, the original document and the transaction reference.

## Checks and fixes

Run `node review.js`, `node demo.js` and `npm run check`. The two-entry CLI returned INR 1000.00. The synthetic A and B demos produced ₹1,000 and ₹600 after their simulated decisions. C remained unknown.

- A type check caught an unavailable rectangle helper. Converting two corners with the installed viewport API produced the highlighted line. Inspected the line and review screen in an isolated Chrome profile at 1366 px and the saved citation at 360 px.
- The first full run passed 52 of 56 Playwright checks. A UPI credit on another line incorrectly hid a bank-order promise. Restricted page-level destination inference to lines without a currency marker. A separate assertion expected 4999 where the money field correctly displayed 4999.00. Each failure occurred on both builds.
- After the fixes, all 30 Node tests and 58 Playwright checks passed with zero failures. Type-checking and the production build passed. Each build ran one direct parser check and 28 Chrome scenarios. The new dense-page test discarded earlier suggestions before presenting a replacement file.
- The [PDF scenarios](../e2e/pdf.spec.ts) include page switching, ambiguous dates, numeric grouping, excess precision, mixed orders, a two-column page, cancellation, stale-tab rejection, corrections and linked deletion. The local sample and generated text PDFs provide known values. The two image-only pages required manual entry. Damaged input yields a readable error. A separate local check with a password-protected blank PDF generated using pypdf 7.4.2 returned “Encrypted PDFs are unsupported.” The helper and temporary document stay outside the project history.
- The monitored example rendered markup as text and found no chosen evidence markers in the inspected request fields or outgoing WebSocket frames. The case record contained the selected excerpt and excluded the unrelated marker. The separately stored original still contains **all** pages and metadata.
- The build kept the 3.02 kB gzipped text reader in a separate chunk. The main JavaScript bundle measured 100.43 kB gzipped. Page changes reuse the same input blob and fingerprint. Excerpts from a byte-identical PDF within one order share storage. Indexed source lookup avoids repeated list scans in the timeline. Bundle sizes are from this local build. Two existing Lucide directive warnings remain.

## Implementation record

- Added the [reader](../web/pdf-text.ts), [suggestion cards](../web/PdfSuggestions.tsx), [reader styles](../web/pdf-review.css), [shared amount parser](../web/amount.ts), [test helpers](../e2e/case-helpers.ts), [PDF checks](../e2e/pdf.spec.ts), this report and the three linked screenshots.
- Updated [preview](../web/preview.ts), [file dialog](../web/FilePanel.tsx), [evidence styles](../web/evidence.css), [workspace](../web/ManualWorkspace.tsx), [checklist](../web/Checklist.tsx), [forms](../web/CaseForms.tsx), [timeline](../web/Thread.tsx), [case model](../web/manual.ts), [review model](../web/model.ts), [store](../web/case-store.ts) and [manual checks](../e2e/manual.spec.ts).
- Updated the [guide](../README.md), [project context](../PROJECT_CONTEXT.md), [architecture](../docs/architecture.md), [data model](../docs/data-model.md), [roadmap](../docs/roadmap.md), [competition checklist](../docs/competition-checklist.md), [evidence log](../EVIDENCE.md), [daily log](daily-log.md), [capability matrix](capability-matrix.md), [model usage](model-usage.md) and [scorecard](scorecard.md).
- Used repository review, GitHub verification, implementation, browser automation, screenshot inspection and regression testing. The runtime identified the GPT‑6 family. Exact variant, effort, duration and token counts were unavailable. High effort was recommended.

## Boundaries and next work

The rules target single-line English INR statements. They can miss valid wording and misclassify unusual layouts. Extracted text can differ from visible content. Highlights are approximate. Confirm values against the original. Keep scans, unclear payment terms and unsupported documents on the manual path. No OCR, automatic bank verification, physical phone test, buyer result, PDF report or deployment is claimed.

Next, test more layouts and mixed payment terms. The owner is handling buyer validation separately. No buyer action blocks local development. The internal 20 January target remains 19 calendar days away. The organizer cutoff is unconfirmed.

Find this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/05-pdf-suggestions.md`.
