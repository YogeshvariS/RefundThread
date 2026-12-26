# ProofBox · resume here

**26 December 2026 · Day 2 · Understand and early Plan.** Independent solo entry for the GeeksforGeeks × OpenAI Build with Codex challenge. Project began 25 December 2026. Keep ShopLedger, its code and evidence separate. [Session rules](AGENTS.md) apply.

## The next decision

Review the [proposed refund journey](docs/problem-statement.md) and [13-product comparison](docs/competitor-analysis.md) with the owner. Focus on an Indian online buyer with a written promise and posted INR credits. The proposed experience lets them check the source of each term, correct an entry and prepare a neutral message. Existing tools already track partial refunds or generate evidence packs. The value of combining these steps locally is **untested**.

ProofBox is a working name. Two receipt and warranty products already use it. Consider a new outward name such as PaiseTrace after checks. No renaming approved. Start with [synthetic buyer cards](docs/research/buyer-cards.md) and a [validation plan](docs/research/validation-plan.md). Confirm scope and review the main journey before full interface work.

## What runs today

- From the repository root use `node review.js` and `node --test`. No installation, credentials or network needed for either. The [fixture](example.json) contains only the seller message and one posted credit. Expect 499900 − 399900 = 100000 paise for review.
- [Comparison](review.js) sorts dates, checks safe positive integer amounts, accepts one promise and multiple credits, and suppresses differences on missing proof. [Formatting](format-inr.js) displays exact signed paise. [Tests](review.test.js) cover the CLI's underlying logic. Source labels do not establish transaction identity.
- CLI only. No user research sessions, document ingestion, browser storage, OCR, PDF export, deployed service, runnable release package or demonstrated CI. [Feasibility and experiments](docs/research/technical-feasibility.md) are proposals. Use synthetic records only.
- The [GitHub repository](https://github.com/YogeshvariS/ProofBox) was already public at the Day 2 audit. New local commits require explicit authorization to push. Never publish private evidence or account details.

## Resume checklist

1. Run `git status -sb` and `git log -5 --oneline`. Read [EVIDENCE.md](EVIDENCE.md), the [daily log](codex-evidence/daily-log.md) and [roadmap](docs/roadmap.md). Check progress against the [scorecard](codex-evidence/scorecard.md).
2. Confirm actual attendance date. The rule is one month from the workshop. 24 Dec is assumed, so 24 Jan 2027 is provisional. Aim for 20 Jan internally. See [submission fields and evidence file limit](docs/competition-checklist.md).
3. Next milestone is a reviewed scope and synthetic walkthrough. Test price vs promise, duplicated notifications, initiation vs posting and loss of proof. Revisit [success criteria](docs/success-criteria.md) before finalizing a stack.
4. Log the [model and effort](codex-evidence/model-usage.md) actually observable, [useful capabilities](codex-evidence/capability-matrix.md), decisions, checks and outcomes. Recommendations are separate from actuals. Close each session with current limitations and owner decisions.
