# Digital communication runtime

Roxy, Mira and Luca use the same repeatable session lifecycle in Phone SMS and MaxOS Knock. Milo's contacts remain separate from Mira's POV. Lumi has no registered digital contact.

## State and ownership

- `presence.js` projects phone and computer reachability from one activity schedule. Available, away, busy and offline describe access. Character willingness is evaluated independently from those labels.
- `digital-contact.js` handles both repeatable channels. Each actor and channel has its own ordered sessions, bounded authored topic graph, turn owner, history and optional pending plan. Stable IDs are scoped by channel, actor, session ordinal and turn position. `conversation-session.js` validates and restores these values and filters histories to their participants.
- The clock and activity simulation own elapsed time. `digital-timing.js` carries unfinished composition across unavailable intervals. At synchronization, shared coordination permits one committed NPC turn per actor per world minute, prioritizing the oldest reachable reply. Equal send times prefer SMS and then stable session ID. Long world-time advances check reached reply deadlines and activity boundaries, then publish unread updates together. Outreach is still evaluated at live endpoints.
- Phone threads and Knock inboxes display channel-specific copies of committed turns together with existing authored notifications. Each channel owns its unread presentation. An app may close while a reply remains pending. The v4 world save retains the session, its pending deadline and display copies. Views and animations have no delivery timers.

## From send to delivery

1. An offered choice is revalidated against session stage and shared knowledge. The player text is recorded immediately and a reply is queued. Sending alone does not create a shared belief.
2. World-time delays are three minutes for Mira, five for Roxy and seven for Luca. SMS shows composing in the final one, two and three minutes respectively. The Phone displays Mira's authored line breaks as adjacent bubbles from one committed turn. Each turn increments unread once.
3. Leaving an app retains the conversation and lets world-time processing continue. On Phone, Pause explicitly stops eligible composing time until Resume. Set aside ends a waiting session without writing dialogue for Milo. An unanswered follow-up can expire and then a fresh session can open.
4. Delivery rechecks actual availability, shared knowledge, physical interruptions and willingness. A reachable but unwilling character can decline. Authorized cross-channel callbacks use witnessed assertions from social memory. A revoked assertion removes the specific callback variant and leaves a neutral continuation. Transcripts stay in their original channels.
5. The existing VN and illustration lifecycle holds optional delivery, outreach and composing during authored scene clock advances. Synchronization resumes when the scene ends and Milo is active. Canonical scripted story notifications retain their own authored triggers.

## Outreach

Outreach is evaluated at world synchronization. Existing one-shot travel and family prompts retain their original choices and effects. The repeatable SMS profiles can follow an actual invitation, a prior player-led conversation and company need, or a contextual motive. For example, Roxy may check in about an active café commitment, Mira may recall the park while photographing, and Luca may invite Milo to his café table during his break. Same-room checks, character willingness, open sessions, recent activity and actor-specific outreach gaps prevent repeated nudging. Existing Knock outreach continues to use actual prior contact and its own policy.

Repeatable chat contributes no affinity points. Prior story texts retain their original one-time effects, and existing Knock social fulfillment remains a needs effect. Ordinary catch-ups use authored wording and deterministic variant selection with recent history. New topics can extend these graphs. The content does not invent promises or grant knowledge from relationship scores.
