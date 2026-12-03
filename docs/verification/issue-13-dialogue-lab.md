# N1 #13: Dialogue Lab and playtest handoff

Run `npm ci` then `npm run build:lab`. Open `dist/dialogue-lab.html` directly in a browser; no local server, network, credentials, or game save are needed. This is a separate developer artifact, not a menu in the normal game. It works with fresh synthetic state and does not read or write local or session storage.

The **Candidate inspector** uses the same authored SMS and Knock catalogs, observer-scoped context and seeded resolver as the game. Select a seed, audience, knowledge stage and Roxy’s social need, then compare English/Arabic output, eligibility reasons, score components and probabilities. This probe is separate from **Replay timeline**, which exercises the full baseline runner so that turning evidence off in the inspector does not silently rewrite the replay. The replay exposes the relevant choices, dusk time, audience and Lumi facet as independent controls. Scoped memory lets you compare what Roxy and Lumi actually retain. The bilingual transcript and Ink panel render the real game’s text; the timeline is an instrumented fixture, not a substitute for playing the full title.

Build checks validate the intent catalog, bilingual slots and required Ink references/tags. Seed sweeps check deterministic replay and both authored alternatives; negative tests cover unread, outsider and unsupported channels. The fixture runs private SMS → deferred Knock → a paused/reloaded group turn → the dusk Ink storylet, with exactly-once digital replies and storylet completion. Browser smoke exercises the full game path as well as the standalone Lab opened via a file URL with network and storage blocked.

## Human acceptance pass

1. Run the default replay, then switch **Milo’s group choice** to **Stay quiet**. Check whether Roxy and Lumi sound distinct, and whether their reaction to silence feels natural.
2. Select **Knock’s private recall**, then change **Evidence** to **SMS sent, not read**. Verify that the callback is rejected and that Lumi does not learn anything from the private SMS.
3. Under **Dusk scene**, read both languages, change the **Ink choice**, and try **Mira enters the room** or the **Fire** facet. Note one line, transition or timing decision that felt wrong (or say the short slice reads naturally).

Record the tester, commit/build, seed, language, path, and feedback on #13. CI is technical evidence only. Keep #13 and parent #2 open until a human playtest is recorded and any blocking feedback is addressed.

## N2 voice preview

The Lab now has separate selectors for Lumi’s facet during the group conversation and at dusk. Change the group facet to Fire or Flicker and read the transcript; the previously accepted Light-only dusk gate remains. A committed line survives a change of facet; a subsequent response uses the live facet. See the Character Voice Bible for English-first writing and Arabic polish rules.
