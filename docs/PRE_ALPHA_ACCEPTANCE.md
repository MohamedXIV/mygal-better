# MYGAL pre-alpha acceptance

The standalone build uses runtime and tests from `47a4689641e72ac6459082924b52b4acb288c3ab`. This record is a documentation-only follow-up on the same branch. The base was `feat/n2-ordinary-day` at `4fe06f84eef8f1ed7e4397e3fe381f6d61a18524`.

## Integration and ownership

GitHub reported every row open. Each base SHA was verified as an ancestor of its PR head and each PR head as an ancestor of the candidate. The following is the dependency order.

| PR | Base branch | Head | Integrated work |
| --- | --- | --- | --- |
| [#76](https://github.com/MohamedXIV/mygal-better/pull/76) | `main` (`a501607`) | `ec85813` | N2 integration |
| [#79](https://github.com/MohamedXIV/mygal-better/pull/79) | `feat/n2-integration-acceptance` | `2522deb` | N3 relationship pilot, reciprocal boundaries, inspector and recall |
| [#80](https://github.com/MohamedXIV/mygal-better/pull/80) | `feat/n3-runtime-pilot` | `3274a43` | Two-floor home topology |
| [#81](https://github.com/MohamedXIV/mygal-better/pull/81) | `feat/r1-home-reset` | `2e3534b` | Rainy opening, delayed revelation and pacing |
| [#82](https://github.com/MohamedXIV/mygal-better/pull/82) | `feat/r1-b-narrative-reset` | `0e7aa45` | Illustration presentation and checkpoints |
| [#83](https://github.com/MohamedXIV/mygal-better/pull/83) | `feat/r2-story-illustrations` | `9ebdd02` | Repeatable communication and world-time replies |
| [#84](https://github.com/MohamedXIV/mygal-better/pull/84) | `feat/n2-digital-life` | `4fe06f8` | Playable Act II ordinary-day slice |

| System | Authority and integration boundary |
| --- | --- |
| Story and saving | Ink owns authored order, choices and cursor. Engine-validated tags commit effects to canonical world state. Saves atomically pair the cursor and presentation with world state. |
| Activities and character minds | World time advances needs and schedules. Mandatory appointments reserve presence and reachability. The character mind reads needs, facet, outgoing relations and observer-scoped memory. |
| Dialogue and communications | Sessions own participants, turns, replies and stable IDs. Phone and Knock project committed turns to their channel inboxes. Authored notifications keep their existing IDs. |
| Relationships | Legacy stats remain Ink's existing inputs. N3 directional comfort derives from the precise committed session and matching witness record. The pilot never writes a second copy or changes the ending stats. |
| Presentation | The VN coordinates input ownership. The illustration player owns image timing and fallback. MaxOS owns its surface until exit. No presentation timer advances story time or delivers messages. |

The audit kept legacy authored messages, stat effects and passive app projections where they still have callers. It did not identify a duplicate canonical owner that warranted consolidation.

## Stabilization findings

- **Act III N3 request was unreachable on the tested ordinary schedule.** At 19:44 Roxy had about 68 energy, so the old 40 threshold kept rotating ordinary topics. The shared prior conversation can now motivate quiet during an evening visit at normal end-of-day fatigue. Unavailability, silence, missing evidence, exact witnesses and requester recovery still govern the pilot. An open request still suppresses optional pair contact.
- **Staged actors exhausted themselves waiting for the player.** The park appointment kept Luca staged even overnight, with no sleep recovery. Need integration now gives staged actors scheduled sleep or rest while retaining mandatory location and device restrictions.
- **Roxy's café meeting always credited a kept date.** The bilingual scene now distinguishes a kept commitment, a missed commitment and a conversation with no promise. It awards the date benefits only for the kept commitment. A formerly inconsistent time-of-day line no longer promises a later mandatory transition than the story scheduler enforces.
- **Zero stability recovered as though it were 70.** Authored effects now apply their delta to the actual current value, including zero.
- **Mira's HUD used Milo's private context.** The facet badge follows the active viewpoint's knowledge. Milo's unread count and Phone control stay private during Mira's interludes.
- **Escape could stack settings under MaxOS.** Desktop exit now returns to the world and cancels stale boot work. Touch can leave MaxOS using the existing Start menu.

## Acceptance and remaining gates

| Tracking | Evidence for this candidate | Remaining |
| --- | --- | --- |
| #43, #45–#47 | Current-schema and browser coverage for sleep, independent schedules, mandatory staging, pending SMS and Knock, durable inboxes, cross-channel recall and deduplication. | Owner review of timing and availability during play. City-wide breadth remains bounded. |
| #48–#50 | Fresh English and Arabic Act II day, witnessed kitchen conversation, scoped shared memory, paused turn reload, and both ordinary storylet checkpoints. | #50 requires an owner playthrough. Tone, repetition and pacing need review. |
| #77 | An English fresh-game route reaches the private Act III quiet request, reloads in Mira's viewpoint, and observes source receipts for recovery, accepted check-in and recall. Domain tests also cover decline, cancellation, silence, incorrect audience, unavailable participants, and missing or invalid evidence. | The automated schedule spans several in-game days with deliberate waiting. This demonstrates reachability and privacy. Natural-feeling pacing, more relationship situations and an owner playtest are still open. |
| #78 | Rainy opening, deferred private revelation, both POV handoffs, illustration fixture Continue/Skip and failure recovery, current-save VN reload, and mobile touch flows. Chosen Family was exercised in the actual game. Authored domain progression still reaches all eight endings in English and Arabic. | Real-device performance and usability, production illustration art, R3 UI redesign, and R4 integrated review. Seven other endings have authored domain coverage and still need full gameplay runs. |

## Local run

| Check | Observed result on Cloud |
| --- | --- |
| `npm ci` with Node 22 | Passed with the existing lockfile. |
| `npm run check:syntax` | Passed. |
| `npm run test:unit` | 248 passed, zero failed or skipped. Includes 244 existing tests, four added regressions, and the eight bilingual authored ending paths. |
| `npm run build` | Passed. Validated 48 EN/AR knots and eight ending tags. Produced the production HTML at 3,810,061 bytes. |
| `npm audit --audit-level=moderate` | Passed. Zero vulnerabilities reported. |
| `npm run test:smoke` with pinned Playwright 1.51 / Chromium 134 | Failed at the first navigation with `Page.goto: Page crashed`. |
| Complete smoke suite with isolated Playwright 1.58 / Chromium 145 | Passed. Includes the new fresh-game ending and Act III cases, Phone, Knock, MaxOS, manual saves and touch at 360×740 and 740×360. Arabic illustration Continue/Skip, reload and fallback passed at 430×860 and 740×360. The lockfile and CI configuration stayed fixed. |
| Standalone file with networking disabled | Opened directly via `file://`. Verified production fixtures off, first Ink choice and reload. File `MYGAL-pre-alpha-47a4689.html`, SHA-256 `5e7c2f2c0c3b4c3a0c042fe67e2bc2307a25e92d93439d6f077b996aae069172`. |

The [baseline Actions job](https://github.com/MohamedXIV/mygal-better/actions/runs/47499608786/job/145610424109) did not start because of a payment or spending-limit restriction. No official CI pass is recorded here.

The new browser scenarios use the production game, real travel/wait/sleep controls, and ordinary Ink choices. The existing automation seam activates available room interactions and advances dialogue text. The tests inspect runtime state and use normal save/load without creating events or injecting a stage for the fresh-game runs. Separate fixture and Dialogue Lab pages cover focused regressions. Viewport emulation does not measure mobile hardware performance. Since the bilingual Ink content revision changed, a save taken mid-scene on #84 can be rejected by the cursor compatibility guard. Start a fresh slot for this playtest or use a save made between scenes. Current-build checkpoints were exercised.

## Priorities and owner playtest

1. **Before merging:** restore GitHub Actions and run the required checks at the PR heads and final integration. Preserve the billing restriction. Owner acceptance for #50 and #77 stays open.
2. **First playtest:** open the standalone HTML in a desktop browser. Start from a fresh slot. Meet Lumi at the garden, establish house rules, sleep, then continue to the private revelation. Avoid disclosing her identity to Mira or Luca when testing privacy. Try a busy-time Roxy message, make a manual save, reload, then check the delayed reply and café/park progression.
3. **Ordinary day:** use the [Act II checklist](verification/n2-ordinary-day.md#owner-playtest) for the kettle storylet. Repeat the Phone, save/load, VN and MaxOS exit checks in phone portrait and landscape. Log the first unexpected result with language, game day, room and save slot.
4. **Act III and final choice:** on Roxy's return, try both promising and declining the date across separate runs. Check which promises and rewards appear. In Mira's second interlude, leave the pair unwitnessed and let world time pass. Once an ordinary quiet exchange exists, sample an evening visit before finishing the interlude. Reload before the later check-in. The pilot is optional and may take several in-game days. Continue to the ending and record pacing and any missed prompts.
5. **After owner feedback:** prioritize navigation or recovery blockers, then privacy and pacing issues. Broader device coverage and exact full-game traversal of the remaining endings follow. Keep production art and comprehensive UI work in #78.

## Recommended merge sequence

Once required CI is available, review and land the existing stack oldest first, #76 → #79 → #80 → #81 → #82 → #83 → #84, then the stabilization PR. Preserve commit ancestry with merge commits so the remaining PRs can be retargeted and compared without silently dropping an earlier stage. After each merge, verify the dependent PR exposes only its own diff against the updated base and rerun required checks. Recheck the final integrated build and obtain the owner's acceptance before closing the playtest gates. This pass did not merge, force-push, close or rewrite the upstream stack.
