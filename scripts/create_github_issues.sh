#!/usr/bin/env bash
# Creates all 16 MYGAL v2 roadmap issues (including Phase 3.5 Living World AI) via GitHub CLI (gh)
set -euo pipefail

REPO="MohamedXIV/mygal-better"

create_issue() {
  local title="$1"
  local body="$2"
  gh issue create --repo "$REPO" --title "$title" --body "$body"
}

create_issue "[Phase 1] Needs System (Hunger, Hydration, Rest) & Action Refusal Guards" "See docs/ISSUES_v2.md"
create_issue "[Phase 1] Mood-Driven Sleep & Alarm Precision Mechanic" "See docs/ISSUES_v2.md"
create_issue "[Phase 1] Economy, Weekly Rent & 3 New Oblique 3/4 Locations" "See docs/ISSUES_v2.md"
create_issue "[Phase 2] Fast-Food Diner Part-Time Shift Mini-Game" "See docs/ISSUES_v2.md"
create_issue "[Phase 2] Bedroom PC Freelance Work Mini-Game with Delivery Quality Meter" "See docs/ISSUES_v2.md"
create_issue "[Phase 2] Additional Part-Time Shifts & Character Gifting System" "See docs/ISSUES_v2.md"
create_issue "[Phase 3] Smart Ink Contextual Dialogue Pools, Episodic Memory Sync & Timeline Guard" "See docs/ISSUES_v2.md"
create_issue "[Phase 3] Story Progression Gates & Lumi Emotional Stability / Fire Escalation Engine" "See docs/ISSUES_v2.md"
create_issue "[Phase 3] Dual POV — Playable Mira Interludes & Slow-Burn Luca->Mira Arc" "See docs/ISSUES_v2.md"
create_issue "[Phase 3] Complete 8-Ending Resolution (4 Stability + 4 Fire Lumi Takeover Endings)" "See docs/ISSUES_v2.md"
create_issue "[Phase 3.5] Autonomous NPC Needs & Personality-Weighted Utility AI" "Independent NPC needs (energy, hunger, social, curiosity, stability) and personality-weighted Utility AI loop. See docs/ISSUES_v2.md#issue-13."
create_issue "[Phase 3.5] 16x16 Grid A* Pathfinding & 4-Direction NPC Locomotion" "Auto-generated 16x16 walkable grid from room colliders with A* pathfinding and 4-dir animations. See docs/ISSUES_v2.md#issue-14."
create_issue "[Phase 3.5] Smart Objects Lite (Multi-Slot Furniture, Reservations & Activity Bubbles)" "Multi-slot furniture anchors, need advertisements, reservation locks, and overhead activity bubbles. See docs/ISSUES_v2.md#issue-15."
create_issue "[Phase 3.5] Character-Driven NPC Initiative (Face-to-Face & Interactive Phone)" "Personality-driven approach initiative (shy bubble for Light Lumi, direct for Roxy/Fire, contextual for Luca, spontaneous for Mira) + interactive Phone reply choices. See docs/ISSUES_v2.md#issue-16."
create_issue "[Phase 4] Aseprite Layered 32x64 Spritesheets for Full Cast" "See docs/ISSUES_v2.md"
create_issue "[Phase 4] Ending Illustrations (Fire Lumi Travel/Escape Vignettes) & Full Regression Suite" "See docs/ISSUES_v2.md"

echo "All 16 MYGAL v2 issues created!"
