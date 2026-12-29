# Understand · What changed in this refund?

**Written 29 December 2026.** The research below reconstructs 28 December from local commit `34581c6` and the [experiment record](../EVIDENCE.md). The [decision brief](#day-5-decision-brief) records the next proposal.

## What we learned on 28 December

An Indian online shopper has a seller's promise and several records that might describe the same credit. If a second credit arrives, can the buyer update a follow-up and show where each amount came from? Compare that task with their usual folder, calculator and messages. [RefundThread](../docs/research/naming-research.md) is the chosen name.

The [14-product review](../docs/research/competitor-analysis.md) overlaps the [earlier comparison](../docs/competitor-analysis.md). Returnest advertises partial-refund tracking and PDF evidence, Agensi advertises matching and drafting, and TraceFolio illustrates cited conflicts. These are published descriptions. We have no comparative product trials. The [proposed advantage](../docs/research/signature-features.md) is a correction the buyer can trace from the source to the revised request.

| Case | Evidence and expected decision |
| --- | --- |
| [Main walkthrough](../docs/problem-statement.md) | E05 promises ₹4,999. E06 shows ₹3,999 posted. The ₹1,000 difference becomes ₹400 when a distinct ₹600 credit from E07 is confirmed. The two credits total ₹4,599. Removing E07 restores ₹1,000. |
| [Full settlement](../docs/user-flows.md) | Start separately with A. Count A1 and A4 once. A further confirmed ₹1,000 clears the entire difference. Retire the old request. E07 plays no part in this case. |
| [Keyboard and lamp](../examples/buyer-cases.js) | B5 promises ₹3,200. The ₹3,500 invoice is purchase context. B2 and B4 show a single ₹2,600 posting. A ₹600 initiation leaves ₹600 to clarify. C has no posting evidence. Ask for payment confirmation and keep the difference unknown. |
| Competing promise or duplicate | With E06 alone, E05 and E08 require an explicit choice. Keep both records. If E09 also shows POST-1, resolve the possible duplicate and retain E06 and E09 as sources for one posting. |

The [four scenario tests](../tests/investigation-feasibility.test.js) exercise a copied case, correction and removal, conflicting promises and duplicate evidence. They demonstrate the arithmetic and source relationships in memory. Isolation from saved cases, drafts and exports remains untested. The [case adapter](../src/domain/review-case.js) assumes one order and ignores extra order and destination fields. A15 and A-15 can evade matching. Require review and regression tests before admitting imported credits.

The [extraction probe](../experiments/read-handout.cjs) ran after a Windows font path correction. Selectable PDF text preserved 8/8 exact amounts. English OCR found the numeric token in 5/8 large and 4/8 small crops. It preserved the rupee-prefixed amount in 0/8 at either size. [One handout with known row positions](../docs/research/technical-feasibility.md) cannot establish general accuracy. Start with manual confirmation, then measure reviewed text suggestions. Defer OCR.

## Day 5 decision brief

**29 December 2026 · 22 calendar days to the 20 January 2027 internal target.** The exact competition cutoff remains unconfirmed. See the [delivery plan](../docs/roadmap.md).

**Buyer evidence.** Zero independent sessions are recorded. The owner's B and C examples were guided. The owner can run the [unbranded exercise](../docs/research/validation-plan.md) with a willing buyer, A then C, before introducing the product. Record anonymous outcomes, timeouts and help separately. The [five-person criteria](../docs/success-criteria.md) include 3/5 independently identifying the problem, 4/5 completing a cited tool case unaided within 120 seconds and 5/5 keeping C unknown. The paired comparison still needs a working prototype.

**Scope for review.** One order, one applicable INR promise and buyer-confirmed postings. Resolve conflicts, follow each amount to its source, preview one temporary change and generate neutral wording from the confirmed revision. The buyer decides what to save, copy or export. Leave accounts, paid AI and graph editing out of the trial.

**Recommended architecture.** Use React, TypeScript, Vite and plain CSS for a connected event list with an adjacent source panel that stacks on a phone. Share the existing integer-paise engine with the CLI. Check CommonJS compatibility in both builds before adding an adapter. Store the case, decisions and sources in one native IndexedDB transaction. Keep previews in memory and derive copy and export data only from the current confirmed revision. Verify dependencies before adoption.

### First browser trial after owner review

Use synthetic cases. Start with a repeatable browser check, preferably Playwright. Require all five checks before expanding the interface.

1. Run A, B, C and E05–E07 in development and production builds. Withhold ambiguous totals, resolve A to ₹1,000 and B to ₹600, and keep C unknown.
2. Reach every supporting record from its amount. Return focus to the same control. A correction blocks the total until reconfirmed. Removing the last credit yields unknown.
3. Save and reload one complete case. Simulate denied storage and quota failure. Recover without partial writes or loss of the previous revision. Delete all case records and sources, verify after reload, and reset the demo.
4. Preview ₹400 beside the confirmed ₹1,000. Discard and reload. Verify that the scenario never reached storage, copy or export data. Confirm the real E07 separately and verify ₹400 with all three citations.
5. Complete the flow by keyboard on desktop and at 360 px. Check outbound requests for a synthetic evidence marker. Record failures and retests. Report physical phone coverage separately.

The browser trial awaits owner review. No interface, durable storage or report generator was built in this handoff.
