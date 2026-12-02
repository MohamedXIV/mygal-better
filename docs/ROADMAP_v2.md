> **Historical planning document.** For the current roadmap see [ROADMAP.md](ROADMAP.md). Numbered issues below are historical planning IDs, not the live GitHub issues. Implementation claims are not baseline verification.

# MYGAL v2 — Development Roadmap

> Structured engineering, narrative, and art roadmap for upgrading **MYGAL** into a deep **Life-Sim + Living-World Social Romantic Comedy** built on **Phaser 4 + inkjs + Aseprite** (English & Arabic).

## Milestone Overview

| Phase | Milestone | Status | Goal | Linked Issues |
|---|---|---|---|---|
| **Phase 1** | Core Life-Sim & World Expansion | ✅ Implemented | Needs/Mood/Sleep precision, Economy/Rent, Episodic Memory, 3 new rooms (9 total) | `#1`, `#2`, `#3` |
| **Phase 2** | Part-Time Jobs, Freelance Mini-Games & Gifts | ✅ Implemented | Fast-Food rush, PC Freelance Quality Meter, Barista/Library shifts, Gift shop & giving system | `#4`, `#5`, `#6` |
| **Phase 3** | Smart Ink Architecture, Dual POV & 8 Endings | ✅ Implemented | Contextual dialogue pools, Strict Timeline Continuity Guard, Mira Playable Interludes (Slow-Burn Luca→Mira), Fire Lumi takeovers & 8 endings (EN/AR) | `#7`, `#8`, `#9`, `#10` |
| **Phase 3.5** | **Living World & Autonomous NPC AI** | 🚧 Next | Autonomous NPC Needs/Utility AI, 16×16 A* Pathfinding, Smart Objects Lite (multi-slot furniture), Character-Driven Face-to-Face & Interactive Phone Initiative | `#13`, `#14`, `#15`, `#16` |
| **Phase 4** | Aseprite Cast Pipeline, Ending Illustrations & QA | ⏳ Planned | Aseprite layered sprites for Roxy, Light/Fire Lumi, Mira, Luca; Fire Lumi travel/escape ending illustrations; automated regression & canon QA | `#11`, `#12` |

## Phase 3.5 — Living World & Autonomous NPC AI (New Upgrade)
- **Deliverables:**
  - **Autonomous NPC Needs & Utility AI:** Every active NPC (`lumi`, `roxy`, `mira`, `luca`) tracks independent `energy`, `hunger`, `social`, and `curiosity` (plus Lumi's `stability`), picking personality-weighted goals instead of standing idle.
  - **16×16 Grid A* Pathfinding:** Automatic walkable navigation grid built from room `colliders` & `bounds` so NPCs smoothly navigate around sofas, tables, and chairs with 4-direction walk animations and zero overlap.
  - **Smart Objects Lite:** Furniture declares multi-slot interaction anchors (`slots`, e.g., 3 sofa seats), advertised needs (`advertises`), reservation locks (`occupiedBy`), and diegetic activity bubbles (`☕`, `📺`, `🍪`, `💭`, `✨`).
  - **Character-Driven Initiative (Face-to-Face & Interactive Phone):**
    - **Light Lumi:** Walks near Milo and waits shyly with a soft bubble (`...💭`) for Milo to click/respond.
    - **Fire Lumi:** Confidently initiates dialogue directly.
    - **Roxy:** Directly starts talking the moment she reaches Milo.
    - **Luca:** Direct on urgent/serious topics; patient bubble on casual hangouts.
    - **Mira:** Spontaneous & changeable—sometimes bursts right into dialogue, sometimes leaves a playful bubble.
    - **Phone Initiative:** Off-room characters send contextual messages with interactive 2–3 reply choices directly inside Milo's Phone that update relationships, mood, and memories.
