# Day 7 · Manual case creation and management

**30 December 2026.** The owner requested a usable path from an empty case to a saved follow-up. The browser trial and research through [a482a17](https://github.com/YogeshvariS/RefundThread/commit/a482a17320fcbb8cfe421d8e4ceca573e008a552) were already on main. This milestone stays on a local branch. The [buyer study](../docs/research/problem-validation.md) remains separate.

## Inspect the result

[Case directory](screens/manual-dashboard.png) · [Single-order comparison](screens/manual-case.png) · [360 px directory](screens/manual-list-mobile.png)

The screenshots use a temporary Chrome profile with fictional orders. A fresh profile starts with an empty **My cases** page. Follow the [setup and walkthrough](../README.md#create-a-case) or choose **Demo cases** to open a bundled example.

| Decision | Behaviour |
| --- | --- |
| One order per case | Enter a product, seller, order ID, paid amount, purchase date and destination. The seller, order ID and destination lock while linked records exist. Other case details remain editable. |
| Evidence first | Add one written promise and individual posted credits. Each entry needs a date, amount, source label and location. The buyer checks a summary before the app saves it. Editing a source requires confirmation again. |
| Guard the amounts | Compare integer paise through the [existing engine](../src/domain/review-case.js). Unknown, exact settlement and excess remain distinct. Reject unsupported precision, earlier dates, order or destination mismatches and repeated transfer references within a case. Keep equal payments separate when references differ. |
| Find and manage | Search product, seller or order ID, filter by status, close, reopen and delete. A closed case can still have an unresolved difference. A matched case has a zero difference. |
| Local ownership | Confirmation saves the order and its records together. The separate [manual database](../web/case-store.ts) keeps demos outside the directory. A revision check protects writes and message actions from stale tabs. A failed write keeps the form available to retry. Downloads and clipboard copies survive local deletion. |

## Verification

The [manual Playwright suite](../e2e/manual.spec.ts) runs five scenarios against both local builds. The [earlier ten scenarios](../e2e/trial.spec.ts) run against both as well. Run `npm run check` with Chrome installed.

- Created a ₹3,500 purchase, a ₹3,200 promise and credits of ₹2,600 and ₹599.99. The difference was ₹0.01 after reload. Correcting the second credit to ₹600.01 produced ₹0.01 extra. Removing the first credit removed its citation from the text download. Removing the last credit restored the request for payment confirmation.
- Checked decimals, an order mismatch, wrong destination, chronology and punctuation variants of a transfer reference. Two different references for ₹1,500 each matched a ₹3,000 promise. The monitored manual flow found none of the selected synthetic markers in the inspected outgoing request fields or WebSocket messages.
- At 360 px, edited the product, closed the case, blocked duplicate seller and order creation, searched, filtered, reopened and deleted. The second order and the separately saved demo remained accessible.
- A second tab with an older revision could not close, export or delete a newer case. A simulated quota failure left the review visible. Retrying after restoring storage succeeded and the updated amount survived reload.

## Limits

The source label, location and note are entered by the buyer. The app cannot authenticate a posting or distinguish two individual bank accounts by destination category. References are checked within the current case. Only one applicable promise is supported. The What-If example is still specific to the bundled earbuds case. No document uploads, PDF reports, hosted deployment, physical phone test or independent buyer result are included.

Find this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/03-manual-cases.md`.
