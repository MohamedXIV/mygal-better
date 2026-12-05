# R1-B narrative reset and N2/N3 verification

R1-B is stacked on `feat/r1-home-reset` at `3274a43b3132f8ea7f9ecbcbed85b353f0d81e4e` (#80). #76 (N2) and #79 (N3) remain upstream candidates. [#78](https://github.com/MohamedXIV/mygal-better/issues/78)

## Opening and progression

| Beat | Eligibility and effect |
| --- | --- |
| Rainy garden | Completing the ordinary-day scene makes Lumi eligible in `apartment_hall`, the existing front-garden room. The garden stays rainy until the encounter can happen, including if the player spends the initial day elsewhere. The player offers warmth or gives her space. Accepting shelter establishes the guest relationship without revealing her origin. |
| House rules | Milo meets Lumi in `apartment_living`. They agree on practical boundaries and she asks what the phone does. She can sleep on the couch. The scene records the in-game day it finishes. Mira later offers her own upstairs room explicitly and uses the couch during her visit. |
| Private revelation | The next morning at 08:00 or later, after the house-rules day has ended, Lumi puts out a second mug and chooses to tell Milo. Her earlier questions and gold glint pay off here. Only Milo learns her origin. She offers private disclosure to Luca if Milo needs his help and speaks for herself in the optional Mira and Roxy disclosures. |
| Familiarity and commitment | Sustained personal dialogue requires the reveal. Lumi can ask for quiet company after the shared park outing. Heart-to-heart follows the Act IV conversation about choice, which brings together what Milo has seen of Light, Flicker and Fire. Ordinary repeatable chat carries no affection or comfort reward. The favorite sweater is one meaningful gift. The existing affinity, comfort, trust and stability values remain distinct. Romance options need shared experience, and the Lumi and triad endings award completion after the characters express their choices. |

Species is an objective world fact. Knowledge remains in the observer's authored belief record. Roxy's cousin cover and Mira's girlfriend assumption remain attributed beliefs. The journal displays Lumi's origin only when the current POV knows it. Phone and Knock still have no Lumi contact. The reveal uses the existing Ink checkpoint and validated effect bridge. Current saves use `mygal.save.v4`; prior development save slots are incompatible and require a fresh game. The existing ending gallery remains shared through save metadata.

## Verification

- R1-A baseline at the SHA above passed locked installation, syntax, 220 unit tests, build and npm audit. The baseline default browser run crashed during page load with Playwright Chromium Headless Shell 134 in this cloud image.
- R1-B commands from the checkout with Node 22 and Python 3.12 active are `python -m pip install -r requirements-test.txt`, `npm ci`, `npm run check:syntax`, `npm run test:unit`, `npm run build`, and `npm audit --audit-level=moderate`. The tested R1-B SHA and exact command outcomes are recorded on its PR.
- Browser smoke uses a new game and the actual garden door, NPC interactions, journal and autosave. It exercises the first-day block, the overnight clock boundary and reload while the private disclosure is in progress. The existing browser fixtures cover actual communication, save/load, storylets and the standalone Lab. The domain suite additionally traverses underlying authored routes to all eight endings in both languages and compares canonical effects. The ending traversal places Milo in each authored room.
- The default smoke command is `python -m playwright install chromium --only-shell` followed by `npm run test:smoke` with the same `PLAYWRIGHT_BROWSERS_PATH` for install and launch. The cloud supplemental run used `npm run build:lab` and the ignored workspace helper `python .cache/r1-smoke-system.py`. That helper launches `/usr/bin/chromium` through Playwright's executable-path option and supplies the Dialogue Lab HTML through an intercepted URL in memory. The managed cloud browser blocks file navigation. Lab assertions keep external HTTP(S) and game storage blocked. The supplemental result covers the assertions with that transport. Pinned-browser and standalone file-URL verification remain open.

## Acceptance still open

| Issue | Evidence on the stack | Remaining acceptance |
| --- | --- | --- |
| [#43](https://github.com/MohamedXIV/mygal-better/issues/43), [#45](https://github.com/MohamedXIV/mygal-better/issues/45) | Core cast schedules, independent device availability, elapsed needs and story appointment precedence have domain coverage. The revised opening stages Lumi only at the intended room and scene. | Broader activity and schedule coverage, including a full ordinary day with the revised opening. |
| [#46](https://github.com/MohamedXIV/mygal-better/issues/46), [#47](https://github.com/MohamedXIV/mygal-better/issues/47) | Repeatable sessions, pending reply reload, timing, unread behavior and cross-channel recall run in automated checks. | Consistent timing, typing and autonomous outreach across all human contacts and channels. |
| [#48](https://github.com/MohamedXIV/mygal-better/issues/48), [#49](https://github.com/MohamedXIV/mygal-better/issues/49) | Real Act II authored progression reaches the private breakfast topic and attributed Knock callback. Browser fixtures exercise everyday dialogue, pair and trio scenes, and the dusk storylet under seeded conditions. | More everyday scenes and a naturally reachable trio sequence. Broader authored conversation and locale polish. |
| [#50](https://github.com/MohamedXIV/mygal-better/issues/50) | Automated regression exercises the new opening and targeted gameplay. | Owner playtest of a full ordinary day, including voice, EN/AR experience and human acceptance. |
| [#77](https://github.com/MohamedXIV/mygal-better/issues/77) | The scoped Roxy/Lumi pilot still exercises directional comfort, requests for space, release and later check-in after reload. | Broader relationships, richer interpretation and Lab traces, evidence retention, naturally timed playtest and owner acceptance. |
| [#78](https://github.com/MohamedXIV/mygal-better/issues/78) | R1-B opening, knowledge, revised pacing and existing ending routes are covered by automated tests. | Exact-head CI and default browser smoke, plus owner pacing review. R2 illustrations, R3 UX and R4 integrated playtest stay tracked. |

GitHub reported the build check failed on #76, #79 and #80. The #80 Actions job returned zero executed steps. The earlier #76 notes report a quota blocker. Current local results apply to this stack only. See the prior [N2 verification record](n2-integration-acceptance.md).


## Carry-forward into R2

[PR #81](https://github.com/MohamedXIV/mygal-better/pull/81) records a subsequent passing run of the full R1-A and R1-B browser smoke, including the original standalone file URL, with local Playwright 1.58 and Chromium 145. The locked Chromium 134 remains incompatible with this cloud image. Subsequent renderer-independent illustration checks are recorded in [R2 verification](r2-story-illustrations.md). The N2/N3 owner playtest, breadth and integration gates in the table remain open.
