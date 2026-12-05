# Active engineering roadmap

Status as of 2026-12-04: pre-alpha. [F0 is accepted](https://github.com/MohamedXIV/mygal-better/issues/1); [N1 is accepted](https://github.com/MohamedXIV/mygal-better/issues/2) after PR #42 (111 tests and owner Dialogue Lab acceptance); N2 foundation accepted by owner; integration and technical/playtest verification remain open. N3 runtime work is approved on the N2 candidate; the pre-alpha reset is tracked separately. [Save policy](SAVE_POLICY.md) supersedes historical compatibility requirements. This document supersedes the v2 roadmap as the active engineering plan; historical gameplay decisions are preserved.

## F0 — Solid engineering foundation ([#1](https://github.com/MohamedXIV/mygal-better/issues/1))

| Order | Issue | Gate |
|---|---|---|
| 1 | #3 Reconcile source pack with main | Completed: #17 merged; 252/252 v8 source files imported |
| 2 | #4 Reproducible build and CI | Completed: #17 merged with green locked build, audit and browser smoke |
| 3 | #5 Characterization tests and current-schema persistence | Characterization covers current saves, core state/effects, EN/AR Ink and communication; new browser regression covers desktop lifecycle and Notepad reload |
| 4 | #6 State/knowledge schema fixes | Completed: #18 merged with canonical state/migration regression tests |
| 5 | #7 Incremental modular extraction | State, persistence, effects, clock, needs, economy, narrative, NPC policy, navigation, dialogue, phone, computer and legacy messenger extracted through #31; #34 extracted desktop shell and window manager; app presentation extracted in #35 |
| 6 | #8 Harden Ink adapter | Completed: #23/#24 compiled Ink, tag contract and stable-boundary save/resume |
| 7 | #30 Branding and Lumi canon | Completed: #33 merged canonical MaxOS IDs, physical Lumi arrival and v3 saves |

F0 acceptance: #35 merged after 81 unit tests, the standalone build and Chromium smoke passed. Current-schema persistence, saved Ink continuation and MaxOS save/Continue are verified. Historical development saves remain optional.

## N1 — Contextual Narrative Engine ([#2](https://github.com/MohamedXIV/mygal-better/issues/2))

| Order | Issue | Deliverable |
|---|---|---|
| 1 | #9 | Character mind, directional relationships, scoped event memory |
| 2 | #10 | Intent resolver, context ranking, constraints and bilingual selection |
| 3 | #11 | Multi-turn/group sessions; Phone/Knock/world integration and persistent availability/delivery |
| 4 | #12 | Storylet scheduler and authored Ink adapter |
| 5 | #13 | Dialogue Lab, validated content pipeline and vertical slice |

Acceptance: Milo/Roxy/Lumi can sustain a coherent group conversation, remember witnessed events, preserve incompatible cover stories, continue across channels, and trigger an eligible authored scene. Explain decisions and repeat the session using a seed. Test both languages and playtest before widening scope.

## N2 — Living Characters ([#43](https://github.com/MohamedXIV/mygal-better/issues/43))

See [active N2 design](N2_LIVING_CHARACTERS.md) and [Character Voice Bible](CHARACTER_VOICE_BIBLE.md). #44 voice/facets merged in #51 (115 tests); #45 activity in progress; #46 reusable sessions; #47 timing/typing/outreach; #48 physical/group dialogue; #49 ambient storylets; #50 playable-day acceptance. English natural writing first, Arabic semantic parity and progressive polish. N1 is a completed slice, not complete game-wide coverage.

Repeatable Phone and Knock sessions now cover Roxy, Mira and Luca. The shared world-time lifecycle includes scoped recall, persistent replies and contextual outreach. See [digital communication lifecycle](DIGITAL_COMMUNICATION_RUNTIME.md) and [#46/#47 verification and remaining acceptance](verification/n2-digital-life.md).

An Act II ordinary-day candidate connects canonical NPC routines, persistent digital replies, a witnessed group conversation and the optional Shared Kettle Ink scene. The [ordinary-day verification record](verification/n2-ordinary-day.md) tracks #45, #48, #49 and #50 and includes the owner playtest.

## N2 continuation / N3 and reset (2026-12-04)

- N2 #43/#45–#50: integration PR [#76](https://github.com/MohamedXIV/mygal-better/pull/76) consolidates #72–#75; local 204/204 and source audit. The owner approved the foundation, not a fabricated browser result. Exact-head CI fails after exhausted quota; full browser and human playtest remain unverified. Preserve #76, do not close its source PRs prematurely.
- [#77 — N3 Emergent Relationships](https://github.com/MohamedXIV/mygal-better/issues/77): owner approved actual runtime integration. Standalone 57-test prototype is a reference, not a shipped feature. First runtime pilot is tracked on a branch based on #76, with bounded Roxy/Lumi dialogue, a directional comfort edge, boundaries and explicit check-ins. Broader interpretation, reciprocal relationships, Lab traces and browser/owner verification remain.
- [#78 — Pre-alpha Reset](https://github.com/MohamedXIV/mygal-better/issues/78): new owner decisions on the home, rainy opening, delayed disclosure, slow burn, illustrations and HUD/phone/MaxOS UX. See [PRE_ALPHA_RESET.md](PRE_ALPHA_RESET.md) and [HOME_RESET_SPEC.md](HOME_RESET_SPEC.md). Do not replace or lose the original engineering backlog; carry open gates into the revised canon.

- R1-B implements the rainy front-garden meeting, first-night boundaries, and Lumi's later voluntary disclosure on top of #80. [R1-B verification](verification/r1-b-narrative-reset.md) records the scene gates, current save contract, and remaining N2/N3, CI and playtest acceptance.

- R2 adds the renderer-independent [story illustration runtime](STORY_ILLUSTRATION_SYSTEM.md) on top of R1-B. The initial hooks cover the garden, private revelation, interludes, Act IV and the eight existing endings. Production artwork and human acceptance remain open. See the [R2 verification record](verification/r2-story-illustrations.md).

## Pre-alpha stabilization (2026-12-05)

The integrated candidate now has a standalone local build, a fresh-game browser path to Chosen Family in EN/AR, and a playable Act III schedule that exercises the existing N3 boundary and check-in. The [pre-alpha acceptance record](PRE_ALPHA_ACCEPTANCE.md) covers the exact runtime, local verification, owner runbook and safe merge sequence. Human #50/#77 acceptance, real-device checks, official CI and remaining ending playthroughs are open. Keep R3 UI/UX and R4 final integration on their existing tracks.

## Approved digital-life design (2026-12-02)

Read [DIGITAL_LIFE_DESIGN.md](DIGITAL_LIFE_DESIGN.md) before the next OS/communication work. MaxOS, Knock, PostDesk and Horizon are approved player-facing names; rename obsolete IDs where useful; historical save compatibility is optional. Lumi has no initial phone/account or remote-communication literacy. Study OrionOS and Away Message without wholesale reuse. F0 completed desktop and branding/canon work; N1 demonstrated multi-turn sessions and persistent replies in a targeted slice. N2 expands that behavior into ordinary gameplay.

## Renderer experiment (owner approved, 2026-12-05)

The [Babylon B0/B1 trial](BABYLON_MIGRATION.md) verified the compatibility game and a Gemini room in WebGL2. The [first playable B2/B3 home slice](BABYLON_HOME_FLOOR.md) connects the living room and kitchenette to the actual game with physical navigation, canonical time-of-day lighting, and current-build saves. Real Android timing and owner review of the first floor are required before expanding the rebuild. Full two-floor geometry, the modular town pipeline and wider live-world adoption remain open. Keep the Phaser reference and the N2/N3, R3 and R4 acceptance gates.

## Deferred

New rooms, additional jobs, character creator, new endings and more assets are not original N2 requirements. Home topology and story illustrations are now separately approved in #78; other scope remains deferred. Preserve existing features and prioritize the playable-day slice. Do not migrate Phaser, adopt a runtime LLM, or rewrite the game wholesale without a separate decision.

## Tracking

The issue numbers above refer to the real GitHub issues created on 2026-12-02. Old v2 numbers are historical planning IDs. Parent/child dependencies are documented in issue bodies and epic checklists; do not assume native GitHub dependency links or milestones exist.
