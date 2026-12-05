# Babylon.js migration experiment — B0 / B1

Owner approved trying a Babylon.js world renderer after the integrated pre-alpha candidate (#85). Base: `bfcdcb4eda5ec9c7701888239024dac38392ccfe`; tested pre-alpha runtime was `47a4689` (248 tests). This is not approval to remove Phaser, rewrite the simulation or merge the existing stack.

## Boundaries and cost

The current world host has a concentrated Phaser scene in src/engine_bundle.js; DOM already owns HUD, VN, illustration presentation, Phone and MaxOS. The existing Canvas fallback uses shared navigation, NPC AI, room transitions, interaction dispatch and the canonical clock/save state. Reuse that host for an opt-in Babylon surface. No separate narrative state, no new save schema, no backend.

- B0 — Babylon compatibility host: render original baked backdrops and animated, alpha-tested meshes at existing logical positions. Retain the fallback loop, d-pad, mouse target, story interactions and canonical state. This is an integration check, not new house geometry. No Phaser script in the experimental HTML. Normal production build remains Phaser. No implicit fallback after Babylon failure.
- B1 — actual live 3D visual lab: reuse the unchanged original Gemini geometry factory and UV textures. Split the back wall around the original window aperture. Explicit camera-invisible roof/front wall shadow casters, lit character plane, contact shadow and low-resolution nearest sampling. Low uses a localized window spotlight instead of a full shadow map. Balanced/High use sun shadows and can toggle the hidden blockers. The original window pane is visible but is not a shadow caster. Lamp has no own shadow map. Materials, normal approximation, shadows and grading need visual verification; no claim of visual parity yet.
- B2 — after both experiments work, define renderer-independent world scene/zone IDs, physical positions, connectors, collision and interaction anchors. Build the approved house as connected floors: stairs west, main bathroom northeast below upstairs bathroom, kitchenette south/southeast, living open, garden. Preserve private room access, clock/presence and room semantics. Do not use old Gemini room positions as canonical geometry.
- B3 — implement new Babylon host with live floor scenes, lit sprites, real picking, transitions, input and tested mobile profiles. Carry all gameplay tests forward. Keep baked path for weak devices and comparison until owner acceptance.
- R3 — separate DOM UX redesign (HUD, dialogue, Phone, MaxOS). R4 — integration, mobile hardware, remaining #50/#77 human acceptance and ending runs. Do not lose #78 or original roadmap. Restore CI billing and verify before any production merge.

## Experimental build

The root dependency lock remains unchanged. Install the separately locked Babylon 9.37.1 runtime before building the experiment.
```sh
npm ci
python -m pip install -r requirements-build.txt numpy
npm ci --prefix spikes/babylon --ignore-scripts
python tools/build_babylon_experiment.py
```

- dist/mygal-babylon.html: actual game with Babylon compatibility surface, no Phaser runtime, embedded assets and Ink. Existing DOM, baked room compatibility and existing interaction rules retained. Start a fresh slot, or use a separate browser profile to protect pre-alpha saves because this experimental host shares current storage keys. Verify explicit Babylon badge and window.Phaser absent.
- dist/mygal-babylon-room.html: independent actual live room lab; touch/WASD, day/night/lamp, hidden blockers, Low 320x180 / Balanced 480x270 / High 640x360. Compare blocker toggle on Balanced/High. Measure actual device frame intervals over sustained play, shader compilation errors and visual quality.
- npm run build: unchanged Phaser production artifact dist/mygal.html.

## Feasibility result

The compatibility host and one real-time Gemini living room now run offline in Chromium 145 on WebGL2. The [feasibility record](verification/babylon-feasibility.md) covers issues found during first render, the tested gameplay paths, visual evidence, and the software-rendered timing samples. The [first playable home slice](BABYLON_HOME_FLOOR.md) now connects the living and kitchenette zones inside the actual game. Real Android measurements and owner review are the gates before expanding the live world. The existing Phaser reference, canonical story, home and gameplay work remain available in the stack.
