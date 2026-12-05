# Ordinary-day simulation and storylets

The playable slice follows Act II after Mira and Lumi's park outing and before Milo meets Luca at the café. The same world-time and conversation records support the baked renderer, the browser tests and future presentation adapters.

## Activity ownership

`src/characters/presence.js` projects one activity, one logical location and separate SMS and Knock availability per character. It combines the authored timetable with the hourly commitments in `activity-planner.js`. Ready story appointments take priority. Mira can postpone a visit or photography when she needs to eat or rest. She keeps the couch if she offered Lumi her bedroom. Once introduced at the café, Luca may use his coffee break to review notes when his need for stimulation is low. Roxy retains her travel, home and work obligations and the existing flexible self-care policy. Lumi keeps her exploration, rest and meal schedule and has no digital accounts.

`advanceNpcNeeds` advances all cast members on the same world clock, even when they are offscreen. Wait, travel and overnight sleep integrate needs and queued replies across hourly activity changes. A composing turn that can be delivered partway through a skip uses its canonical world minute. Delivery still checks reachability, competing speech, willingness and knowledge. The engine publishes accumulated unread messages and sound feedback once for the action. Optional outreach and physical exchanges are sampled at live world endpoints. An offscreen routine supplies neither a witness record nor a rendered scene. See the [digital contract](DIGITAL_COMMUNICATION_RUNTIME.md).

## Physical conversation

The existing session service owns IDs, exact participants, language-independent content IDs, turn ownership, history and closure. Character Mind, activity and story gates continue to control the encounter. In the Act II morning window, the park outing gives Mira and Lumi a reason to talk about the household together. Milo can join in the living room within ten world minutes or listen silently. Sessions witnessed by Milo and offscreen sessions have different audiences. An open remote conversation does not take a physical speaking turn. An active physical session can defer a reply from a participating contact.

Asking about the kettle opens a bounded follow-up. Mira identifies a sound she points out to the group and Lumi responds in her current facet. All three participants hear those turns directly. The next turn belongs to Milo. Closing the panel pauses the session. Opening the same exchange checks the world, cast and activity again before resuming. After sixty world minutes or progression past the Act II gap, the pending turn expires without adding speech. The player can also close the conversation silently. This exchange gives no relationship points. Existing Lumi one-to-one, Roxy/Lumi boundary checks and intentional disclosures keep their own policy and evidence. The kettle event is a witnessed shared experience and confers no knowledge on absent characters.

## Authoring and persistence

Write parallel knots in `story/en/mygal.ink` and `story/ar/mygal.ink` with the same stable knot, choices and gameplay effects. Add the definition to `STORYLETS` with the exact room and cast, time window, evidence prerequisite, priority and any exclusivity or repeat constraint. Verify the prerequisite at dispatch. The director respects mandatory scenes, active physical conversations, player activity and a thirty-minute spacing rule.

`storylet_shared_kettle` is available once, during the same Act II morning, after `morning-sounds` and a closed kettle conversation. It checks Light's authored response, the exact matched witness event for each participant, current availability and the ninety-minute recall window. Its two Ink choices are effect-free. The café and photography storylets use their existing introduction and activity gates.

Current-schema saves restore activity commitments, validated conversation and witness records, queued messages and storylet progress through existing owners. The active Ink scene uses the existing checkpoint. The group interaction creates its witness event once when the two responses are committed. Reload, pause, expiry and closing the panel reuse that record.

See the [verification record and owner playtest](verification/n2-ordinary-day.md).
