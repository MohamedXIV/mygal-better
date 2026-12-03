# Digital life, communication and Lumi — approved design decisions

Decision date: 2026-12-02. Status: owner-approved design direction, not implementation. Applies to MYGAL — Different Worlds, Same Couch. Read with [CNE architecture](CONTEXTUAL_NARRATIVE_ENGINE.md) and [active roadmap](ROADMAP.md). This document supersedes conflicting legacy digital-life assumptions; historical source names and mechanics may remain until their tracked migration.

## 1. Product identity

| Role | Approved player-facing name | Legacy name |
|---|---|---|
| Desktop operating system | MaxOS | OrionOS |
| Instant messenger | Knock | Pulse Messenger / AwayMsg |
| Email client | PostDesk | Orion Mail |
| Browser | Horizon | Voyager |

GigBoard may retain its existing name; no decision to rename other apps or hardware brands was made. Names are approved creative working names, not trademark clearance. Preserve the retro 2000s atmosphere; a specific release year, edition, logo, icon design and Knock's suggested two-knock notification sound are illustrative concepts, not fixed canon.

Rename display strings, localized UI, app descriptions and relevant fictional references coherently. Separate stable internal identifiers from player-facing labels. Use coherent names for internal IDs and persisted fields as appropriate. The [2026-12-03 pre-pre-alpha save policy](SAVE_POLICY.md) permits breaking development saves; `state.orion` and legacy app IDs may be renamed without compatibility aliases. Update current-schema persistence and tests, and document intentional breaks.

The computer enriches a character/relationship game; it is not a separate full-scale operating-system simulator. Prefer a compact app platform with explicit state ownership: desktop/window management, virtual machine/resources, virtual files, messaging, mail, web/jobs and settings. Preserve the current useful experience; no new framework or native runtime merely to imitate a reference project.

## 2. Reference projects — study, do not transplant

