# N2 integration candidate — A Day in Alderbrook

Refs #43, #45–#50. Consolidates source heads #72 6ad4fc8, #73 d016dc0, #74 7cf8b07 and #75 381c135. Based on #75 (which includes #72), adds #73/#74 changes and combines their engine integration without changing the original PR branches. Supersession is conditional on acceptance; do not close the originals yet.

Integration correction: the private breakfast discussion is about a routine, not an actual meal. Before the change, in the canonical Act II gap after the park friendship, Mira was still home during breakfast hours and Lumi could not discuss breakfast alone when Mira went photographing. Allow the conceptual topic outside morning hours and use time-neutral learned wording. Keep exact audience, motive, activity, cooldown, mandatory story and POV guards unchanged.

Two new tests traverse the actual EN/AR Ink beats, apply authored effects, sample clock/needs/locations explicitly, open a private physical explanation in the Act II gap, round-trip saved state, progress to Mira's interlude, disclose offscreen, progress back to Milo, and exercise the later attributed Knock callback exactly once. Both failed before the correction and passed afterwards. This is domain integration, not real-time travel/pathfinding or a human playthrough.

Local clean extracted combined source (using previously supplied locked node_modules): syntax, 204/204 tests, content validation (46 bilingual knots), standalone build (3369.4 KB) and Dialogue Lab build passed. Network audit not repeated locally. Browser smoke is still required: this environment previously blocked localhost navigation. No Actions pass, approval, merge, or human acceptance claimed.

## Acceptance checklist

- [ ] Re-run npm ci, syntax, unit, build and browser smoke against this exact integration head in a network-capable VM. Record exit codes, test counts and any logs.
- [ ] In real game, new save: progress through early Act II; visit the apartment while Mira is photographing (12:00–16:00) before triggering Luca's café appointment. Try Lumi's everyday conversation if eligible; topic depends on motives and cooldown. Pause, save/reload, resume, finish and revisit; verify no duplicated reward or dialogue.
- [ ] Use Phone/Knock with unavailable and available recipients, close the UI, advance world time, reload; verify the reply arrives once and the user can defer or end.
- [ ] Visit diner/park/café as actual story order permits. Check Marco's ordinary smalltalk and optional scenes, no automatic plot or romance penalties for declining.
- [ ] Later, with Roxy back, check pair dialogue and optional dusk scene when eligible; do not assume a three-NPC apartment meeting is naturally available. Check offscreen privacy and attributed callback where the required evidence and willingness exist.
- [ ] Switch EN/AR during a saved conversation and compare meaning. Record any UI or voice issue.
- [ ] Owner confirms that an ordinary playable day feels coherent and engaging. Document remaining rough edges and a reproducible timeline; no whole-game-route claims. Do not close #50 on automated tests alone.

Known limitations: storylet and dialogue catalogs are bounded, solo Lumi conversations require exact cast, trio route remains synthetic, and full new browser scenarios have not yet been verified. Original PRs remain open until integration readiness is established.

## Browser acceptance coverage follow-up

Added an independent Act II save fixture to the actual Playwright smoke suite. It opens Lumi's physical chat through the game interaction menu, answers a breakfast question, checks unchanged relationship stats, pauses, reloads, resumes in Arabic, closes naturally, checks one private explanation event and two observer beliefs, advances 61 world minutes, opens a distinct recall session, switches back to English, and verifies no duplicate explanation. Fixture setup is synthetic; clicks, rendering, autosave and language switching use the real UI. The existing pair/trio fixture remains. No production code changes.

Local verification after the test addition: Python syntax check, full syntax script, 204/204 unit/domain tests, standalone and Dialogue Lab builds passed. Independently exercised the fixture's domain transitions including real clock and NPC need advancement. Playwright navigation remains blocked by ERR_BLOCKED_BY_ADMINISTRATOR in this VM (including the offline HTML file); the new browser scenario has **not been executed successfully**. Run the complete pipeline at the latest #76 head in an unrestricted test VM before acceptance. No claim of browser success, pathfinding verification, owner acceptance or merge readiness.

The [stacked ordinary-day browser candidate](n2-ordinary-day.md) extends this evidence with a fresh-game path through the revised opening. The historical #76 results above apply to its own head. The owner checklist remains open.
