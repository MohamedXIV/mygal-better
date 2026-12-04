# Home Reset Spec — canonical layout v2

Owner decision, 2026-12-04. Parent: #78. Related #77 / #79 and N2 #43 / #50 / #76. This supersedes the earlier ground-floor-bedroom proposal. The layout is approved; exact dimensions, furniture, visual style and routing details below remain implementation proposals.

## Approved topology

- Exterior: small front garden, the location of the first rainy encounter with Lumi.
- Ground floor: living room with integrated small kitchenette; internal staircase; main bathroom taking the entire former ground-floor Milo bedroom footprint.
- Upper floor: Milo bedroom, Mira's original bedroom (temporary accommodation for Lumi, not a transfer of ownership), upstairs bathroom.
- Both bedrooms upstairs. No exterior staircase. Do not add more playable rooms merely for realism.

## Proposed traversal graph

Logical adjacency (not final geometry):
```
front garden <-> living/kitchen <-> ground bathroom
                     |
              internal staircase
                     |
               upper landing
              /      |      \
       Milo bedroom  Mira room  upper bathroom
```
The landing can be a connector rather than a separate room if renderer/navigation supports that. The kitchenette is a zone in the living room, not an additional map. Use stable room IDs and a data-driven graph; keep existing apartment_living and apartment_bedroom IDs if appropriate, but their placement/adjacency must change. Do not treat an old saved position as valid in new geometry. Historical development save compatibility is unnecessary; new-build save/load is required.

## Movement and privacy

- Room transitions have valid entry/exit points, reciprocal links, collision-safe spawn positions and predictable camera behavior.
- NPC presence derives from actual room, activity and schedule. NPCs do not teleport into a private room because a dialogue is eligible. Stairs connect floors; no accidental adjacency between old bedroom and living room.
- Room access and visibility are distinct. Crossing a landing does not grant knowledge of private conversations. Use actual participants/witnesses, explicit invitations where relevant, and existing POV rules. Bathroom activity is private.
- Optional encounters cannot displace mandatory story scenes or override personal boundaries. Keep Lumi initially physical-only.
- Audit gifts, sleep, rest, hygiene, computer interaction, NPC activity, room routing, clock advancement, story room gates, ambient/physical dialogue and new-game spawn. Existing MaxOS/phone behavior must remain intact.

## First-day staging (proposed, not final Ink)

1. Rainy garden: Milo encounters Lumi, wet, cold, guarded; offers shelter. No immediate species confession. Illustration trigger ID to be authored in R2, not a prerequisite for navigation.
2. Living room/kitchen: warm up, offer basic help; awkward and cautious speech; no invented longstanding familiarity. Basic house rules and introductions at appropriate moments.
3. Temporary accommodation: Milo can explain the upstairs layout and Mira's room. Actual permission/arrangement and how Mira reacts need authored context. Do not assume immediate shared bedroom use.
4. Evening: Milo's own upstairs room is separate. Lumi's first night remains tentative. No immediate romantic progression. Reveal timing later than first encounter; author precise reveal conditions in R1.
5. Later days: domestic encounters, scoped memories and slow-burn familiarity emerge through existing activity/motive/relationship machinery.

## R1 execution and acceptance

A. Inventory existing room IDs, map geometry, transitions and every gameplay reference before editing. Decide exact canonical IDs and distinguish topology from renderer assets.
B. Implement two floors, garden, stairs and bathroom replacement; verify connected graph and correct placements. Test reachable exits, spawn points, collision, private areas, save/reload.
C. Rewrite rainy introduction and staged knowledge/facts in English with Arabic semantic parity. Audit later Ink prerequisites and all dynamic familiarity gates; do not simply remove the disclosure line and leave milo_knows_alien true.
D. Add story-relative tests for first encounter, no early reveal/assumed knowledge, valid day-one interactions, both floors and sleep; run full regression and real browser/playtest. Illustrations R2, broader UI R3 remain separate.
E. Revisit N2/N3 tests on revised canon, not discard them. Exact-head CI and real browser/human acceptance remain tracked; no claim of implementation by this spec.

## Work order

N2 integration #76 remains pending CI/browser and #50 playtest. N3 runtime #79 continues first, including inspection and broader relationship coverage, without changing the #76 candidate. R1 then implements this spec. R2 illustrations, R3 UI/phone/MaxOS, R4 integrated acceptance. This document is not a replacement for ROADMAP.md.
