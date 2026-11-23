# MYGAL v2 — Issue Backlog (Ready for GitHub Issues)

> Each issue below maps to `docs/ROADMAP_v2.md`. Run `bash scripts/create_github_issues.sh` (with GitHub CLI `gh`) to create all 12 issues in `MohamedXIV/mygal-better` automatically.

---

## Phase 1: Core Life-Sim & World Expansion

### Issue #1: [Phase 1] Needs System (Hunger, Hydration, Rest) & Action Refusal Guards
- **Labels:** `phase-1`, `simulation`, `gameplay`
- **Description:** Implement Milo's daily needs (`hunger`, `hydration`, `rest`, `mood` 0–100) in `GameState` v2 with natural decay across time periods, travel, and work. When `hunger`, `hydration`, or `rest` drops below critical threshold (`<= 20`), Milo refuses non-essential outings or social hangouts with contextual in-character feedback—while ALWAYS permitting actions that directly satisfy or lead to satisfying that need (kitchen, café, diner, mart, bed, park bench).
- **Acceptance Criteria:**
  - Needs display cleanly in HUD without cluttering the retro JRPG aesthetic.
  - Critical need blocks unrelated hangouts/jobs with localized EN/AR refusal lines.
  - Need-fulfilling interactions remain accessible (zero soft-locks).

### Issue #2: [Phase 1] Mood-Driven Sleep & Alarm Precision Mechanic
- **Labels:** `phase-1`, `simulation`, `gameplay`
- **Description:** Upgrade the bedroom bed interaction so Milo picks a target wake-up period/alarm. When `mood >= 55`, Milo wakes precisely on time; when `mood < 35`, Milo risks insomnia/oversleeping, skipping the morning period, logging `mem_overslept` (or `mem_overslept_roxy_date` if a morning promise was active), and letting Fire Lumi act unsupervised during the missed slot.
- **Acceptance Criteria:**
  - Bed UI lets player pick wake target and previews rest/mood impact.
  - Low-mood oversleep triggers narrative feedback, memory tag, and promise consequence cleanly.

### Issue #3: [Phase 1] Economy, Weekly Rent & 3 New Oblique 3/4 Locations
- **Labels:** `phase-1`, `world`, `assets`, `economy`
- **Description:** Add wallet (`money`), weekly apartment rent cycle with mail-slot reminders, pantry/gift inventory, and 3 new procedural oblique 3/4 locations (each with day/dusk/night variants & collisions): `fast_food_diner`, `corner_mart`, and `gift_shop`.
- **Acceptance Criteria:**
  - All 9 locations are reachable via Travel Map with consistent day/dusk/night pixel art.
  - Players can buy groceries/drinks at `corner_mart` and meals at `fast_food_diner`.
  - Rent due event triggers smoothly with payment or extension consequences (no game-over hard lock).

---

## Phase 2: Part-Time Jobs, Freelance Mini-Games & Gifting

### Issue #4: [Phase 2] Fast-Food Diner Part-Time Shift Mini-Game
- **Labels:** `phase-2`, `minigame`, `economy`
- **Description:** Build a crisp 35–45 second order-assembly mini-game inside `fast_food_diner` (assembling burger/fries/drink combos accurately under customer patience timer). Pays immediate wages + optional cheap shift meal; consumes rest and hydration.
- **Acceptance Criteria:**
  - Fully playable with mouse/touch and keyboard in EN & AR.
  - Accurate orders grant tip bonus and mood boost; rushed errors reduce payout.

### Issue #5: [Phase 2] Bedroom PC Freelance Work Mini-Game with Delivery Quality Meter
- **Labels:** `phase-2`, `minigame`, `economy`
- **Description:** Build an interactive freelance mini-game at Milo's bedroom PC featuring a live **Delivery Quality Meter** (speed vs. accuracy tasks). Lets Milo earn money from home while keeping an eye on Lumi; high quality raises pay, client rating, and mood.
- **Acceptance Criteria:**
  - Quality Meter visibly tracks delivery tier (Rough / Solid / Great).
  - Payout, mood delta, and rest cost scale accurately with quality tier.

### Issue #6: [Phase 2] Additional Part-Time Shifts & Character Gifting System
- **Labels:** `phase-2`, `gameplay`, `relationships`
- **Description:** Add quick shifts at Café Barista and Campus Library, plus a full Gift Shop (`gift_shop`) and "Give Gift" dialogue action. Gifts reflect each character's canon tastes (cozy sweaters/tea for Lumi, chic accessories for Roxy, coffee/pastries for Luca, fun snacks/books for Mira) and can strengthen bonds, calm Lumi's restraint, or help reconcile after arguments.
- **Acceptance Criteria:**
  - Giving a gift consumes item, updates relationship/Lumi comfort, records an episodic memory tag (`mem_gave_*`), and triggers a unique Ink reaction in EN & AR.

