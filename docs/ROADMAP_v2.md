# MYGAL v2 — Development Roadmap

> Structured engineering, narrative, and art roadmap for upgrading **MYGAL** into a deep **Life-Sim + Social-Thriller Romantic Comedy** built on **Phaser 4 + inkjs + Aseprite** (English & Arabic).

## Milestone Overview

| Phase | Milestone | Goal | Linked Issues |
|---|---|---|---|
| **Phase 1** | Core Life-Sim & World Expansion | Needs/Mood/Sleep precision, Economy/Rent, Episodic Memory, 3 new rooms (9 total) | `#1`, `#2`, `#3` |
| **Phase 2** | Part-Time Jobs, Freelance Mini-Games & Gifts | Fast-Food rush, PC Freelance Quality Meter, Barista/Library/Courier shifts, Gift shop & giving system | `#4`, `#5`, `#6` |
| **Phase 3** | Smart Ink Architecture, Dual POV & 8 Endings | Contextual dialogue pools, Progression/Escalation gates, Mira Playable Interludes (Slow-Burn Luca→Mira), Fire Lumi takeovers & 8 endings (EN/AR) | `#7`, `#8`, `#9`, `#10` |
| **Phase 4** | Aseprite Cast Pipeline, Ending Illustrations & QA | Aseprite layered sprites for Roxy, Light/Fire Lumi, Mira, Luca; Fire Lumi travel/escape ending illustrations; automated regression & canon QA | `#11`, `#12` |

## Phase 1 — Core Life-Sim & World Expansion
- **Deliverables:**
  - `GameState` schema v2 (`mygal.save.v2`) with migration from v1.
  - 4-need simulation (`hunger`, `hydration`, `rest`, `mood`) with hard action gating (refusing non-essential outings/interactions when critical, while always allowing need-fulfilling actions).
  - Mood-driven sleep alarm precision (good mood = wake on chosen slot; low mood = oversleep and miss morning slot/promises).
  - Economy state (`money`, weekly rent bill due cycle, pantry inventory, gift inventory).
  - Expanded 9-room compact map: add `fast_food_diner`, `corner_mart`, and `gift_shop` with procedural oblique 3/4 pixel art (day/dusk/night) and collision/interaction anchors.

## Phase 2 — Part-Time Jobs, Freelance Mini-Games & Gifting
- **Deliverables:**
  - Interactive Fast-Food Order Assembly mini-game (30–45s shift, tip bonus, energy/hydration cost).
  - Interactive PC Freelance mini-game from Milo's desk with real-time **Delivery Quality Meter** affecting pay, client rating, and mood.
  - Optional Café Barista / Campus Library quick shifts.
  - Gift Shop + Inventory + "Give Gift" social action integrated with character preferences, relationship boosts, reconciliation, and Lumi emotional stability.

## Phase 3 — Smart Ink Pools, Gates, Dual POV & 8 Endings (EN + AR)
- **Deliverables:**
  - 3-layer Ink architecture (`story/en/` & `story/ar/`): Authored Story Knots + Contextual Dialogue Pools (`pool_*`) + Story/Escalation Gates (zero soft-locks).
  - Episodic Memory tags (`mem_*`) synced bidirectionally between `GameState` and `inkjs`.
  - Playable **Mira Interludes** (switching player sprite/HUD to Mira in Act II, Act III, and Act IV) with subtle slow-burn Luca→Mira cues and player-controlled Mira acceptance/decline.
  - Full **Fire Lumi Escalation & Takeover** branches leading to all 4 stability endings + 4 Fire Lumi chaos endings (`Fire × Luca`, `Fire × Roxy`, `Fire × Mira`, `Fire × Milo`).

## Phase 4 — Aseprite Pixel Art Cast, Ending Art & Verification
- **Deliverables:**
  - Native Aseprite Lua generators & `.aseprite` sources for Roxy, Light Lumi, Fire Lumi, Mira, and Luca matching the refined Milo 32×64 non-chibi standard.
  - Ending illustrations for the 4 Fire Lumi escape/travel endings and 4 stability endings.
  - Updated `tools/validate_content.py` verifying EN/AR parity across all pools, gates, memories, and 8 endings.
