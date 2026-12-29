# Day 6 · Single-order browser trial

**29 December 2026 · Started one day ahead of the planned window.** The owner approved the [Day 5 architecture](01-understand.md#day-5-decision-brief) and is handling buyer validation separately. The trial uses fictional data only. Follow the [local setup](../README.md#try-the-browser-prototype) to reproduce it.

## What changed

A buyer can now open a cited amount, check the original line, correct the amount, reconfirm it and return to the comparison. The [React view](../web/Thread.tsx) uses the same [review engine](../src/domain/review-case.js) as the CLI. Vite prebundles the local CommonJS modules in development and bundles them for production. No second calculator is needed.

| Trial | Result in Chrome |
| --- | --- |
| E05–E07 | ₹4,999 promised less ₹3,999 posted leaves ₹1,000. Previewing ₹600 gives ₹400. Discarding or reloading keeps ₹1,000. Confirming E07 changes receipts to ₹4,599, the difference to ₹400 and the message to three citations. |
| A and B | Duplicate postings block a total until the buyer counts them once. The results are ₹1,000 and ₹600. Removing one linked source requires reconfirmation. |
| C | The initiation is visible. The difference is unknown. The message asks for payment confirmation without asserting a numerical balance. |
| Corrections | Invalid decimal precision is rejected. A pending edit blocks comparison. Reconfirmation recalculates the amount. If the input differs from the source, the cited message remains unavailable. Checked settlement and one paisa of excess. |
| Source access | A displayed amount opens the cited records. Escape returns focus. The keyboard path covers preview, discard, confirmation, editing, reconfirmation and reset at 360 px. The confirmed example fit without horizontal page overflow at 320, 360, 390, 640, 768, 840, 1024 and 1366 px. |
| Local persistence | Save, reload, delete, reset, denied access, quota rejection and abort after a successful write were exercised. Failed writes retained the previous complete revision. A stale tab could not save, delete, copy or export over a newer one. |
| Privacy and outputs | During the monitored correction path no off-origin request or synthetic marker appeared in the inspected outgoing request data or WebSocket messages. The preview stayed out of IndexedDB, clipboard and text download. This is a limited runtime observation. |

## How to inspect the evidence

[Desktop workspace](screens/browser-desktop.png) · [Temporary comparison at 360 px](screens/browser-mobile.png) · [Confirmed credit](screens/confirmed-credit.png)

- [Model and message](../web/model.ts) keep source text separate from editable events. The unconfirmed E07 fixture is outside the case. The preview evaluates a temporary copy. Export and save read only the actual case. The text download contains a message, without attachments or a PDF report.
- [Source review](../web/Panel.tsx) preserves the original line. The buyer can adjust the event amount. A changed amount is labelled as a buyer edit. A confirmed event only records the user's decision within this demo.
- [Storage](../web/storage.ts) uses one IndexedDB entry per demo containing sources, events and a revision token. Read, comparison and replacement occur in a single transaction. Success is reported after commit. Closing the page can lose unsaved edits. Other users of the same browser profile can see saved records.
- [Playwright](../e2e/trial.spec.ts) runs ten checks per build with [loopback servers](../playwright.config.ts). Local automation was executed. No remote CI, deployment or participant study was run.

## Failures and retests

The first browser run passed 14/16. Both failures were in the denial simulation. Deleting the test override removed Chrome's own IndexedDB property and left it undefined. A separate probe reproduced this. Restoring the original property descriptor and verifying access before retry resolved both failures. All 16 passed again. Added four more runs for keyboard focus, filter reset, corrections, excess and source removal.

Running the whole command with the local workspace open exposed a second issue. Vite rejected a duplicate development server using the same cache. Playwright now uses a separate Vite cache directory for its servers so development can continue during testing.

Tested on Windows with Node 26.15.0, npm 11.21.3, desktop Chrome 159.0.8154.113 and Playwright 1.66.1. See the [lockfile](../package-lock.json). React, Vite and React DOM use MIT, TypeScript and Playwright use Apache-2.0, Inter uses OFL-1.1 and Lucide React uses ISC. The pinned dependencies use local assets and require no paid service. The install-time npm audit returned zero known vulnerabilities. Vite warned about two Lucide `use client` directives. Both client builds rendered the controls. No server-rendered build was tested.

The final `npm run check` passed 30/30 Node tests, type-checking, the production build and 20/20 browser checks with the interactive preview still running. A local check of 362 Markdown links and 20 commit references found no missing targets. Git whitespace checks passed.

## Limits and next step

The four examples are fixed. A and B exercise duplicate decisions. Alternate promises are still a [domain test](../tests/investigation-feasibility.test.js). The draft is a generated template. A full editor, document uploads, PDF export, real-device tests and independent buyer observations remain open. The next step is manual entry for a single order, with explicit currency, destination and transaction identity checks before admitting a credit. Keep real records out of the demo.

Locate this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/02-browser-trial.md`.
