# Challenge checklist

Rechecked the challenge page and scoring on 28 December 2026. Sources are the [GeeksforGeeks overview](https://www.geeksforgeeks.org/build-with-codex), [challenge and judging rules](https://www.geeksforgeeks.org/build-with-codex-access-code#challenge) and [organizer's one-page submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform). The challenge link still targets the same form. The form fields and upload limit below come from the read-only inspection on 26 December. The web reader could not reopen the form on 28 December. Verify them again in the browser before filing. No information was entered or sent.

## Organizer requirements

| Requirement | Current evidence | Still to verify or do |
| --- | --- | --- |
| Individual, new build started within the workshop window | Participant identifies as solo. [First reachable commit](https://github.com/YogeshvariS/RefundThread/commit/63ca3dad1c7c176351ccd2c146e5e0356ee553dc) on 25 Dec, separate from ShopLedger | Owner confirmed attendance on 24 Dec 2026. Start falls the next day. Recheck any updated eligibility terms before submission. |
| Finish and submit within one month of attending | One-month rule rechecked. Participant confirmed 24 Dec 2026 | 24 Jan 2027 is a calendar estimate only. Exact time, time zone and inclusivity unresolved. Keep the 20 Jan target. |
| Public GitHub source, genuine history, AGENTS.md and tests | [Repository](https://github.com/YogeshvariS/RefundThread) checked on 2 Jan 2027 with 16 commits through [cb1f9ab](https://github.com/YogeshvariS/RefundThread/commit/cb1f9ab46b1391f5356699f41fefe272cbfd3a52). Day 10 changes are local. [AGENTS.md](../AGENTS.md) and [tests](../review.test.js) present locally. Unrelated local instruction edits remain separate. | Review before an authorized push. Verify public revision, full source and links in a signed-out session at release. |
| No confidential employer code, customer data or credentials | Synthetic [fixture](../example.json) and [scenario tests](../tests/investigation-feasibility.test.js). Review staged changes before each commit. | Check final history, commit metadata, assets, screenshots, exports, build and evidence file for private content. |
| Use Codex across all eight stages | [Daily log](../codex-evidence/daily-log.md) and [stage mapping](roadmap.md) | [Browser automation](../codex-evidence/02-browser-trial.md), [manual case checks](../codex-evidence/03-manual-cases.md), [evidence review](../codex-evidence/04-evidence-review.md) with [PDF suggestions](../codex-evidence/05-pdf-suggestions.md) and [mixed refunds](../codex-evidence/06-mixed-refunds.md) cover two local builds. Ship and verify a reproducible release. |
| One evidence file covering stages, capabilities and models | [Capabilities](../codex-evidence/capability-matrix.md), [model record](../codex-evidence/model-usage.md) and [scorecard](../codex-evidence/scorecard.md) in progress | Assemble and open one supported file up to 10 MB. Check format before export. No upload performed. |
| Public working URL **or** runnable release with setup directions | [Local browser and CLI setup](../README.md). No release published. | Package and reproduce a clean release or verify a public app. A repository link alone does not establish this. |

## Required form fields

- [ ] Consent to the form recording the submitting account email, enter name and the email used for Codex registration. Complete privately. The form warns about account identity on upload/submission.
- [ ] Enter workshop attendance date (24 December 2026) and final project title (**RefundThread**).
- [ ] Enter the [RefundThread repository URL](https://github.com/YogeshvariS/RefundThread).
- [ ] Codex evidence pack file, one file, maximum 10 MB. The visible prompt requests interaction details including times, responses, model, effort, tokens and capabilities. It does not specify an accepted extension on the main page.
- [ ] Live project URL or runnable release link.

The form's suggested prompt is more detailed than the challenge page. Keep a sanitized task and response chronology with actual available metadata and evidence links. Mark missing historical times, token counts and settings as unavailable. Do not publish private transcripts or hidden reasoning. Clarify the expected level of detail with the organizers before final assembly if needed. Nothing here authorizes uploading or submitting.

## Organizer context and internal decisions

The organizers welcome PR review with `@codex`, schedules, skills and GitHub Actions. No single one is prescribed. Automate is required. See [Understand evidence](../codex-evidence/01-understand.md) for the current stage. The [published rubric](https://www.geeksforgeeks.org/build-with-codex-access-code#challenge) gives 75 of 100 marks to lifecycle, capability fit and model discipline combined. It lists prizes of ₹3,00,000, ₹2,00,000 and ₹1,00,000, with a certificate and scorecard for valid entries.

Our internal target is **20 January 2027**. The two-minute demo, file layout, validation thresholds, feature choices, CI design and numeric [readiness estimate](../codex-evidence/scorecard.md) are team planning choices. This checklist does not establish eligibility or predict an award.
