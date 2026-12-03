# Contextual Narrative Engine (CNE) — proposed architecture

Status: approved direction for planning; implementation gated by F0. Epic #2. No runtime LLM. Preserve authored Ink scenes and the current game stack.

## Design goal

Characters decide why, what, when and to whom they speak based on private knowledge, personality, current needs, memories, relationships and goals. The same simulation powers face-to-face, Phone/SMS and Knock (legacy Pulse). See the [approved digital-life design](DIGITAL_LIFE_DESIGN.md) for channel eligibility, persistent timing, reference projects and Lumi's non-digital canon. Dialogue is one expression of the character mind, not the mind itself.

## Domain and ownership

- World simulation owns objective facts, clock, locations, events, activities and promises. Ink never independently owns canonical simulation state.
- Character mind: stable traits and voice separate from transient mood, needs, emotional state, current goals and intended actions. Utility AI chooses intents; character agency and existing canon constrain choices.
- Directional relationship graph: A→B differs from B→A; track trust, affection, suspicion, rivalry or character-appropriate dimensions. NPCs may interact without player present.
- Event ledger: stable event ID, type, in-game time, location, actor, participants, witnesses, data and tags. Store observation/disclosure separately; never grant knowledge from a global event by default.
- Belief ledger: observer, proposition, value, source, confidence, observed time and revision. Distinguish truth, belief, uncertainty and deliberate claims. Roxy may believe Lumi is a cousin while Mira believes she is a girlfriend; Luca learns the truth only when the relevant event is experienced/disclosed. No omniscient retrieval.
- Episodic, semantic, emotional, conversational and prospective memory are typed projections/retrieval views. Keep promises, unresolved topics and recent mentions. If importing legacy tags is useful, do not fabricate timestamps or witnesses. Historical save migration is optional under the [pre-pre-alpha save policy](SAVE_POLICY.md).

## Decision pipeline

1. Build immutable context from authorized knowledge, current state, participants, audience, channel and conversational history.
2. Resolve eligible speech acts (greet, ask, answer, tease, comfort, apologize, confront, express doubt, redirect, disclose, promise, recall, invite, decline, end).
3. Filter hard constraints: canon, knowledge, audience/privacy, timeline, valid participants, prerequisites, channel and cooldown. No score can override these.
4. Rank eligible options using explicit configuration for relevance, urgency, personality, emotion, memory salience, novelty and repetition. Trace scores and rejected conditions. Choose deterministically with seeded weighted selection among near-top options. No arbitrary magic numbers embedded in logic.
5. Render an authored complete line or compatible localized slots; select by stable content ID. EN/AR independently authored where grammar requires it; enforce semantic parity. Templates are optional, not a requirement to adopt Tracery.
6. Commit accepted effects exactly once via canonical state command/event service; selecting or previewing text must be side-effect free.

## Conversation orchestration

Session ID, participants, channel, topic/intent, turn owner, addressed listener, history, pending player choices, privacy, interruption/resumption and termination. NPCs can initiate, react to NPCs or stay silent. Bound autonomous turns, avoid repeated loops; pause during incompatible activities. Player options expose distinct intentions rather than always three tone buttons. Messages persist via shared conversation service; Phone/SMS and Knock present channel-specific histories, delivery, unread state and timing without competing narrative truths. Eligibility depends on real device/account access, schedule/activity and willingness; pending turns persist across saves and closed windows. Lumi starts with no phone/account or remote-communication literacy, so she is eligible for physical conversations, not a digital contact. Do not grant access implicitly. Dedupe by stable message/effect IDs.

## Hybrid Story Director

- A: authored major scenes and endings (Ink).
- B: eligible storylets with prerequisites, urgency, salience, participants, audience, repeat/cooldown, exclusivity and pacing.
- C: everyday emergent dialogue, comments and chat.

Queue eligible storylets, recheck at dispatch, cancel invalid ones, respect location/availability/active scene locks. Ink supplies scene text, choices and tags; adapter maps reads and validated effects to simulation. Keep strict continuity; never fire a reveal because an unrelated score is high. Compile both languages; test branch parity, save/resume, effect application and offline operation.

## Authoring and tests

Use schema-validated JSON/YAML content, stable IDs, character voice guides, typed rule predicates and effect registry. LLMs can help generate content at development time; human review and automated checks are required. No remote inference, embedding database or vector retrieval needed for the first slice. TypeScript is the proposed implementation target after F0; choose concrete validators/storage only when required (Zod/Vitest/Dexie are candidates, not installed requirements).

Dialogue Lab: edit scenario/state and observer knowledge, inspect candidate constraints/scores, replay seeds, view event timeline and EN/AR output, simulate group and channel interactions. Automated checks: no fact leaks, no invalid templates, no duplicate effects, save round-trip, deterministic replay, correct localization IDs, fallback/termination and repetition coverage. Record human playtest quality separately from automated pass.

## Vertical slice

Milo, Roxy and Lumi, one apartment. Milo returns after work; Roxy remembers a missed message only if known, Lumi has separate beliefs and state. Group conversation with player intervention or silence; one Phone/Knock follow-up with a reachable human participant and a physical follow-up for Lumi; one eligible Ink storylet; verify alternative seeds and private/public audience variants. Expand after the slice proves the design, not before.

## Non-goals

Free-form LLM chatbot, complete dialogue-tree rewrite, engine replacement, unlimited procedural prose, new rooms/endings, external inference or a separate database service. N1 should remain an incremental extension of existing gameplay.
