# RefundThread · ProofBox repository

**26 December 2026 · Day 3 work started early · Plan and early domain tests.** Independent solo entry for the GeeksforGeeks × OpenAI Build with Codex challenge. Project began 25 December 2026. Keep ShopLedger, its code and evidence separate. [Session rules](AGENTS.md) apply.

## Scope agreed, validation in progress

The owner approved the [focused MVP](docs/problem-statement.md) after the [13-product comparison](docs/competitor-analysis.md). Start with one Indian online purchase, one written refund promise and user-confirmed INR credits. The proposed experience lets them check the source of each term, correct an entry and prepare a neutral message. Existing tools already track partial refunds or generate evidence packs. The value of combining these steps locally is **untested**.

Use **RefundThread** as the working product name. The owner is open to renaming and invited a professional selection. [Naming rationale and test](docs/research/naming.md) explain the choice and fallback. Keep the repository named ProofBox. Public brand clearance is outstanding. Review the [journey and sketches](docs/user-flows.md) alongside buyer observations before full interface work.

## What runs today

- From the repository root use `node demo.js`, `node review.js` and `node --test`. No installation, credentials or network needed. [Case review](src/domain/review-case.js) holds possible duplicates for a human decision. The [new demo](demo.js) simulates those decisions for A and B and shows missing proof for C. The older CLI still assumes distinct inputs. The [fixture](example.json) contains only the seller message and one posted credit. Expect 499900 − 399900 = 100000 paise for review.
- [Comparison](review.js) sorts dates, checks safe positive integer amounts, accepts one promise and multiple credits, and suppresses differences on missing proof. [Formatting](format-inr.js) displays exact signed paise. [Tests](review.test.js) cover the CLI's underlying logic. Source labels do not establish transaction identity.
- [Case tests](tests/review-case.test.js) cover correction, removal and replay in every input order. See the [requirements](docs/PRD.md), [data model](docs/data-model.md) and [architecture](docs/architecture.md).
- CLI only. No user research sessions, document ingestion, browser storage, OCR, PDF export, deployed service, runnable release package or demonstrated CI. [Feasibility and experiments](docs/research/technical-feasibility.md) are proposals. Use synthetic records only.
- The [GitHub repository](https://github.com/YogeshvariS/ProofBox) was already public at the Day 2 audit. New local commits require explicit authorization to push. Never publish private evidence or account details.

## Resume checklist

1. Run `git status -sb` and `git log -5 --oneline`. Read [EVIDENCE.md](EVIDENCE.md), the [daily log](codex-evidence/daily-log.md) and [roadmap](docs/roadmap.md). Check progress against the [scorecard](codex-evidence/scorecard.md).
2. The owner confirmed workshop attendance on 24 December 2026. One calendar month points to 24 January 2027. The exact cutoff remains unverified. Aim for 20 January internally. See [submission fields and evidence file limit](docs/competition-checklist.md).
3. Codex walked the owner through [Cards B and C](docs/research/buyer-cards.md) using worked examples. The owner plans to share exercise findings on 27 December. Continue [buyer discovery](docs/research/validation-plan.md) with one consenting volunteer. Use Card A, then C. Test names only after the tasks. Revisit [success criteria](docs/success-criteria.md) before finalizing a stack.
4. Log the [model and effort](codex-evidence/model-usage.md) actually observable, [useful capabilities](codex-evidence/capability-matrix.md), decisions, checks and outcomes. Recommendations are separate from actuals. Close each session with current limitations and owner decisions.
