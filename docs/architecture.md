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

## First implementation sequence

1. Implemented the [Node demo](../demo.js) and [case tests](../tests/review-case.test.js) for A, B and C. They exercise conflicts and corrections without UI or storage. The original CLI remains runnable.
2. Imported the domain code in development and production. Kept browser storage and UI outside the calculation.
3. The trial covers local source review, atomic save and a derived message. Add a report after manual case entry. Use only synthetic cases. Check requests for evidence transfer, failures under quota pressure, deletion and offline behaviour using the [experiment plan](research/technical-feasibility.md).

No storage, document parsing, browser isolation or export guarantees are established by a domain test. See the [current checkpoint](../PROJECT_CONTEXT.md).
