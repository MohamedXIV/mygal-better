> **Historical sync report, not verified GitHub parity.** Audit on 2026-12-02 found the supplied archive and main differ materially. Do not execute the blind unzip/commit/push instructions below; follow issue #3 and [FOUNDATION_AUDIT.md](FOUNDATION_AUDIT.md).

# MYGAL v8 Sync Status (OrionOS 6.0 Diegetic Virtual PC, DialogueAI v1, Alderbrook Lore, Part-Time Shifts & 5 Modular 3D Rooms)

## What's Included in v8
1. **5 Complete 3D-to-Pixel Modular Dollhouse Rooms**:
   - `apartment_living` (v5), `apartment_bedroom` (v2), `cafe`, `fast_food_diner`, `corner_mart` — exact 3D tangent-space `_n.png` normals, Phaser 4 `Light2D` dynamic lighting, Day/Dusk/Night skyline windows, widened behind-counter clerk walkways, and carryables (`[F]`).
2. **Real Digital Clock, Venue Hours & Interactive Town Map**:
   - Minute-level clock (`08:30 AM`), opening/closing hours (`cafe` 7AM–8PM, `fast_food_diner` 11AM–11PM, `gift_shop` 10AM–8PM, `corner_mart` **24/7 Day/Night shifts**), Smart Wait closing guardrails, and interactive **Alderbrook** SVG town map with live NPC presence, story markers, job badges, and walking times (`5–20m`).
3. **Unified Character Framework (`CharacterSystem`) + Canonical 3D Heights + Aseprite Clerks**:
   - Composition registry calibrated to `03_CHARACTER_BIBLE.md` (`Milo 188cm`, `Luca 187cm`, `Marco 181cm`, `Sam 179cm`, `Roxy 171cm`, `Nadia 168cm`, `Lumi Fire 168cm`, `Mira 164cm`, `Hana 161cm`, `Lumi Light 155cm`), universal non-Arabized names, separated `worldSprite` & `portrait` with smart fallback.
   - 4 Aseprite CLI shopkeepers (`Nadia`, `Marco`, `Hana`, `Sam`) with 6-frame Idle/Blink/Walk sheets, living behind-counter routines, and customer-greeting awareness.
4. **Part-Time Shifts (`JOB_DEFS`)**:
   - Apply at Café, Diner, or Corner Mini-Mart; choose **Visit as Customer** vs **Work a Shift** directly from the Town Map; play themed 5-order mini-games (`+$8` Night Shift bonus at 24h Mini-Mart) with Paycheck summary & affinity gains.
5. **OrionOS 6.0 Full-Screen Diegetic Virtual Computer**:
   - Authentic circa-2006 tactile chrome inside an `ORION TRINITRON-17` bezel with green power LED & scanlines, `OrionBIOS v2.64` POST boot sequence, Virtual Kernel tracking `PID`, `CPU%`, `RAM (512 MB -> 1024 MB upgradeable)`, persistent `C:/` filesystem, draggable/minimizable windows with custom pixel-art SVG icons, classic menu/status bars, `Start` menu, `Taskbar`, `System Tray`, and 7 apps (`My Computer`, `Voyager 6.0`, `Pulse Messenger`, `Orion Mail`, `Task Manager` with CRT oscilloscope, `Notepad`, `Control Panel`).
6. **Alderbrook World Lore + DialogueAI v1 + Hybrid Story Director**:
   - Town name **Alderbrook**, daily weather cycle, **The Alderbrook Chronicle** newspaper (Notes + Voyager 2006 portal), 3 TV channels, main-cast free chat (`Lumi Light/Fire`, `Roxy`, `Mira`, `Luca`), and Hybrid Story Director overview.

## Open Architecture Roadmap (For External Agent Review)
- `DialogueAI v2`: Multi-turn back-and-forth conversations with player reply tones, tag-based `Context Scorer` & event memory callbacks, unified with `Pulse Messenger` & Phone, plus active `Hybrid Story Director` dynamic scene triggers.
- Layered Character Creator (body, skin, chin, eyes, hair, outfits) for Milo's work uniforms and roaming town customers.
- Remaining 3D-to-pixel modular rooms (`gift_shop`, `apartment_hall`, `campus_courtyard`, `park`).

## Full Backup & Large Source/Binary Pack (`mygal_repo_sync_pack_v8.zip`)
Saved in Google Drive (`MYGAL Game Art`) with all 253 files (`src/engine_bundle.js`, `.ink` scripts, `tools/build_canvas_html.py`, all 5 3D-to-pixel room generators, Aseprite `.aseprite`/`.lua` character sources, PNG/normal maps, and `dist/mygal.html`).

## One-Command Local Sync to GitHub
```bash
unzip -o mygal_repo_sync_pack_v8.zip -d .
git add .
git commit -m "feat: sync MYGAL v8 (OrionOS 6.0 virtual PC, DialogueAI v1, Alderbrook lore, part-time shifts, 5 3D rooms)"
git push origin main
```
