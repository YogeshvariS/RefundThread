# RefundThread

**Every refund has a story. Trace yours.**

Compare a seller’s refund promise with the credits you can confirm. See which records support each amount and what still needs review.

## Run the local examples

Use Node.js 22 or later from this folder. No packages, account or network required. All records are fictional.

```sh
node demo.js
node review.js
node --test
```

[The case demo](demo.js) replays three [synthetic exercises](docs/research/buyer-cards.md). It pauses the comparison when a bank alert and statement might describe the same transfer. It then **simulates** an explicit buyer decision to link the two records. It never contacts a bank or merchant.

| Example | Expected result |
| --- | --- |
| A · Earbuds | A1 and A4 support one ₹3,999 posting. A3 promises ₹4,999. Difference ₹1,000 for review. |
| B · Keyboard | B5 promises ₹3,200. The ₹3,500 invoice is context. B2 and B4 support one ₹2,600 posting. Difference ₹600 for review. |
| C · Lamp | The seller initiated the refund. Without a posted credit the difference is unknown. |

[The original CLI](review.js) still prints INR 1000.00 for the [two-entry fixture](example.json). It assumes pre-confirmed, distinct events and cannot check payment identity. Use [case review](src/domain/review-case.js) for decisions, citations and potential repeats. Both paths use [one calculator](src/domain/reconcile.js) with integer paise and validated dates. A negative difference means confirmed credits exceed the promise. No result establishes liability.

## What is ready

The working prototype is command-line only. [Tests](tests/review-case.test.js) cover duplicate review, confirmation, correction, missing proof, removal and the three cases in every input order. Reference matching is a warning heuristic. Different dates, amounts or inconsistent labels can still obscure a duplicate.

The [scenario tests](tests/investigation-feasibility.test.js) also demonstrate how a separate ₹600 posting changes a ₹1,000 difference to ₹400 in a copied case. The [optional PDF experiment](docs/research/technical-feasibility.md) uses separate research tools. Neither a browser nor an OCR package is needed to run the commands above.

The [requirements](docs/PRD.md), [buyer journey and sketches](docs/user-flows.md), [case model](docs/data-model.md) and [architecture](docs/architecture.md) describe the browser plan. Storage, file imports, in-app OCR, report export and user validation are pending. Keep real documents out of this project.

[Project context](PROJECT_CONTEXT.md) · [Research and experiments](codex-evidence/01-understand.md) · [Evidence log](EVIDENCE.md) · [Roadmap](docs/roadmap.md)

[Why we chose RefundThread](docs/research/naming-research.md) · [GitHub repository](https://github.com/YogeshvariS/RefundThread)
