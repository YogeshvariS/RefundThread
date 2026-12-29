# RefundThread

**Every refund has a story. Trace yours.**

Compare a seller’s refund promise with the credits you can confirm. See which records support each amount and what still needs review.

## Try the browser prototype

Use fictional data only. This local trial uses Node.js 22.13+ on the 22.x line or 24+, npm and a current desktop browser. The first install requires registry access. The CLI examples below still run without an install.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the loopback address printed by Vite, normally [the local workspace](http://127.0.0.1:5173/). Stop the server with Ctrl+C. For the production bundle run `npm run build` followed by `npm run preview`. Browser storage is specific to the profile, hostname and port.

1. Open **Wireless earbuds**. Select ₹1,000 to inspect E05 and E06. Press Escape to return.
2. Choose **What if?** to see ₹400 as a possible outcome. **Discard** leaves ₹1,000 confirmed. Use **Review credit** and confirm E07 separately. The received total becomes ₹4,599 and the follow-up now cites all three sources.
3. Try **Save case**, reload, then use the bin to delete the saved copy. **Reset demo** restores the original working example. It leaves any saved version in place until you save or delete it.
4. Open **Demo cases** for A, B and C. Try **Count once** on the repeated credits. Open a record to correct an amount and confirm it again. A buyer adjustment that disagrees with its source blocks the cited message.

The text download and clipboard are user-controlled copies. They survive deleting a case. Other users of this browser profile can access saved examples. Clearing site data can erase them. No account, hosted AI, bank access or upload is involved.

### Verify locally

Run `npm run check` with Google Chrome installed. It runs Node tests, type-checks, builds, then runs [Playwright checks](e2e/trial.spec.ts) against development and production on loopback ports 5186 and 4186. The tests use new browser contexts. The [trial record](codex-evidence/02-browser-trial.md) describes coverage and open risks.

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

The [browser workspace](web/main.tsx) and CLI share the same [case review engine](src/domain/review-case.js). [Tests](tests/review-case.test.js) cover duplicate review, confirmation, correction, missing proof, removal and the three cases in every input order. Reference matching is a warning heuristic. Different dates, amounts or inconsistent labels can still obscure a duplicate.

The [scenario tests](tests/investigation-feasibility.test.js) also demonstrate how a separate ₹600 posting changes a ₹1,000 difference to ₹400 in a copied case. The [optional PDF experiment](docs/research/technical-feasibility.md) uses separate research tools. Neither a browser nor an OCR package is needed to run the commands above.

The [requirements](docs/PRD.md), [buyer journey and sketches](docs/user-flows.md), [case model](docs/data-model.md) and [architecture](docs/architecture.md) describe the browser plan. The current browser trial saves bundled cases and downloads a plain text message. General entry, file imports, in-app OCR, PDF reports and buyer validation remain open. Keep real documents out of this project.

[Project context](PROJECT_CONTEXT.md) · [Research and experiments](codex-evidence/01-understand.md) · [Evidence log](EVIDENCE.md) · [Roadmap](docs/roadmap.md)

[Why we chose RefundThread](docs/research/naming-research.md) · [GitHub repository](https://github.com/YogeshvariS/RefundThread)
