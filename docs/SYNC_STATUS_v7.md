# MYGAL v7 Sync Status (Clock, Town Map, Unified Character System, Aseprite Clerks, DialogueAI & Part-Time Shifts)

## Major Upgrades in v7
1. **Real Digital Clock & Venue Opening/Closing Hours**: Live minute clock (`08:30 AM`), automatic Day/Dusk/Night lighting & skyline transitions, venue hours (`cafe` 7AM–8PM, `fast_food_diner` 11AM–11PM, `gift_shop` 10AM–8PM, `corner_mart` **24/7 Day/Night shifts**), and Smart Wait closing-time guardrails.
2. **Interactive Neighborhood Town Map + Travel Time**: Clickable neighborhood SVG map showing open/closed status, live NPC presence, story markers (`★`), part-time job badges (`💼`), and distance-based walking times (`5–20 min`).
3. **Unified Character Framework (`CharacterSystem`) + Canonical 3D Heights**: Composition-based registry for all 10 character forms calibrated to `03_CHARACTER_BIBLE.md` (`Milo 188cm`, `Luca 187cm`, `Marco 181cm`, `Sam 179cm`, `Roxy 171cm`, `Nadia 168cm`, `Lumi Fire 168cm`, `Mira 164cm`, `Hana 161cm`, `Lumi Light 155cm`), universal non-Arabized names, separated `worldSprite` & `portrait` assets with smart fallback.
4. **Aseprite CLI Secondary Cast + Living Routines + Local DialogueAI**: 4 shopkeepers (`Nadia`, `Marco`, `Hana`, `Sam`) authored via real Aseprite CLI (`.aseprite` -> 6-frame Idle/Blink/Walk sheets + `_n.png` normals + 64×64 portraits), widened behind-counter walkways, autonomous work routines with customer-greeting awareness, and bilingual contextual `DialogueAI` with Regular/Friend discounts & daily treats.
5. **Part-Time Shifts System (`JOB_DEFS`)**: Apply at Café, Diner, or Corner Mini-Mart; choose **Visit as Customer** vs **Work a Shift** directly from the Town Map; play themed 5-order mini-games (plus `+$8` Night Shift bonus at 24h Mini-Mart) with Paycheck summary & manager affinity rewards.

## Full Backup & Large Binary/Source Pack (`mygal_repo_sync_pack_v7.zip`)
Saved in Google Drive (`MYGAL Game Art`) with all 253 files (`src/engine_bundle.js`, `.ink` scripts, `tools/build_canvas_html.py`, all 5 3D-to-pixel room generators, Aseprite `.aseprite`/`.lua` character sources, PNG/normal maps, and `dist/mygal.html`).

## One-Command Local Sync to GitHub
```bash
unzip -o mygal_repo_sync_pack_v7.zip -d .
git add .
git commit -m "feat: sync MYGAL v7 (clock, town map, unified characters, Aseprite clerks, DialogueAI, part-time shifts)"
git push origin main
```
