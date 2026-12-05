# Babylon 3D Pixelated Visual Direction & Building-Lite Proposal

Status: **Proposed design direction (not implemented)**. Prepared for the Babylon.js home floor slice (`feat/babylon-home-floor`, PR #88) and aligned with [BABYLON_HOME_FLOOR.md](BABYLON_HOME_FLOOR.md), [HOME_RESET_SPEC.md](HOME_RESET_SPEC.md), [DIGITAL_LIFE_DESIGN.md](DIGITAL_LIFE_DESIGN.md), and [ROADMAP.md](ROADMAP.md).

## 1. Approved Visual Direction — "Painted Clay & Quiet Wood" (Pixel-Safe Big Motifs)

To eliminate high-frequency texture noise on wood, tile, and rugs at low pixelation resolutions (`320×180`, `480×270`, `640×360`) while avoiding a flat plastic look, adopt **Animal Crossing-inspired macro-scale graphic motifs** with low-to-medium internal contrast and chunky beveled 3D silhouettes:

| Surface / Asset | Material & Texture Rule (Babylon.js) | Readability & Pixelation Notes |
| --- | --- | --- |
| **Living Wood Floor** | Wide honey-oak planks (`3–4` planks/m), warm close tonal range (`#C99765`–`#B98452`), plank seam contrast `<= 12%`, `roughness: 0.82` | Zero high-frequency wood grain; keeps Milo & NPC silhouettes crisp in Morning/Dusk/Night |
| **Kitchen Tiles** | Large warm-ivory matte tiles (`#E7DFC9` / `#DDD3BA`) with whisper-soft grout (`#C4B99F`), gentle per-tile roughness variation (`0.50–0.62`) | Avoids loud checkerboard grids; pairs with a small graphic-motif kitchen mat in front of stove |
| **Living Room Rug** | Large-scale readable graphic motifs (e.g., `4–5` wide mustard-gold `#D6A54B` & cream `#EFE6D2` stripes + terracotta border `#B85D43`, or a single oversized leaf/sun emblem), 3D thickness `1.5 cm` | Survives `320×180` Low quality without shimmering; breaks flatness without competing with characters |
| **Walls** | Lower third warm oak wainscoting + upper two-thirds matte cream (`#EAE0CC`, `roughness: 0.95`) with spaced, large botanical leaf wallpaper motifs at `7–9%` luminance delta | Handcrafted warmth with zero visual noise |
| **Sofa & Throw** | Chamfered/beveled cushions in matte sage-olive (`#7D946E`, `roughness: 0.92`) + chunky knitted/gingham rust-orange throw (`#C9643B`) and button-tufted pillows | Throw carries the primary textile texture focus |
| **Appliances & Trim** | Rounded retro mint-white fridge (`#D7E4DE`, `roughness: 0.38`) with chunky graphic magnets/notes; crisp white stove + saturated red kettle (`#C93832`) as kitchen focal point | Strong silhouette & material roughness contrast (matte wood vs. soft enamel sheen) |
| **Character Readability** | Subtle warm Fresnel/rim fill at night + grounded contact blob shadow under feet | Guarantees 100% character legibility across all 3 quality tiers and times of day |

## 2. Building-Lite & Surface Customization Architecture (Babylon.js + Lightmap Safe)

Because `docs/BABYLON_HOME_FLOOR.md` blends **offline Blender Cycles diffuse indirect lightmaps** with **live direct sun, floor lamp, and kitchenette lights**, the customization system separates static lightmapped surfaces from movable props:

### A. Multi-Slot Swatch & Pattern System (Works Live With Baked Lightmaps)
Every customizable mesh exposes `2–3` named material slots (`body`, `trim`, `fabric`, `accent`). Swapping `albedoColor` or macro-motif `albedoTexture` while preserving `lightmapTexture` (`useLightmapAsShadowmap = true`) runs at 60 FPS with zero rebaking:
- **Appliances**: Recolor stove & fridge (`body` enamel swatch + `trim` chrome/brass/matte).
- **Architecture**: Swap wall paint color, spaced wallpaper motif, wainscoting wood tone, floor wood/tile finish, and window/door frame trim.
- **Textiles & Furniture**: Swap sofa frame, upholstery, throw pattern, curtain fabric, and rug graphic motif.

### B. Three-Layer Placement & Snap Rules (Movable Props)
Movable furniture and decor use **live direct lighting + hemisphere fill + contact blob shadow** (never static room-baked shadows) so they can be repositioned cleanly:
1. **Floor Grid**: `0.25 m` or `0.50 m` snap, `90°` rotation (`R`), live collision + **walkable-path validation** using the existing renderer-independent navigation grid so doors, stairs, and thresholds (`HOME_RESET_SPEC.md`) can never be blocked.
2. **Wall Anchors**: Auto-align frames, corkboards, shelves, curtains, and swappable window/door styles to wall planes.
3. **Tabletop / Surface Anchors**: Named anchor sockets on tables and counters for mugs, kettle, books, and small plants so tabletop items move with their parent furniture.

### C. Canonical State Ownership & MYGAL Integration
- **State Ownership**: Canonical room customization and placement live in `src/simulation/state.js` (persisted in `mygal.save.v3` under `homeDecor[roomId]`: `{ finishes: { wall, wallpaper, wainscoting, floor, tile, trim }, items: [{ instanceId, catalogId, x, z, rot, swatches }] }`). The Babylon renderer stays strictly read-only and projects this state.
- **In-World Acquisition**: New swatches, wallpapers, rugs, and furniture unlock via **Gift & Thrift Shop** or a home-goods catalog inside **Horizon** on **MaxOS** using wages from part-time shifts and **GigBoard**.
- **Scoped N2/N3 Character Reactions**: Items carry lightweight style tags (`cozy`, `plants`, `warm`, `retro`). Reactions obey existing physical-witness and privacy rules—e.g., **Lumi** notices new plants or a softer rug in person (maintaining her non-digital canon), while **Roxy** or **Mira** only comment after actually visiting the room.

## 3. Recommended Phased Rollout (Respecting Current Gates)

Do not block existing N2/N3, R1–R4, or B2/B3 acceptance gates:
1. **Phase B4-A — Live Swatches & Finishes**: Apply the "Painted Clay & Quiet Wood" baseline to `feat/babylon-home-floor`, then add in-place swatch/pattern switching for walls, floors, rug, fridge, stove, sofa, windows, and doors.
2. **Phase B4-B — Move, Rotate & Place Mode**: Add grid-snapped furniture relocation, tabletop anchors, nav-grid path protection, and buyable catalog items.
3. **Phase B4-C — Full Two-Floor Home & CNE Reactions**: Extend customization to the upstairs bedrooms (`HOME_RESET_SPEC.md`) and hook style tags into scoped N2/N3 character observations.
