# N2 digital life verification

Base is R2 [#82](https://github.com/MohamedXIV/mygal-better/pull/82), `0e7aa45c582ac3115d23ba9f9079a94cdddbd379`. See the [runtime contract](../DIGITAL_COMMUNICATION_RUNTIME.md).

| Acceptance | Evidence and remaining scope |
| --- | --- |
| #46 repeatable SMS and Knock | All three human contacts share the same repeatable lifecycle. Existing Knock behavior and one-shot authored SMS remain covered. SMS adds topic follow-up, redirection, choosing to leave, pause/resume, expiry and a new session with fresh IDs. Larger topic libraries and owner review of repetition remain open. |
| #46 scoped continuity | Roxy can recall a rent claim, Mira a meal claim, and Luca a quiet café preference from SMS in Knock. Delivery selects a neutral fallback when the corresponding knowledge is no longer authorized. Original transcripts, private claims and unread counters stay in their channels. Wider reciprocal callbacks and authored promise coverage remain open. |
| #47 timing and willingness | Phone and Knock share world-time composing holds, channel reachability, per-actor arbitration and delivery-time willingness. Available, away, busy and offline are supported. Long waits integrate composing opportunities and publish due replies at the next synchronization boundary. Playback inside each skipped interval, finer presence states and inter-bubble timing remain open. |
| #47 outreach | Roxy, Mira and Luca have schedule-gated motives and cooldowns for repeatable SMS. Existing Knock outreach is preserved. Domain checks cover all three. The browser follows a fresh game's day-one Roxy SMS deferral, reload and background reply, Luca café outreach, and Roxy's scoped Knock recall. The browser uses the existing MaxOS launch seam to enter the real Knock UI. |
| #48/#49/#50/#77 carry-forward | Existing physical, ambient, illustration, relationship and ending regressions remain in the suite. A marked illustration fixture checks that one pending SMS survives presentation and reload. Full-day human playtest, broader scene and relationship coverage, and owner acceptance remain open. |

Run locked setup, syntax, unit tests, build, npm audit and browser smoke using the standard repository commands. The PR records the exact tested commit and results. The cloud may require the isolated Playwright 1.58 / Chromium 145 browser used in [R2 verification](r2-story-illustrations.md).

The [ordinary-day follow-up](n2-ordinary-day.md) adds delivery at reachable deadlines crossed during long waits and sleep, with a fresh-game browser sequence. Its results and owner acceptance are tracked separately.
