# MYGAL — Pre-alpha reset direction

Owner-approved decisions, 2026-12-04. Tracking: [#78](https://github.com/MohamedXIV/mygal-better/issues/78). This is an approved direction, not a claim of shipped changes. Preserve the original engineering plan and evidence; do not drop open gates.

## Canon and pacing

Milo first encounters adult Lumi in the small garden in front of his home on a rainy day. She is wet and cold, guarded and unfamiliar with human routines. Milo invites her indoors. She does not tell him that she is alien in the first encounter; she may conceal this throughout the first day. Her peculiar language and behavior gradually reveal that something is unusual. Exact reveal beat and triggers remain authoring decisions.

The game is slow-burn. A stranger should speak as a stranger, a guest as a guest, and familiarity emerges over meaningful experiences. Attraction, curiosity, comfort, trust, attachment and chosen commitment are distinct. Lumi's Light/Flicker/Fire expressions share identity and memory. Early dialogue and initiative must be gated by actual introduction, established knowledge and story context; no assumed longstanding familiarity or instant romance. No automatic consent or commitment from scores. Preserve existing family relationships and adult-character canon.

## Home

**Canonical home layout v2 (owner correction):** both bedrooms upstairs. Ground floor: living room + small kitchenette, internal stairs, and the main bathroom replacing Milo's former bedroom in its entirety. Upper floor: Milo's bedroom, Mira's original room (Lumi may be accommodated there as a temporary guest), and upstairs bathroom. Front garden is the exterior encounter location. See [HOME_RESET_SPEC.md](HOME_RESET_SPEC.md) for topology and staging requirements. Exact geometry remains a level-design task. Update navigation, spawn points, NPC schedules and Ink staging together.

## Illustrations

Author illustration IDs and triggers for important scenes, chapter boundaries/interludes, reveals and endings. Start with the rainy garden encounter. Separate illustration presentation from story effects, with deterministic once-only event handling, missing-art fallback, language-independent IDs and current-build reload behavior. No art or final style delivered by this document.

## UI and digital life

UI is currently a major weakness. Redesign hierarchy and flows, not merely colors. HUD, dialogue, navigation and scene presentation need cohesive readability. Phone and MaxOS are core experience surfaces and need substantial information architecture and interaction design. Preserve existing persistent pending replies, availability, conversation history, privacy and character agency. Keep MaxOS, Knock, PostDesk and Horizon names unless deliberately revised. Lumi has no initial phone/account. English-first authoring with Arabic semantic parity and progressive polish.

## Ordered work and carry-over

1. Original F0/N1 accepted; keep regressions. N2 owner accepts foundation; #76 remains immutable pending CI/browser and human verification. #45–#49 implemented slices with coverage limitations, #50 stays open until actual playtest. N3 #77 is authorized for actual runtime integration, with first bounded pilot before rewriting early story. Preserve remaining N3 coverage explicitly.
2. R1: home topology and rainy introduction; deferred identity revelation; slow-burn progression gates; audit all associated objective facts, scoped beliefs, Ink effects, UI/room transitions, presence and EN/AR parity. Confirm exact reveal beat as part of the slice.
3. R2: illustration pipeline and initial illustration; expand only to authored chapter/ending hooks after verifying presentation and reload.
4. R3: UI/UX information architecture and implemented vertical slice across HUD, dialogue, phone and computer. Preserve communication behavior.
5. R4: revised opening human playtest and integrated browser regression; fix carry-over gaps rather than silently losing them.

Save compatibility with prior development versions is not required; break intentionally if useful. Current-build save/load, pending conversations and exactly-once story effects are still required. No gratuitous engine rewrite, runtime LLM or backend requirement. Do not bypass failed checks or count a synthetic fixture as a playthrough.
