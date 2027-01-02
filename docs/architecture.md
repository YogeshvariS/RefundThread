# Local case review architecture

**Plan · 26 December 2026.** Keep amounts and citations in one snapshot that a reviewer can inspect and replay. No backend or remote account is needed for this design.

![Proposed local data path with user review and report boundaries](architecture.svg)

| Boundary | Responsibility | Never assume |
| --- | --- | --- |
| Local capture | Start with manual entries and bundled examples. Later decode selected files in a bounded worker and retain the original separately. | A file's contents can instruct the app. A suggestion proves a payment. |
| Review | Keep raw evidence and proposed values separate. Show edits and require buyer confirmation. Resolve repeated transfer references. | Two documents are two payments. An invoice sets the promised refund. |
| Domain | Validate the [snapshot](data-model.md), produce the full timeline, expose review issues, then pass eligible events into the existing deterministic calculation. | Missing evidence is a zero balance. |
| Persistence | Plan a single local transaction for the case, source records and document blobs. Show a recoverable save error on failure. On deletion remove source bytes, derived text and affected citations together. | The browser is permanent, encrypted or immune to eviction. |
| Presentation | Derive source links, totals, checklist and report from one revision. Recheck when data changes. Label personal edits separately and never send automatically. | A cached draft remains supported after an edit. |

## Why keep the calculation separate?

The original two-event CLI is a small, tested calculator for entries already vetted. Reusing its arithmetic avoids a second money implementation. A case needs extra decisions because different records can describe one transfer. The [case adapter](../src/domain/review-case.js) uses event IDs as unique calculator keys and retains the full citation list on each event. Preview and report can resolve those keys without filenames or private paths.

## Day 6 trial · 29 December 2026

The [browser prototype](../codex-evidence/02-browser-trial.md) connects the domain and CLI fixtures through [Vite aliases](../vite.config.mts). The component tree holds the current working copy and a preview flag. A prospective snapshot exists only during calculation. The confirmed message derives from the actual events at the time of the action. [IndexedDB](../web/storage.ts) uses one versioned entry per demo and checks the current revision token before a save, deletion, copy or download. No blobs, real documents, remote account or continuous synchronization are in scope for this trial.

## Manual case workspace · 30 December 2026

The [manual case model](../web/manual.ts) converts a reviewed order and its records into the existing domain snapshot. Each payment keeps its exact reference and source locator. Reference comparison also catches formatting changes. Original demo data remains isolated. The [manual store](../web/case-store.ts) keeps each order, source notes and records under a generated ID in the separate `refundthread-cases` IndexedDB database. The directory reads records locally and recomputes the comparison. The URL fragment includes only an opaque case ID.

Each successful write replaces the revision token. Save, deletion, copy and download compare the expected token with the stored one. A failed write leaves the review open. No derived amounts or draft copies are stored. The directory reads all manual case metadata and records for small local collections.

## Evidence review · 31 December 2026

- [Manual records](../web/manual.ts) produce immutable snapshots. The dashboard derives summaries once per list, while the timeline, amounts and message reuse the same review. A new revision gets a new snapshot. Weak maps allow unused snapshots to be released.
- Database version 2 adds seller/order and destination/reference indexes to the existing case store. An upgrade cursor populates the keys on earlier orders. Single-case actions read by ID. Index checks and changes share one transaction. A stale revision or failed write aborts the transaction.
- A second store holds one blob per case ID and source ID. The case stores media type, size, page number and page count. [File selection](../web/FilePanel.tsx) loads one source on demand. Explicit save, replacement, detachment, source removal and case deletion update both stores together. A failed save leaves the previous revision intact.
- [Preview code](../web/preview.ts) checks the header, declared type, extension and byte limit. For images it reads dimensions before decoding and checks the bitmap again. PDF.js loads on demand with a bundled worker, no annotation layer or interactive document viewer. The page renders to a canvas with a 1,600 pixel long-side limit. A 15-second timer abandons the preview. These controls limit exposure. They cannot bound all parser memory or authenticate the contents.
- The [checklist](../web/Checklist.tsx) reflects the selected promise, reviewed postings and outstanding questions. Attachments never set a field. Text suggestions must remain separate from confirmed values.

## Selected-page text review · 1 January 2027

The [reader](../web/pdf-text.ts) loads only for a PDF reading action. The existing local PDF.js worker renders the page and streams its text. Each page is limited to 1,800 text items, 18,000 text characters and 320 extracted lines, with up to 12 proposals from lines of at most 280 characters. Excessive input discards the partial reading. Page changes and closing the dialog cancel stale work. Ordinary previews skip text extraction.

Line breaks, vertical changes and large horizontal gaps split text. An approximate rectangle in viewport percentages locates an excerpt through zoom and reload. Text renders as plain strings. The reader excludes uncertain wording, mixed or invalid amounts and conflicting order or destination cues. The reviewed [entry form](../web/CaseForms.tsx) still checks the case, dates, money and duplicate transfer rules. It requires an explicit source check, separate from choosing a suggestion.

A local SHA-256 fingerprint identifies byte-identical PDFs for shared storage within one case. It cannot verify a seller or payment. The reader reuses a selected blob and its fingerprint across page changes. The [store](../web/case-store.ts) keeps the entire PDF, confirmed record and excerpt in one transaction. It keeps the existing version 2 database compatible with manual attachments. A [source index](../web/model.ts) lets the thread and follow-up resolve citations without repeatedly scanning the source list.

## Mixed refunds and structured PDFs

The [layout reader](../web/pdf-layout.ts) groups nearby cells on a shared baseline within the bounded page. An explicit header identifies the amount column. Bare numbers require an INR or rupee heading. A recognized debit column must indicate zero or a dash. The balance remains in the visible excerpt. Only the eligible amount enters parsing. A short wrapped statement requires an aligned monetary continuation. The combined highlight points to the original amount line for saved identity. Separators in joined excerpts show the boundaries of extracted runs.

[Payment checks](../web/payment.ts) reject common placeholders and order IDs on new or edited credits. The existing transfer comparison still checks repeats. Extracted fields remain suggestions. Review the page because layout, text order and status wording vary.

The [case adapter](../web/manual.ts) keeps source amounts unchanged. The [browser review](../web/model.ts) uses the existing calculation for confirmed postings and the [reviewed split](../web/settlement.ts) for cash expected. Both feed the overview and the cited message. A missing terms decision blocks comparison and sharing. A source correction permits recalculation but pauses sharing. The browser keeps the reason separate from the seller message. No new dependency, service, database migration or CLI change is required.

## First implementation sequence

1. Implemented the [Node demo](../demo.js) and [case tests](../tests/review-case.test.js) for A, B and C. They exercise conflicts and corrections without UI or storage. The original CLI remains runnable.
2. Imported the domain code in development and production. Kept browser storage and UI outside the calculation.
3. The trial covers local source review, atomic save and a derived message. Add a report after manual case entry. Use only synthetic cases. Check requests for evidence transfer, failures under quota pressure, deletion and offline behaviour using the [experiment plan](research/technical-feasibility.md).

No storage, document parsing, browser isolation or export guarantees are established by a domain test. See the [current checkpoint](../PROJECT_CONTEXT.md).
