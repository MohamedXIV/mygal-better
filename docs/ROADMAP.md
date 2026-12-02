# Active engineering roadmap

Status as of 2026-12-02: v8 source import and build integration; F0 remains in progress. This document supersedes the v2 roadmap as the active engineering plan; historical gameplay decisions are preserved.

## F0 — Solid engineering foundation ([#1](https://github.com/MohamedXIV/mygal-better/issues/1))

| Order | Issue | Gate |
|---|---|---|
| 1 | #3 Reconcile source pack with main | 252/252 v8 source files imported in #15; acceptance pending integration |
| 2 | #4 Reproducible build and CI | Clean checkout and browser smoke passed in #16; audited lockfile committed; integration checks pending |
| 3 | #5 Characterization tests and migration | Initial 7 state tests pass locally; 3 known bug TODOs; broader tests pending |
| 4 | #6 State/knowledge schema fixes | Regression tests prove fixes |
| 5 | #7 Incremental modular extraction | Small reviewable PRs; no behavior drift |
| 6 | #8 Harden Ink adapter | Offline and authored scene parity |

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
