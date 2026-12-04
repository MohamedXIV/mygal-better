# N2 — Living Characters

Approved direction after N1 vertical slice acceptance on 2026-12-03. Parent [#43](https://github.com/MohamedXIV/mygal-better/issues/43). The objective is a compelling ordinary day in Alderbrook, not DialogueAI v3 or an architecture rewrite. N1 is closed at #42 / 111 tests and owner Lab acceptance; its singleton routes and fixed Roxy availability are slice limitations, not final design.

| Issue | Deliverable |
|---|---|
| #44 | Character Voice Bible, content pipeline and facet-sensitive speech |
| #45 | Activity planner and real channel availability |
| #46 | Repeatable conversation sessions with topic lifecycle |
| #47 | Digital timing, typing, deferral and autonomous outreach |
| #48 | Contextual physical and group dialogue, safe disclosure |
| #49 | Ambient dialogue and everyday storylets |
| #50 | Playable-day acceptance in the actual game |

Start with #44; #45/#46 provide the contracts for #47; #48 uses scoped knowledge and actual participants; #49 follows #48; #50 evaluates the integrated slice. Work in small independently verified PRs.

## Design
- [Voice Bible](CHARACTER_VOICE_BIBLE.md): natural, distinct English first, Arabic semantic parity and ongoing polish. No runtime LLM.
- Activity and device reachability are derived from real schedule/location/activities, with willingness distinct from availability. Keep mandatory Ink priority. Avoid two conflicting sources of location truth.
- Repeatable sessions use unique stable IDs, retain previous transcript, pending turns, interruptions and bounded repetition. No permanent lockout after first finished conversation.
- Typing is a presentation of scheduled work, not authoritative delivery; world-time progression during computer use and closed-window replies must be explicit and tested. No fixed two-turn/day cap as game design. Lumi remains physical-only initially.
- Conversational content can be social rather than transactional. Silence is not invented player speech. Avoid rewards for every casual line. Shared recall and intentional disclosure are distinct: authorized new evidence for actual listeners, never global knowledge.
- Reuse Ink for optional everyday scenes, with eligibility, pacing, audience and cooldown. Extend real gameplay incrementally, replacing legacy paths once verified.

## A Day in Alderbrook (illustrative, not forced schedule)
Morning: Lumi asks about breakfast or household objects. Later: Milo sends a message while Roxy is busy, then continues his day. Work/errands: ordinary interactions with Marco or friends. Afternoon: Roxy replies when reachable; chat can continue or end. Evening: characters talk to each other and Milo can join or listen; an optional storylet may follow. Choose a timeline where these activities are canonically possible; don't force all cast into a room or reveal secrets prematurely.

## Acceptance
Real game and Lab: at least one complete playable day with repeated, contextual conversations; independent activities and channel availability; pending/reloaded/background deliveries exactly once; meaningful choices and natural ends; differentiated Lumi facets; shared memories remain scoped; natural English and Arabic semantic parity. Human owner playtest required for #50; automated tests alone cannot judge voice. Do not claim whole-game route coverage from this day. No new rooms, endings or stack migration required.

## Implementation follow-up
Repeatable Knock sessions (#46) start with the Roxy catch-up route, using unique IDs, a data-defined topic graph, and recent history variation. See [first slice verification](verification/issue-46-repeatable-knock.md). Wider channels and characters remain follow-up work.

NPC outreach first slice (#47): Roxy can initiate after an earlier player-led chat, when actually reachable and willing, with a remembered invitation or a live company goal. See [outreach verification](verification/issue-47-roxy-knock-outreach.md). Full character and channel coverage remains open.

World-time NPC needs (#45): the core cast now evolves across activity intervals even outside Milo's room, including overnight advances. See [verification notes](verification/issue-45-world-time-needs.md). This is a coarse simulation, not a complete autonomous activity planner.

Autonomous activity first slice (#45): sheltered Lumi chooses a local hourly meal/rest/explore plan from urgent needs, with night rest and story appointment priority. See [verification notes](verification/issue-45-lumi-activity-planner.md). No new location or digital capability. Other cast schedules remain unchanged pending shared timing integration.
