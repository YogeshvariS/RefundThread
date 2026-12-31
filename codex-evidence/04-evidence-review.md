# Day 8 · Reviewing competing evidence

**31 December 2026** · Build, Review, Test, Automate and Document

The owner asked to implement the next feature and improve how the prototype manages evidence. Work started from [Day 7 on main](https://github.com/YogeshvariS/RefundThread/commit/3a700d4fcc0312e09c284f84115ff098e459f407). The owner is handling [independent validation](../docs/research/problem-validation.md) separately. All examples below are synthetic.

## Try the decision

Follow the [manual walkthrough](../README.md#create-a-case) and [review steps](../README.md#review-evidence). The screenshots show a temporary Chrome profile. A fresh profile opens an empty directory.

[Compare the promises](screens/promise-choice.png) · [Inspect the selected sources](screens/evidence-review.png) · [Phone-sized view](screens/evidence-mobile.png) · [PDF preview](screens/pdf-preview-mobile.png)

| Step | What to check |
| --- | --- |
| Enter a ₹3,500 purchase and a ₹3,200 seller promise | The checklist still asks for posted payment evidence. The purchase price never sets the refund. |
| Enter a ₹2,600 statement credit and an alert for the same posting | Both references, dates and amounts must agree. The buyer reviews distinct sources C2 and C3, then links them. The single credit leaves ₹600 to clarify. |
| Add an email correcting the promise to ₹3,000 | The case enters **Decision needed**. The follow-up and calculation pause. The buyer can compare the messages, choose one and explain why. |
| Select the correction | The difference becomes ₹400. The screenshot cites P4, C2 and C3. The earlier promise P1 stays visible as an alternative. The reason stays local. The automated scenario enters the correction before a second source, so it uses P3. |
| Inspect a document | Open its event, select a fictional file, check the page and attach explicitly. The page can be changed without replacing the file. Zoom stays inside the viewer. The file does not determine any amount. |

## Implementation and checks

- [Review rules](../web/manual.ts) reuse the existing paise calculator. Editing a promise clears an earlier choice, even when the amounts now match. A credit earlier than a candidate promise prevents selecting it. Removing part of a linked posting asks the buyer to recheck the survivor first. A new credit cannot reuse a reference at the same destination on another order.
- [Storage](../web/case-store.ts) upgrades the Day 7 database in place. The test starts with two different postings pointing at one row. The case opens for correction, the comparison is paused, and a distinct location restores the ₹200 difference. Matching uses normalized text. Older orders are preserved. Cross-order checks run on new transfer keys.
- [Preview](../web/preview.ts) loads PDF.js 6.5.438 and its local worker on demand. The browser renders only the selected page to a canvas. The checks cover PNG and JPEG, a saved [two-page PDF](../output/pdf/shopping-exercise.pdf), replacement, read-only viewing and deletion. A disguised SVG, mismatched type, oversized file, oversized dimensions, damaged PDF and 13-page PDF were rejected. The monitored PDF flow made no off-device HTTP requests. This observation applies to that run.
- The [browser tests](../e2e/manual.spec.ts) simulate a quota error between saving a blob and writing the case. The aborted transaction leaves zero files and a retry saves one. In a directory of 100 synthetic cases, a list, search and open produced one case-list read, one case read by key and zero file reads. The check measures storage access. It does not benchmark latency. Search still filters the in-memory list.
- The small-screen inspection found that a full page was difficult to read. Added zoom and fit controls and checked that the 326 px dialog stayed within the 360 px viewport. Changing the selected page, saving and reloading reopened page 2.

## Reproduce the checks

Run `npm ci --ignore-scripts` for setup. Run `node review.js`, `node demo.js` and `npm run check` with Chrome installed. The CLI returned INR 1000.00. The case demo returned ₹1,000 and ₹600 after the simulated decisions, and an unknown difference for the initiation-only lamp.

The initial type check caught an ambiguous save command. Separate delete and check actions fixed narrowing. The first browser run passed 37 of 40 checks. In both builds the duplicate comparison kept a third, hidden source card in the editing form. Clearing the obsolete comparison when opening the confirmation fixed that. One development test missed the storage-denied warning during concurrent edits. The cause was unconfirmed. Rechecked without editing the app during the run.

The final run passed 30 of 30 Node tests, type-checking, production bundling and all 42 Chrome checks (21 development, 21 production). Zero final failures. Both the two-source comparison and storage-denied recovery passed on each build. The initial JavaScript bundle is 97.58 kB gzipped in this build. The separate PDF library is 133.28 kB gzipped, plus a 1.27 MB worker before compression. The PDF viewer loads on demand. The build warns about two directives in Lucide React.

## Session record

- Created [Checklist](../web/Checklist.tsx), [FilePanel](../web/FilePanel.tsx), [preview rules](../web/preview.ts), [responsive styles](../web/evidence.css), this report and the four linked screenshots.
- Updated [case forms](../web/CaseForms.tsx), [case view](../web/ManualWorkspace.tsx), [dashboard](../web/Dashboard.tsx), [thread](../web/Thread.tsx), [manual records](../web/manual.ts), [store](../web/case-store.ts), [shared browser model](../web/model.ts), [tests](../e2e/manual.spec.ts), [dependencies](../package.json) and [lockfile](../package-lock.json).
- Updated the [guide](../README.md), [handoff](../PROJECT_CONTEXT.md), [evidence log](../EVIDENCE.md), [architecture](../docs/architecture.md), [data model](../docs/data-model.md), [roadmap](../docs/roadmap.md), [checklist](../docs/competition-checklist.md), [daily log](daily-log.md), [capability matrix](capability-matrix.md), [model record](model-usage.md) and [scorecard](scorecard.md).
- Used local repository review, GitHub history verification, implementation, headless Chrome, screenshot inspection and simulated storage failures. The runtime identified the GPT‑6 family. The active reasoning effort and exact variant were unavailable. High effort was recommended.
- The owner can supply anonymized buyer findings separately. No buyer action blocks the next local milestone. The internal target of 20 January 2027 remains 20 calendar days away. The organizer's exact cutoff is unconfirmed.

## Boundaries and next step

Use fictional files only. A file can retain embedded metadata. Anyone using the same browser profile can see it and clearing site data can erase it. Destination categories cannot distinguish individual accounts. Reference matching may miss variant IDs or block a legitimate reuse. Large or complex files can exceed browser capacity. Encrypted PDFs are unsupported. The size and page limits do not guarantee faithful rendering or safety for hostile input.

Manual entry remains necessary. The next step is a reviewable suggestion from a selected text PDF page with the excerpt and page preserved. Keep scans and reading failures on the manual path. No physical phone test, buyer findings, automated bank verification, hosted service, PDF report or release is claimed.

Find this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/04-evidence-review.md`.
