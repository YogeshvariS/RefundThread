# What would justify continuing?

Internal decision thresholds set before field work. No measured user outcomes yet. Five people can uncover usability problems but cannot establish market demand. Use the [facilitator protocol](research/validation-plan.md).

| Question | Proposed gate | Action on a miss |
| --- | --- | --- |
| Is the problem worth solving? | At least 3 of 5 independently mention matching credits or locating proof before seeing a solution. | Revisit the primary segment and ask what would actually save effort. |
| Does the workflow help? | At least 4 of 5 correctly explain and cite their tool case unaided within 120 seconds. Require more correct completions than usual practice, or equal accuracy and at least 20% lower median time among paired completions with at least three such pairs. | Inspect card and order effects. Simplify and repeat before adding features. Report counts even if the comparison is inconclusive. |
| Does missing proof stay unknown? | All 5 avoid a numeric claim on C. No generated amount or unsupported statement when a required source is removed. | Stop, revise wording and recomputation, retest. |
| Can reviewers reproduce each amount? | Every included credit points to a confirmed event and source location. Each generated amount resolves to its inputs after edit, deletion and reload. | Block export of affected claims until resolved. |
| Is the release trustworthy? | All deterministic tests pass. No silent overwrite on storage failure, no evidence in outbound requests, no stale claims in exported reports. Keyboard and mobile paths complete on named tested targets. | Block release or remove the failing optional feature. |

Report observed counts, devices, build revision and deviations. Keep OCR quality, export correctness and browser performance separate from user validation. See the [technical experiments](research/technical-feasibility.md) for the proposed sample sizes.

## Day 4 additions · release checks

The earlier five-person thresholds are unchanged. Use the [interview guide](research/problem-validation.md) before showing a solution. Evaluate the [signature features](research/signature-features.md) together on synthetic cases.

| Acceptance check | Current evidence | Stop condition |
| --- | --- | --- |
| Open without registration, complete the E05–E07 demonstration in about 120 seconds and return to the exact source for every term | [Node scenarios](../tests/investigation-feasibility.test.js) and [Chrome tests](../e2e/trial.spec.ts). No participant timing. | A buyer needs the answer key or a paid service, or cannot navigate on mobile or keyboard. |
| Resolve conflicting promises explicitly, preserve both messages, and count two screenshots of the same posting once | Synthetic domain checks pass | A conflict silently resolves, a credit is counted twice or a different order, voucher or disputed deduction enters the bank total. |
| Preview ₹400, discard to ₹1,000, then confirm to ₹400. Remove both postings to reach unknown | [Chrome trial](../codex-evidence/02-browser-trial.md) checks saved data, clipboard and text download. PDF pending. | Preview touches saved data, copied text or a real export. Any stale statement survives a correction or source removal. |
| All factual draft sentences carry current, openable citations or a clear buyer label. A manual edit removes its verified status. | Cited template only. Buyer amounts that differ from a source block the message. No editor or PDF report yet. | Unsupported claim represented as verified. Deleted evidence still reachable. |
| Export the latest reviewed report with readable amounts, page numbers and an evidence index | Pending browser and PDF tests | Clipping, unreadable rupee text, missing source, privacy leak or old revision in output. |
| Keep manual review available for every imported field | [First text and OCR measurements](research/technical-feasibility.md) recorded separately | Any recognized field treated as confirmed or a processing failure prevents manual entry. |