---

## Phase 3: Smart Ink Architecture, Dual POV & 8 Endings (EN/AR)

### Issue #7: [Phase 3] Smart Ink Contextual Dialogue Pools & Episodic Memory Sync
- **Labels:** `phase-3`, `narrative`, `inkjs`
- **Description:** Upgrade `story/en/mygal.ink` and `story/ar/mygal.ink` with modular character dialogue pools (`pool_lumi`, `pool_roxy`, `pool_mira`, `pool_luca`) conditioned on relationship strength/type, Lumi state (`light`/`flicker`/`fire`), Milo's mood/needs, isolated beliefs, and episodic memory tags (`mem_*`).
- **Acceptance Criteria:**
  - Casual chats dynamically vary and reference recent memories, gifts, oversleeping, and current mood.
  - Strict knowledge isolation verified (no character leaks facts outside their belief ledger).

### Issue #8: [Phase 3] Story Progression Gates & Lumi Emotional Stability / Fire Escalation Engine
- **Labels:** `phase-3`, `narrative`, `simulation`
- **Description:** Implement non-blocking progression gates: positive gates unlock deep romance/trust scenes, while neglecting Lumi's emotional stability (`lumi_stability < 35`) opens Fire Lumi escalation events where Fire begins charming/targeting Luca, Roxy, or Mira (or captivating an over-appeasing Milo).
- **Acceptance Criteria:**
  - Both positive gates and Fire escalation branches are clearly signaled via diegetic cues (flickers, phone messages, map sightings).
  - Zero soft-locks across all stat combinations.

### Issue #9: [Phase 3] Dual POV — Playable Mira Interludes & Slow-Burn Luca→Mira Arc
- **Labels:** `phase-3`, `narrative`, `dual-pov`
- **Description:** Add playable **Mira Interludes** (Act II post-departure, Act III café/park, Act IV confession choice) switching player avatar & HUD to Mira Moretti. Keep Luca's early romantic hints ultra-subtle (invisible to casual players early, blooming organically in Act III) and let the player decide as Mira whether to date Luca or stay close friends—with a crossover branch if Fire Lumi targeted Luca.
- **Acceptance Criteria:**
  - Seamless POV switch to Mira sprite/HUD and back to Milo without state loss.
  - Save/load preserves active POV cleanly.

### Issue #10: [Phase 3] Complete 8-Ending Resolution (4 Stability + 4 Fire Lumi Takeover Endings)
- **Labels:** `phase-3`, `narrative`, `endings`
- **Description:** Author all 8 full endings in both EN & AR Ink scripts: 4 stability endings (`roxy_romance`, `lumi_romance`, `chosen_family`, `consensual_triad`) + 4 dramatic-comic Fire Lumi takeover endings (`fire_luca`, `fire_roxy`, `fire_mira`, `fire_milo`), plus Mira–Luca epilogue tag and updated Ending Gallery.
- **Acceptance Criteria:**
  - All 8 endings reachable, tracked in Ending Gallery, and pass `validate_content.py` in EN & AR.

---

## Phase 4: Aseprite Cast Pipeline, Ending Art & QA

### Issue #11: [Phase 4] Aseprite Layered 32×64 Spritesheets for Full Cast
- **Labels:** `phase-4`, `art`, `aseprite`
- **Description:** Create native Aseprite Lua scripts and `.aseprite` files for Roxy, Light Lumi, Fire Lumi, Mira, and Luca matching Milo's refined 32×64 non-chibi 4-direction standard, and integrate exported sheets into the Phaser 4 build.
- **Acceptance Criteria:**
  - All 6 character sheets match canon hair/eyes/skin/height proportions and pass visual contact-sheet critique.

### Issue #12: [Phase 4] Ending Illustrations (Fire Lumi Travel/Escape Vignettes) & Full Regression Suite
- **Labels:** `phase-4`, `art`, `qa`
- **Description:** Produce ending illustrations (especially Fire Lumi traveling/escaping with Luca, Roxy, or Mira, and dominating the couch with Milo) and expand `tools/validate_content.py` + automated state tests covering needs refusal, mood sleep drift, mini-games, Dual POV saves, and all 8 endings.
- **Acceptance Criteria:**
  - Ending Gallery displays unlocked ending illustrations.
  - All automated content & canon checks pass with 0 errors.
