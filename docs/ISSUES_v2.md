> **Historical planning document.** Do not run the old issue creation script. Live issues #1–#13 now track the foundation and narrative plan; see [ROADMAP.md](ROADMAP.md). The numbers below are historical planning IDs and do not refer to the current GitHub issues.

# MYGAL v2 — Issue Backlog (Issues #1–#16)

> Maps directly to `docs/ROADMAP_v2.md`. Run `bash scripts/create_github_issues.sh` to create all 16 issues via GitHub CLI (`gh`).

## Phase 1–3 (Implemented)
- **#1** `[Phase 1]` Needs System (Hunger, Hydration, Rest) & Action Refusal Guards — ✅ Implemented
- **#2** `[Phase 1]` Mood-Driven Sleep & Alarm Precision Mechanic — ✅ Implemented
- **#3** `[Phase 1]` Economy, Weekly Rent & 3 New Oblique 3/4 Locations (`fast_food_diner`, `corner_mart`, `gift_shop`) — ✅ Implemented
- **#4** `[Phase 2]` Fast-Food Diner Part-Time Shift Mini-Game (30s order assembly) — ✅ Implemented
- **#5** `[Phase 2]` Bedroom PC Freelance Work Mini-Game with Live Delivery Quality Meter — ✅ Implemented
- **#6** `[Phase 2]` Additional Part-Time Shifts (Barista, Library) & Character Gifting System — ✅ Implemented
- **#7** `[Phase 3]` Smart Ink Contextual Dialogue Pools, Episodic Memory Sync & Timeline Continuity Guard — ✅ Implemented
- **#8** `[Phase 3]` Story Progression Gates & Lumi Emotional Stability / Fire Escalation Engine — ✅ Implemented
- **#9** `[Phase 3]` Dual POV — Playable Mira Interludes & Slow-Burn Luca→Mira Arc — ✅ Implemented
- **#10** `[Phase 3]` Complete 8-Ending Resolution (4 Stability + 4 Fire Lumi Takeover Endings) — ✅ Implemented

---

## Phase 3.5: Living World & Autonomous NPC AI (Up Next)

### Issue #13: [Phase 3.5] Autonomous NPC Needs & Personality-Weighted Utility AI
- **Labels:** `phase-3.5`, `ai`, `simulation`
- **Description:** Give every active NPC (`lumi`, `roxy`, `mira`, `luca`) independent live needs (`energy`, `hunger`, `social`, `curiosity`) and a lightweight Utility AI decision loop (every 4–7s or on task completion) weighted by character personality.
- **Acceptance Criteria:**
  - NPCs independently choose between resting, grabbing tea/snacks, watching TV, checking windows, or socializing rather than idling statically.
  - Lumi's low `stability` naturally nudges her toward Milo (in Light) or bolder roaming (in Flicker/Fire).

### Issue #14: [Phase 3.5] 16×16 Grid A* Pathfinding & 4-Direction NPC Locomotion
- **Labels:** `phase-3.5`, `navigation`, `phaser`
- **Description:** Build a fast 16×16 tile A* pathfinder derived directly from `ROOM_DATA.colliders` and `bounds`. NPCs compute collision-free paths around furniture, play matching 4-direction walk animations, and cleanly stop/face targets on arrival.
- **Acceptance Criteria:**
  - Zero NPCs clipping through sofas, tables, or walls.
  - Smooth movement in both Phaser 4 and Canvas2D fallback modes.

### Issue #15: [Phase 3.5] Smart Objects Lite (Multi-Slot Furniture, Reservations & Activity Bubbles)
- **Labels:** `phase-3.5`, `world`, `ai`
- **Description:** Annotate room furniture as Smart Objects with multi-slot coordinates (e.g., 3 sofa slots so Roxy, Lumi, and Milo can share the couch), advertised need gains, reservation locks (`occupiedBy`), and diegetic pixel-style overhead bubbles (`☕`, `📺`, `🍪`, `📖`, `💭`).
- **Acceptance Criteria:**
  - Two NPCs never reserve or overlap the same furniture slot.
  - Overhead activity bubbles clearly communicate what each NPC is doing in real time.

### Issue #16: [Phase 3.5] Character-Driven NPC Initiative (Face-to-Face & Interactive Phone)
- **Labels:** `phase-3.5`, `narrative`, `ai`, `phone`
- **Description:** Allow NPCs to pathfind toward Milo and initiate contextual Ink conversations based on their needs, mood, and memories—with personality-authentic initiation styles:
  - **Light Lumi:** Approaches shyly and waits with a clickable bubble (`...💭`).
  - **Fire Lumi & Roxy:** Initiate dialogue directly upon reaching Milo.
  - **Luca:** Direct on urgent/serious topics; patient waiting bubble on casual chats.
  - **Mira:** Spontaneous mix—sometimes bursts directly into dialogue, sometimes waits playfully.
  - **Off-Room Phone Initiative:** Characters in other locations send contextual texts with interactive 2–3 reply buttons inside Milo's Phone that update relationships, mood, and memories.
- **Acceptance Criteria:**
  - Respects anti-spam cooldowns and never interrupts active mini-games, modals, or VN scenes.
  - Strictly obeys the Timeline Continuity Guard (no NPC initiates dialogue about unexperienced events).

---

## Phase 4: Aseprite Cast Pipeline, Ending Art & QA
- **#11** `[Phase 4]` Aseprite Layered 32×64 Spritesheets for Full Cast (Roxy, Light/Fire Lumi, Mira, Luca)
- **#12** `[Phase 4]` Ending Illustrations (Fire Lumi Travel/Escape Vignettes) & Full Regression Suite
