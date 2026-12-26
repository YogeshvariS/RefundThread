# Codex capabilities demonstrated

Day 1 entries come from the preserved [evidence](../EVIDENCE.md) and Git history. Day 2 actions were observed on 26 December 2026. This inventory records outcomes, not a feature count.

| Capability and purpose | Task and output | Verification and evidence | Value and limit |
| --- | --- | --- | --- |
| D1 · file editing and shell for a minimal baseline | Implemented [comparison](../review.js), [fixture](../example.json) and initial [tests](../review.test.js) | [Build commit](https://github.com/YogeshvariS/ProofBox/commit/6e171a7106dd1253622db77ab24eeea1e50b76e9), D2 rerun 5/5 | Isolated calculation from extraction. Historical run metadata unavailable. |
| D2 · repository inspection and Git for continuity | Read six files and compared both supplied historical objects with reachable trees | [Audit](daily-log.md), `git show`, `git diff --exit-code` and `git fsck` | Reconciled stale identifiers without changing history. Old objects are local only for audit purposes. |
| D2 · GitHub metadata for publication status | Checked visibility and main revision read-only | [Repository](https://github.com/YogeshvariS/ProofBox), [remote revision](https://github.com/YogeshvariS/ProofBox/commit/999391acf52f3dbc802ac6f5eee6db2aab125c73) | Corrected handoff. Does not establish release readiness. |
| D2 · browser inspection for inaccessible form | Read the visible submission page and compared with challenge page | [Checklist](../docs/competition-checklist.md) names required fields and file limit | Caught one-file constraint. No submission, file picker test or private screenshot. |
| D2 · public research for positioning | Compared 13 services and reviewed browser libraries, pricing and constraints | [Matrix](../docs/competitor-analysis.md), [feasibility](../docs/research/technical-feasibility.md) link claims to primary sources | Identified close substitutes and naming collisions. No product trials or user study. |
| D2 · code review, debugging and test generation | Probed boundary amounts, isolated [formatter](../format-inr.js) and added three tests | [Failure and retest](../EVIDENCE.md), `node --test` 6/7 before fix and 8/8 after | Protects exact display, no change to comparison contract. Duplicate transfer identity remains open. |
| D2 · planning and deterministic checks | Wrote [buyer cards](../docs/research/buyer-cards.md) and [measurement plan](../docs/success-criteria.md) | Ran reviewed A/B/C inputs against [domain code](../review.js) | Verified answer key only. Manual selection was necessary. |
| D2 · multi-file documentation and local Git | Linked [context](../PROJECT_CONTEXT.md), roadmap, requirements and decision records | [Daily log](daily-log.md), local link checks and Git diff review | Makes work resumable. These files still need final packaging and authorized publication. |

Browser inspection was of the organizer's form. There was no browser verification of the product. PR review, release, persistent automation and scheduled tasks have no run evidence yet.