Reviewed repositories at the following main snapshots:
- [OrionOS](https://github.com/MohamedXIV/orionos/tree/d661fc07176b9e4a8fb62dc1f16642f2531f423c): [window store](https://github.com/MohamedXIV/orionos/blob/d661fc07176b9e4a8fb62dc1f16642f2531f423c/apps/desktop/src/desktop/window-store.ts), [conversation controller](https://github.com/MohamedXIV/orionos/blob/d661fc07176b9e4a8fb62dc1f16642f2531f423c/apps/desktop/src/apps/pulse/conversation-controller.ts), [schedule](https://github.com/MohamedXIV/orionos/blob/d661fc07176b9e4a8fb62dc1f16642f2531f423c/apps/desktop/src/app/runtime-schedule.ts), [pending-turn save test](https://github.com/MohamedXIV/orionos/blob/d661fc07176b9e4a8fb62dc1f16642f2531f423c/apps/desktop/src/app/save-pending-turn.test.ts). Learn from window/app boundaries, resource and file ownership, explicit response plans, permitted/forbidden knowledge, committed messages and schedule transitions. OrionOS blocks saving while a turn is pending in the inspected test; MYGAL should instead support safe persisted pending replies. Do not import its remote provider/LLM dependency or copy an entire runtime.
- [Away Message](https://github.com/MohamedXIV/away-message/tree/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac): [deferred multi-turn acceptance](https://github.com/MohamedXIV/away-message/blob/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac/docs/verification/issue-223-multiturn-deferred.md), [NPC outreach](https://github.com/MohamedXIV/away-message/blob/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac/docs/verification/issue-223-npc-initiated-outreach.md), [combined acceptance](https://github.com/MohamedXIV/away-message/blob/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac/docs/verification/issue-223-pulse-combined-main-acceptance.md), [WorkerPulseNarrative](https://github.com/MohamedXIV/away-message/blob/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac/src/simulation/host/WorkerPulseNarrative.ts), [SocialPresenceCycle](https://github.com/MohamedXIV/away-message/blob/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac/src/engine/kernel/SocialPresenceCycle.ts), [typing hook](https://github.com/MohamedXIV/away-message/blob/56e389f3de7c3a01fbbd95e5e1e97fad67b17fac/src/apps/pulse/hooks/useSimulatedTyping.ts). Learn from canonical Social ownership, world-time deferred delivery, authored follow-ups, witnessed memories, promise-based outreach, interruptions and background unread notifications. The inspected Worker path is a limited two-turn slice; the acceptance document explicitly reports no canonical Worker typing signal and no naturally produced busy state in its then-current schedules. Do not equate the older typing hook with a complete integrated scheduler. Do not inherit its fixed two-turn/day limitations or provisional delivery caps as game design rules.

These are reference readings, not dependencies or proof of current full-project playability. No wholesale copy, no cross-repo changes. Adopt only relevant patterns after checking their fit with MYGAL's existing simulation, Ink, bilingual offline build and persistence.

## 3. People have lives beyond the messenger

Approved: one-shot responses, universal green online icons and immediate scripted NPC replies are weaknesses to replace, not desired gameplay. A character's physical location, activity, schedule, device access, relationships, emotional state and preferences determine communication. Distinguish:
1. Can respond: channel access, current availability, real activity, interruptions and relevant constraints.
2. Wants to respond: motivation, mood, relationship, urgency, goals, attention and personality.
3. How to respond: intent, tone, language, authorized facts, prior conversation, timing and writing style.

Presence must be a projection of canonical character/device state, not an independent random badge. Online does not guarantee a reply. Suggested supported states: online (available, subject to willingness), away (may not see yet), busy (may read but defer), offline (wait until reachable), invisible (appears offline but may respond), do-not-disturb (ordinary interruptions suppressed). Not registered/no device is distinct from offline. Phone/SMS and Knock need not share reachability: a person can be off the computer yet available by phone. Status must not expose private reasons the player cannot know. Schedules and timing should be configurable rather than hardcoded quotas.

### Timing and delivery

Maintain persistent pending turns/messages, stable IDs, delivery conditions and deterministic timing decisions. Commit the player's message once, independently of eventual reply. Recheck availability and relevant knowledge at delivery; do not leak future knowledge, invent witnesses or regenerate a previously delivered message. Replies may arrive during other gameplay or after the messenger window closes; unread counts and notifications follow actual delivery. Interrupt, defer, resume or decline naturally; pending does not mean a permanent typing spinner. No duplicate transcript entries or relationship effects after reload/retry. Do not store authoritative reply queues in UI components or rely on window-scoped setTimeout as simulation truth.

Use world time for character activity/availability/deferred replies, and explicitly define how game time progresses during computer interaction, waiting, skipping, pause and save/load. Typing presentation can use elapsed real/UI time for readability, but must project a committed/scheduled turn and cannot own narrative effects or deliver a second copy. Exact delays, clock mapping, caps, scheduling cadence and notification UX are implementation decisions to validate, not approved constants. Save/reload must preserve pending work or safely resume it, without forcing the player to wait for every turn before saving.

### Character voice and typing

Each person has a communication style, reflected in wording, punctuation, emoticons, length, message batching, pauses and typing behavior. Roxy: natural, playful/sarcastic when appropriate; Mira: short lively bursts and topic shifts; Luca: measured, thoughtful and sometimes longer; Marco: short when on shift. For Lumi Light/Fire, the contrasting cautious vs direct styles are primarily physical dialogue behavior; they are NOT grounds to create a digital account. If a later explicitly authorized technology-learning scene involves a device, style may inform that specific experiment. Typing can stop/restart or emit several messages; no mandatory typing animation or random fake online status for every reply.

## 4. Lumi's distinctive non-digital identity

**Canon: Lumi arrives without a mobile phone or messenger account and without understanding the concept of remote digital communication.** She is not an offline Knock buddy; she is not a registered contact at all. Do not silently grant her a device, username, SMS thread, inbox access or technical literacy. She may observe other people's devices and learn gradually through authored events. Understanding technology does not imply wanting to adopt it, and personal phone/account ownership is not an inevitable progression reward. Any later change to that canon requires an explicit story/design decision, not an assumption by an agent.

Both Light and Fire are facets of the same Lumi. Their attitudes may differ (Light's curiosity/hesitation, Fire's directness and interest in how humans communicate), without changing her initial device access. Do not treat them as separate accounts or independently reachable characters.

Use her physical presence as a gameplay distinction: seek Milo, wait for his return, sit nearby, ask questions, show him something in person, leave handwritten/drawn notes, or interact with objects at home. Optional story ideas: asking whether Roxy is inside the computer; puzzling over notifications, emoticons and invisible status; asking why humans type instead of meeting; watching Milo's chat over his shoulder; Mira teaching her a limited computer action; changing a wallpaper without knowing how to undo it. These are examples for authoring, not mandatory events or permission to reveal private conversations. Respect audience/privacy and actual access.

Technology literacy is narrative-driven, not necessarily a visible meter. Suggested progression: unfamiliar → observing → understanding selected concepts → supervised or motivated experimentation → individual preferences. No automatic adoption or mandatory full mastery. Keep stable facts about alien identity and personal knowledge separate from familiarity with technology.

### Known legacy conflict

At the baseline before this design decision (main 0c2ab26), `src/communication/phone.js` sends `lu1` after `a1_2_lumi_arrival`, with Lumi claiming to have learned to press the glowing rectangle's letters. Legacy phone UI also includes a Lumi thread slot. These are not authorization for her to possess a phone. Audit Ink, phone UI, current state defaults and other content for similar contradictions. In the implementation task, replace inappropriate current/future digital contact with a fitting physical interaction/optional note or explicitly authored observed-device moment, preserving narrative intent and EN/AR parity. Old development save compatibility is optional; remove contradictory legacy state from the new schema as appropriate, following the save policy. This documentation does not change the runtime yet.

## 5. Multi-turn CNE conversations and cross-channel continuity

Use one canonical conversation service and shared character mind, with channel-specific histories, reachability, read/unread state and presentation. Face-to-face, Knock and mobile SMS are not interchangeable transcripts; a promise or witnessed event can be recalled across channels when the speaker knows it. Lumi participates in appropriate physical and group conversations even without a digital channel. Never add a fake Lumi digital contact to satisfy a group-chat test.

A session retains participants, addressed listener/audience, topic, intent, turn owner, history, choices, pending responses, commitments, interruption/resumption and termination. Player choices follow actual context and may ask, answer, redirect, tease, decline, stay silent, or end a conversation. Characters may initiate, talk to each other, disagree, ask follow-ups or depart without player prompting. Avoid artificial resets to greeting after every reply and rigid fixed turn limits; still bound automated chains and repetition using explicit policies.

Example: Roxy asks about Milo's afternoon; player says he worked with Marco. If she actually knows about yesterday's shift, she may ask about the repeated workload. If not, do not give her that knowledge. If she becomes busy mid-conversation, preserve the topic and resume later when appropriate. A promise to Mira in Knock may be remembered face-to-face or via SMS; do not copy private messages wholesale into other characters' memories.

Architecture: channel adapter → conversation orchestration → scoped character mind + availability → response plan/intent and constraints → contextual localized pools or authored Ink → canonical effects/events and delivery. Select/preview must be side-effect free; apply effects exactly once. No runtime LLM, remote inference, or dependency on an external service. Keep seeded reproducibility, bilingual semantic parity, and authored Ink for major scenes. Dynamic social choices should reflect intent and context, not just fixed canned tone choices. This is an N1 direction, not a claim that current one-shot code already implements it.

## 6. Implementation order and acceptance

F0 (#1/#5/#7): extract current desktop/app state, virtual machine/files/mail, legacy messenger and jobs/economy/UI boundaries without wholesale rewrite. Rename legacy identity keys coherently under the save policy; do not retain them solely for old saves. Preserve existing runtime behavior apart from deliberately scoped, tested fixes. Complete F0 acceptance before N1.

N1 (#2/#9–#13): establish scoped character mind, activity/device eligibility, persistent session and delivery contracts; build contextual intent and response selection; implement multi-turn and scheduled communication, NPC initiatives, channel-specific rendering and Ink storylets; test a small real gameplay slice before widening. Track branding and Lumi canon reconciliation explicitly so legacy names and contradictory messages are not forgotten. No new external libraries just because the references used them.

Acceptance tests should include:
- Correct player-facing MaxOS/Knock/PostDesk/Horizon identity in EN/AR; current app IDs and save/load work; any breaking development-save revision is documented.
- Lumi not listed as a digital buddy or recipient; no implicit phone/account ownership or new digital message from her; authorized physical alternatives work.
- A busy/offline character receives an outbound message without immediate fake reply; becomes available and responds appropriately at the scheduled opportunity. Online but unwilling can defer/decline; channel/device differences work.
- Typing reflects an actual turn, stops correctly on interruption, and does not mutate authoritative state. Closing/reopening windows, saving/loading pending replies and switching channels preserve continuity and prevent duplicate effects.
- At least three coherent context-dependent turns, an interruption and later resumption, autonomous outreach, a group physical conversation, and cross-channel recall of a genuinely shared promise. No knowledge leakage; no arbitrary hard daily turn cap.
- Bilingual choice/effect parity, deterministic seeded replay, bounded work and real browser scenarios for background unread/read behavior; human review of dialogue quality and character voice. Existing tests and foundation checks remain required.

Implementation details not fixed here: numeric rates/delays, exact scheduling schema, UI visuals, character device ownership beyond Lumi's initial restriction, and precise content of new scenes. Use this document as the approved direction; ask or record a design decision when introducing a substantive change. Never reinterpret illustrative examples as implemented features.

## Implementation note (Issue #30)

The branding/canon implementation renames desktop/app identifiers as well as labels, removes the initial Lumi SMS and contact, and adds a bilingual phone-discovery exchange to the arrival scene. The canonical state is mygal.save.v3 and the new slot namespace ignores earlier development saves. The earlier legacy-conflict section describes the pre-change baseline. No implicit later phone/account acquisition and no new N1 messaging mechanics are introduced.
