# Active engineering roadmap

Status as of 2026-12-02: v8 source import and build integration; F0 remains in progress. This document supersedes the v2 roadmap as the active engineering plan; historical gameplay decisions are preserved.

## F0 — Solid engineering foundation ([#1](https://github.com/MohamedXIV/mygal-better/issues/1))

| Order | Issue | Gate |
|---|---|---|
| 1 | #3 Reconcile source pack with main | Completed: #17 merged; 252/252 v8 source files imported |
| 2 | #4 Reproducible build and CI | Completed: #17 merged with green locked build, audit and browser smoke |
| 3 | #5 Characterization tests and migration | 59 tests passed on merged #27; dialogue/phone characterization follow-up |
| 4 | #6 State/knowledge schema fixes | Completed: #18 merged with canonical state/migration regression tests |
| 5 | #7 Incremental modular extraction | State, persistence, effects, clock, needs, economy, narrative, NPC policy and navigation extracted through #27; dialogue/phone follow-up |
| 6 | #8 Harden Ink adapter | Compiled Ink, tag contract and stable-boundary save/resume merged in #23/#24 |

F0 exit: all above accepted, verified build/CI, save compatibility, EN/AR parity, explicit state ownership and no known blocking regressions. Do not start N1 implementation while F0 remains unaccepted.

## N1 — Contextual Narrative Engine ([#2](https://github.com/MohamedXIV/mygal-better/issues/2))

| Order | Issue | Deliverable |
|---|---|---|
| 1 | #9 | Character mind, directional relationships, scoped event memory |
| 2 | #10 | Intent resolver, context ranking, constraints and bilingual selection |
| 3 | #11 | Multi-turn/group sessions; Phone/Pulse/world integration |
| 4 | #12 | Storylet scheduler and authored Ink adapter |
| 5 | #13 | Dialogue Lab, validated content pipeline and vertical slice |

Acceptance: Milo/Roxy/Lumi can sustain a coherent group conversation, remember witnessed events, preserve incompatible cover stories, continue across channels, and trigger an eligible authored scene. Explain decisions and repeat the session using a seed. Test both languages and playtest before widening scope.

## Deferred

New rooms, additional jobs, character creator, new endings, more assets and broader autonomous-world features are not F0 requirements. Preserve existing features; revisit after the N1 slice. Do not migrate Phaser, adopt a runtime LLM, or rewrite the game wholesale without a separate decision.

## Tracking

The issue numbers above refer to the real GitHub issues created on 2026-12-02. Old v2 numbers are historical planning IDs. Parent/child dependencies are documented in issue bodies and epic checklists; do not assume native GitHub dependency links or milestones exist.
