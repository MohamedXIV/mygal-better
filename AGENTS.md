# MYGAL — agent entry point

Read this file before modifying the project.

## Required context
- [CONTRIBUTING.md](CONTRIBUTING.md): engineering rules, focused PRs, evidence and current save policy.
- [docs/SAVE_POLICY.md](docs/SAVE_POLICY.md): pre-alpha; historical save compatibility is optional, current-schema persistence is required.
- [docs/ROADMAP.md](docs/ROADMAP.md): authoritative active phases and issue links. F0 and N1 accepted; N2 foundation owner-approved with technical/playtest gates open; N3 and reset approved and separately tracked.
- [docs/N2_LIVING_CHARACTERS.md](docs/N2_LIVING_CHARACTERS.md) and [docs/CHARACTER_VOICE_BIBLE.md](docs/CHARACTER_VOICE_BIBLE.md): active N2 plan and voice/content rules. English quality first; Arabic semantic parity and progressive polish.
- [docs/DIGITAL_LIFE_DESIGN.md](docs/DIGITAL_LIFE_DESIGN.md): approved owner decisions on digital life, communications, naming, reference projects and Lumi. This governs conflicting legacy assumptions.
- [docs/CONTEXTUAL_NARRATIVE_ENGINE.md](docs/CONTEXTUAL_NARRATIVE_ENGINE.md): broader CNE architecture; [docs/DIALOGUE_COMMUNICATION.md](docs/DIALOGUE_COMMUNICATION.md) describes the existing legacy boundary, not the target behavior.
- [docs/PRE_ALPHA_RESET.md](docs/PRE_ALPHA_RESET.md): owner-approved reset direction and carry-over gates. Read before modifying early narrative, home, illustrations or UI. [docs/HOME_RESET_SPEC.md](docs/HOME_RESET_SPEC.md) is the approved topology and proposed implementation contract; both bedrooms upstairs.
- Read relevant actual code and tests before implementation; historical v2 roadmaps/sync notes are not current implementation evidence.

## Non-negotiable design invariants
- Local-first offline-capable, EN/AR semantic parity, no runtime LLM or backend requirement; preserve Ink and the existing stack.
- Use **MaxOS**, **Knock**, **PostDesk**, **Horizon** for future player-facing branding. Rename obsolete internal IDs and persisted fields where useful; historical save compatibility is not required in pre-pre-alpha. Follow the save policy for intentional breaks.
- Lumi initially has no phone, no messenger account and no concept of remote digital communication. She is not merely offline. No digital access or technology literacy by default; any later acquisition needs an explicit story/design decision. Prefer physical presence and narrative-driven learning.
- NPCs have independent lives. Separate capability, willingness and manner of response. Real availability and persistent pending turns drive digital replies; no universal online badges, instantaneous canned responses as target design, or UI-owned delivery timers.
- Shared conversation service and scoped knowledge across physical dialogue/Knock/SMS, channel-specific histories. Multi-turn context, interruptions/resumption, autonomous initiatives and exactly-once effects. No omniscient characters.
- OrionOS and Away Message are references to study, not dependencies to copy wholesale. See pinned source references in the design document.

## Work discipline
Inspect current main and issue state, choose focused change, write tests and documentation, preserve authored assets and current-schema persistence and report actual CI/playtest evidence. Do not mark unimplemented design as shipped. Keep data-driven rules, clear domain boundaries and cohesive modules. Use stable IDs and deterministic simulation where appropriate. Do not reopen accepted phases gratuitously or merge unverified changes.
