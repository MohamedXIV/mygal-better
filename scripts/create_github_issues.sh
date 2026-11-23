#!/usr/bin/env bash
# Creates all 12 MYGAL v2 roadmap issues in MohamedXIV/mygal-better via GitHub CLI (gh)
set -euo pipefail

REPO="MohamedXIV/mygal-better"

create_issue() {
  local title="$1"
  local body="$2"
  gh issue create --repo "$REPO" --title "$title" --body "$body"
}

create_issue "[Phase 1] Needs System (Hunger, Hydration, Rest) & Action Refusal Guards" \
  "Implement Milo's 4 needs (hunger, hydration, rest, mood) in GameState v2. When hunger, hydration, or rest is critically low, Milo refuses non-essential outings/interactions while always allowing need-fulfilling actions. See docs/ISSUES_v2.md#issue-1."

create_issue "[Phase 1] Mood-Driven Sleep & Alarm Precision Mechanic" \
  "Let Milo pick a target wake-up slot at the bedroom bed. Good mood wakes on time; low mood causes oversleeping, missing morning slots/promises, logging mem_overslept, and letting Fire Lumi act unsupervised. See docs/ISSUES_v2.md#issue-2."

create_issue "[Phase 1] Economy, Weekly Rent & 3 New Oblique 3/4 Locations" \
  "Add money, weekly apartment rent cycle, pantry/gift inventory, and 3 new day/dusk/night oblique 3/4 locations: fast_food_diner, corner_mart, and gift_shop. See docs/ISSUES_v2.md#issue-3."

create_issue "[Phase 2] Fast-Food Diner Part-Time Shift Mini-Game" \
  "Build a 35-45s order-assembly mini-game at fast_food_diner with wages, tip bonus, cheap shift meal, and rest/hydration costs (EN & AR). See docs/ISSUES_v2.md#issue-4."

create_issue "[Phase 2] Bedroom PC Freelance Work Mini-Game with Delivery Quality Meter" \
  "Build an interactive PC freelance mini-game with a live Delivery Quality Meter scaling payout, client rating, and mood while working from Milo's apartment. See docs/ISSUES_v2.md#issue-5."

create_issue "[Phase 2] Additional Part-Time Shifts & Character Gifting System" \
  "Add Café Barista & Campus Library quick shifts plus Gift Shop and Give Gift dialogue action with character-specific tastes, memory tags, and Ink reactions. See docs/ISSUES_v2.md#issue-6."

create_issue "[Phase 3] Smart Ink Contextual Dialogue Pools & Episodic Memory Sync" \
  "Add dynamic Ink dialogue pools (pool_lumi, pool_roxy, pool_mira, pool_luca) conditioned on relationship strength, Lumi state, mood/needs, isolated beliefs, and episodic memories (EN & AR). See docs/ISSUES_v2.md#issue-7."

create_issue "[Phase 3] Story Progression Gates & Lumi Emotional Stability / Fire Escalation Engine" \
  "Implement non-blocking positive story gates and Fire Lumi escalation branches triggered when Lumi's emotional stability drops or Milo over-appeases. See docs/ISSUES_v2.md#issue-8."

create_issue "[Phase 3] Dual POV — Playable Mira Interludes & Slow-Burn Luca->Mira Arc" \
  "Add playable Mira Interludes (Act II, III, IV) with ultra-subtle slow-burn Luca->Mira hints and player-controlled Mira acceptance/decline choice. See docs/ISSUES_v2.md#issue-9."

create_issue "[Phase 3] Complete 8-Ending Resolution (4 Stability + 4 Fire Lumi Takeover Endings)" \
  "Author all 8 endings in EN & AR Ink (roxy_romance, lumi_romance, chosen_family, consensual_triad, fire_luca, fire_roxy, fire_mira, fire_milo) plus Mira-Luca epilogue and updated Ending Gallery. See docs/ISSUES_v2.md#issue-10."

create_issue "[Phase 4] Aseprite Layered 32x64 Spritesheets for Full Cast" \
  "Create native Aseprite Lua scripts and .aseprite files for Roxy, Light Lumi, Fire Lumi, Mira, and Luca matching Milo's 32x64 non-chibi standard. See docs/ISSUES_v2.md#issue-11."

create_issue "[Phase 4] Ending Illustrations (Fire Lumi Travel/Escape Vignettes) & Full Regression Suite" \
  "Add Fire Lumi ending illustrations to the Ending Gallery and expand validate_content.py + automated tests across all v2 mechanics and 8 endings. See docs/ISSUES_v2.md#issue-12."

echo "All 12 MYGAL v2 issues created!"
