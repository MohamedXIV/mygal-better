# Dialogue and communication boundary

This F0 extraction retains legacy bilingual one-shot dialogue pools, relationship rewards, clerk affinity/tier rules and ten-minute conversation duration. The engine receives current state/language, time advancement and venue closing functions plus injectable RNG. The browser remains responsible for orchestration. Town weather, newspaper and TV cycles are shared deterministic functions. Clerk social state retains its existing lazy save shape; missing counters and last-line indices are repaired when accessed.

Phone story messages, off-room initiatives and reply effects now live in the communication domain; the renderer handles notification sounds, HUD refresh and autosave. Fixes: mutually exclusive Mira departure messages are locked by the first delivered variant, duplicate replies cannot append transcript/reapply rewards, and neighborhood dialogue uses canonical mira_voluntarily_left rather than nonexistent mira_departed. Existing saves with both old message variants are not rewritten. No new dialogue text, general event ledger, shared Pulse transcript, session-based conversations, or complete CNE implementation. Phone initiative timer still belongs to the active-room runtime.

Tests characterize bilingual selection, non-repetition, affinity, private knowledge (existing runtime tests), partial saves, town cycles, message gates, duplicate reply prevention across save/load and invalid input. Existing user-facing text unchanged.

## Design direction after #28

See [DIGITAL_LIFE_DESIGN.md](DIGITAL_LIFE_DESIGN.md) for owner-approved replacements: MaxOS/Knock/PostDesk/Horizon, multi-turn context, availability-driven persistent replies and Lumi's initial lack of digital access. The one-shot behavior and legacy Lumi phone message described by the source are historical implementation limitations, not approved target mechanics. No runtime changes were made by this documentation.
