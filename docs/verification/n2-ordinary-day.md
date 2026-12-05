# N2 ordinary-day verification

Base is [PR #83](https://github.com/MohamedXIV/mygal-better/pull/83), `9ebdd027297851f8f338fa273b06fffc25a1b7cd`. See the [runtime and authoring contract](../ORDINARY_DAY_RUNTIME.md).

| Gate | Covered in this slice | Remaining acceptance |
| --- | --- | --- |
| [#45](https://github.com/MohamedXIV/mygal-better/issues/45) autonomous activities | Hourly needs-driven departures from Mira's flexible activities, Luca's post-introduction study, existing Lumi self-care and Roxy schedule. Mandatory appointments and Lumi's guest-room offer win. Overnight and long waits include exact queued reply deadlines and activity boundaries. | Owner review of the ordinary-day rhythms. Activity breadth and incidental behavior elsewhere in the game remain limited. |
| [#48](https://github.com/MohamedXIV/mygal-better/issues/48) physical and group conversations | Real Mira/Lumi initiation and witnessed continuation with authored participation, a redirect or silence. The added follow-up rechecks presence, retains Milo's turn over pause and reload, and ends on choice or timeout. Existing one-to-one Lumi, NPC group, privacy and N3 boundary checks stay in the suite. | Larger face-to-face topic libraries, more participants and settings, and owner review of repetition. |
| [#49](https://github.com/MohamedXIV/mygal-better/issues/49) everyday storylets | The existing morning-sounds scene has a reachable setup from the park outing. Shared Kettle adds a bilingual same-morning Ink callback with exact witnessed evidence, location, cast and pacing. The suite retains the café, photography and dusk scenes. | Review writing, Arabic voice and pacing during a human playthrough. More daily situations are outside this slice. |
| [#50](https://github.com/MohamedXIV/mygal-better/issues/50) playable ordinary day | Browser flow in English and Arabic goes from a fresh game through the delayed revelation, park friendship, busy Roxy SMS, pending reload, background delivery, home sleep, actual group conversation and witnessed kettle callback. Checks restore a paused turn and an active Ink choice and guard against duplicate replies or relationship effects. | Human integrated playtest and issue acceptance remain open. |
| #43, #46, #47, #77 and #78 carry-over | Existing autonomous outreach, scoped cross-channel recall, illustration and saved-scene checkpoints, Roxy/Lumi boundaries, slow burn and bilingual ending reachability remain in the regression suite. | Broader N2/N3 authoring, whole-game owner acceptance, production illustration art and visual review remain open. |

## Local reproduction

Run locked setup, `npm run check:syntax`, `npm run test:unit`, `npm run build`, `npm audit --audit-level=moderate` and `npm run test:smoke`. The stacked PR records the tested commit and exact outputs. The [R2 browser workaround](r2-story-illustrations.md) describes the isolated Playwright 1.58 and Chromium 145 toolchain for Cloud.

The new browser path uses the ordinary game build with external requests blocked. Its test entry points activate existing room interactions and advance Ink text. Progression, travel, sleep, wait, choices, pending records and save/reload use gameplay controls and canonical state. The illustration fixtures and standalone Dialogue Lab run elsewhere in the full smoke suite.

## Owner playtest

1. Start a new game, meet Lumi and choose house rules. Use Milo's bed to sleep before the private revelation. Keep Lumi's identity private when Mira arrives and follow the story to the park outing.
2. Around noon while Roxy is busy, send a check-in from Phone. Close Phone and reload the save. Finish the park outing, return home and sleep. Check that her reply has arrived once in the background.
3. In the morning, enter the living room, cook and make tea if needed, then wait in thirty-minute steps until Mira and Lumi start talking. Play Morning Sounds. Talk to either participant, open the overheard conversation and ask about the kettle.
4. Close the conversation panel and reload. Return to the same exchange and finish the pending turn. Wait thirty minutes while still in the room. Check that Lumi recalls the kettle sound once. Reload at the Ink choice and finish the scene.
5. Repeat in Arabic and check choice meaning and text direction. Record any missed prompts, awkward repetition or changes in pacing. Issue acceptance stays open for the owner's run.
