# Foundation audit — 2026-12-02

**Historical audit:** its compatibility recommendations reflect the original baseline. The [2026-12-03 save policy](SAVE_POLICY.md) supersedes historical save compatibility as an acceptance gate.

## Evidence and scope

Read-only inspection of GitHub main at `1b3b3be8e751b469a7ecb887426118af86557000`, plus the supplied `mygal_repo_sync_pack_v8.zip` (SHA-256 `0bb77efe08b5c92be408317481938808d309250269a2883fc8efc2a8e4c138b1`). No browser playtest was performed.

| File | main bytes | v8 archive bytes |
|---|---:|---:|
| src/engine_bundle.js | 88670 | 312335 |
| story/en/mygal.ink | 36936 | 48212 |
| story/ar/mygal.ink | 47117 | 58509 |
| tools/build_canvas_html.py | 24098 | 46400 |

Archive contains 253 entries: 241 assets, 7 tools, 2 story files, 1 doc, 1 engine, 1 generated HTML. It is a delta, not a standalone repository: generated asset manifest and base generator are absent. `node --check src/engine_bundle.js` passed on archive; content validator stopped at missing manifest. Do not equate syntax validity with gameplay validation.

## Findings

| Priority | Evidence | Action |
|---|---|---|
| P0 | main v8 commit message but older engine/story/builder | #3 reconcile exact delta, including binary assets; preserve tracked source and review differences |
| P0 | No root index.html or lockfile in main tree; Vite scripts declared | #4 establish one reproducible workflow, lock dependencies, CI and browser smoke |
| P0 | Archive builder line 13 writes to ROOT.parent.parent/output/mygal.html | #4 use repository-local output and document entry |
| P0 | v8 CharacterSystem line 997 and DialogueAI.composeMain line 1338 read state.lumi.form; initial state line 540 uses state | #6 verify canonical field and regressions for Light/Fire |
| P0 | v8 dialogue lines 1476/1481 read bel.knows_lumi; state defines knows_alien | #6 fix after characterization; assert no unauthorized knowledge |
| P0 | v8 migrateState shallow-merges several nested sections and leaves other sections unmerged | #5 test legacy partial saves before changing schema |
| P1 | v8 StoryDirector line 1567 exposes summary; getNextStoryBeat line 2278 selects first incomplete sequence entry | preserve existing behavior in F0; N1 implements real scheduler |
| P1 | v8 addMemory line 572 deduplicates tags, no event timing/provenance | preserve old tags through migration; N1 event ledger |
| P1 | v8 HTML references CDN Phaser/inkjs/fonts; fallback parser exists | #8 validate real Ink and offline behavior before retiring fallback |
| P1 | Validator uses regex for knot/ending tags; counts are hard-coded | #4/#5 distinguish static presence from execution/reachability |
| P1 | v8 engine combines state, clock, rendering, dialogue, OrionOS, UI and save logic in one browser closure | #7 extract seams in small PRs |

Line numbers refer to the archive, not main. Findings about runtime consequences remain untested.

## Extraction plan (no behavior additions)

1. Reconcile source. Compare tracked files, inventory new binary inputs, exclude generated dist, record archive SHA and review before merge. Do not blindly run the historical unzip-and-push command.
2. Establish reproducible build and characterization fixtures. Use real compiled Ink, browser smoke, legacy saves, EN/AR data and canonical fact tests. Keep current rendering/fallback until verified.
3. Extract configuration/data and pure state/effects; introduce a single state owner. Separate migration and persistence with compatibility fixtures. Keep I/O outside pure domain functions.
4. Extract clock/economy/world rules, then Ink bridge and dialogue selection. Split communication delivery from conversation decisions.
5. Extract NPC navigation/behavior, Phaser/Canvas presentation, UI and OrionOS using adapters. Keep entry point thin; move JS to TS incrementally rather than rewriting every file.
6. Re-run baseline tests and record accepted differences. Any intentional bugfix is separate from mechanical moves.

Proposed boundaries (not existing paths): simulation/{state,world,characters,relationships,beliefs}; narrative/{memory,intentions,dialogue,conversations,director,ink-adapter}; communication/{phone,pulse}; presentation; persistence. Use cohesive modules, not one file per trivial function. Domain code must not depend on Phaser, DOM or storage. Effects apply once through explicit commands/events.

## Reconciliation handoff

Archive is held separately and contains binary source inputs. Use a local authenticated checkout or development agent that can access both archive and Git. Compare each overlapping source before copying; verify zip paths, keep unmodified tracked files, avoid committing generated dist, inspect git diff and asset inventory, then build/test in a dedicated branch. Do not overwrite main directly. #3 remains open until this is done.

## Follow-up evidence (2026-12-02)

- PR #15 source import at 12dc6d9: 252/252 non-generated archive files, including binary assets; 241 additions, 10 modified, 1 unchanged, no removals. The original findings above describe the old main, not the integrated source.
- PR #16 CI run [46862898451](https://github.com/MohamedXIV/mygal-better/actions/runs/46862898451) passed on f41c4f3: 42 EN/AR knots, 47 generated portraits, 5 modular rooms, standalone HTML, real Ink compilation, RTL, new game, canvas, autosave, external HTTPS blocked. Missing Luca portrait, Ink gathers and environment-specific builder paths were fixed.
- npm audit subsequently reported Vite/esbuild dev dependency advisories; Vite 6.4.6 and esbuild 0.25.12 resolved the reported advisories (CI run 46864272240: zero npm vulnerabilities; browser smoke passed). The genuine generated lockfile was committed to integration/v8-foundation.
- Initial characterization harness in tests/legacy-state.test.mjs: 7 local passes, 3 TODOs for known schema/knowledge issues. No production test hooks or new gameplay added. #5–#8 remain open.
