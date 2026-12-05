# Babylon live home floor

The first playable slice covers the living room and its integrated kitchenette. The 3D scene is an opt-in game build on the [Babylon feasibility branch](verification/babylon-feasibility.md). It reuses the Gemini living-room assets and adds an indoor bathroom door and an opening in the shadow-only front wall. The existing front threshold, west-side connector and east-side bathroom transition keep their gameplay IDs. The test door positions are specific to this geometry. The rest of the house, including the destination side of the stairs and bathroom door, still uses compatibility room art. The [approved home topology](HOME_RESET_SPEC.md) governs the full rebuild.

## Space and input

The exported room describes its actual floor bounds, furniture colliders, window and camera. The renderer-independent floor adapter describes metric positions, the living and kitchenette zones and interaction approach points. Both zones belong to `apartment_living`. Crossing between wood and tile keeps the same narrative location and NPC scope. Interaction dispatch, positions, active POV, Ink, activity scheduling and persistence stay with the existing game.

The adapter translates between existing canonical coordinates and physical positions. It corrects a blocked entry or loaded position to a nearby clear point and uses the same walkability rules for the player and NPC routing. Keyboard and D-pad movement slide against the physical colliders. A canvas tap projects onto the floor and routes around furniture through the existing navigation grid. The interaction prompt or **E** opens the normal Kitchen modal and operates doors and light switches. The cutaway roof and front wall still participate in the directional shadow map.

## Clock and lights

The renderer draws the read-only world frame with canonical minutes and the two existing light states. Advancing time in the game changes the sun's direction, intensity and color, the window view and the indoor fill. The sample curve wraps at midnight. The room blends Gemini's original window art and Blender Cycles indirect lightmaps across morning, afternoon, dusk and night. The afternoon shares the daylight bake while the direct sunlight continues to move. The bakes contain diffuse indirect light only, with up to five diffuse bounces. The direct sun, independent floor lamp and kitchenette light are live. Without lightmaps, authored ambient colors and intensities still follow the same clock.

The two light switches write canonical world state and autosave. Manual slots round-trip time, position, current story and light state. The renderer owns neither a clock nor a save. Compare builds in separate browser profiles if you serve them at the same origin, since the current slot namespace is shared.

| World quality | Scene resolution | Window lighting |
| --- | --- | --- |
| Low | 320×180 | Localized spotlight approximation |
| Balanced | 480×270 | 512² directional shadow map |
| High | 640×360 | 1024² directional shadow map |

The same lighting clock and available indirect lightmaps apply in all three profiles. The HUD keeps its existing DOM rendering. The settings menu saves the selected profile. A local GLB can be included as a VRoid fixture for Milo. The adapter uses the model's existing rig with a small procedural walk cycle, local lights and a grounding shadow. An absent or failed model uses the existing animated sprite. Other characters use their existing sheets. Include only a self-contained GLB you have permission to use. The uploaded fixture and generated artifacts live outside Git.

## Build and verify locally

Install the root and isolated dependencies with the lockfiles, and install the repository's Python build dependencies plus NumPy. Blender 4.3.2 and Cycles were used for the offline bake.

```sh
npm ci
npm ci --prefix spikes/babylon --ignore-scripts
python tools/generate_assets.py
python tools/export_babylon_room.py tools/modular_3d/build_3d_pixel_modular_room.py dist/babylon-home-floor.json --home-floor
blender --background --threads 8 --python-exit-code 1 --python tools/bake_babylon_home.py -- dist/babylon-home-floor.json dist/babylon-home-bake
python tools/build_canvas_html.py --babylon-floor dist/babylon-home-floor.json --home-lightmaps dist/babylon-home-bake
python tools/smoke_babylon_home.py --baked
```

Pass `--home-vroid /absolute/path/to/model.glb` to the build and `--vroid` to smoke to include and verify a local model. Omit `--home-lightmaps` and `--baked` to exercise the ambient-only developer build. The resulting `dist/mygal-babylon-home.html` opens directly and runs offline. The browser smoke checks the rendered change between times of day and lamp settings, kitchen interaction, blocked movement through a counter, modal input ownership, manual save/reload, the existing garden transition, and touch on an Arabic mobile viewport. Use the [Playwright 1.58 / Chromium 145 workaround](PRE_ALPHA_ACCEPTANCE.md#local-run) if needed.
