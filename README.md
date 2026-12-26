# RefundThread

Compare your refund promise with the credits you received.

A buyer was promised a full refund of ₹4,999 but received ₹3,999. Their receipt, support reply and bank confirmation are separate. Can they reconstruct what happened and trace the ₹1,000 discrepancy to its sources?

## Day 1 plan
Start with a single purchase and a confirmed full refund promise. Sort dated evidence, sum partial refunds in paise and flag discrepancies. Missing evidence must stay visible. A difference is for review and does not establish liability.

Next, validate the scenario with a potential user, prototype local receipt extraction and measure correction rates. Keep manual confirmation before including extracted values. Exclude automatic complaint submission and external document uploads.

## Run the synthetic demo
Use Node.js 22 or later. Run `node review.js` to see the chronological trace and INR 1000.00 difference. Run `node --test` for checks. No packages or network required.

Each example event has a unique source reference, ISO calendar date, type (promise or refund) and positive integer paise. Replace only with synthetic values. This prototype accepts one promise. A negative difference indicates receipts exceed the promise. Unique labels cannot detect the same payment recorded under different names.

## Current checkpoint

Day 2 verified the CLI and corrected large-amount display precision. The owner approved a focused one-order refund workflow. Browser implementation and user validation are pending. See [project context](PROJECT_CONTEXT.md), [research](docs/competitor-analysis.md), [synthetic exercise](docs/research/buyer-cards.md), [technical experiments](docs/research/technical-feasibility.md) and [evidence log](EVIDENCE.md). RefundThread is the [working product name](docs/research/naming.md). The repository retains its original name, ProofBox.
