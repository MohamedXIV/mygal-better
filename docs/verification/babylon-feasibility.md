# Babylon.js feasibility — B0 integration and one B1 room

Runtime, test and asset inputs for the two tested builds are from `8c37aa7014c71219d47981f67b7b62f17e02a456`. This record is a documentation-only follow-up. The scope of this pass is a decision before replacing the world. The verified branch starts from [PR #86](https://github.com/MohamedXIV/mygal-better/pull/86) at `12bfcd197f42f5ae891ab5aea53820fea0baa3ac` over stable Phaser reference [#85](https://github.com/MohamedXIV/mygal-better/pull/85) at `bfcdcb4eda5ec9c7701888239024dac38392ccfe`. The N2, N3 and reset acceptance gates remain open. The larger world, home architecture, art pipeline and R3 plans are still tracked in the migration roadmap.

## Decision

Proceed with Babylon for one connected live floor, while keeping the Phaser build available. The library already renders both the actual game compatibility host and a room from the original Gemini geometry. The compatibility host establishes reuse of the game logic. It still uses baked backgrounds and the Canvas fallback movement loop. The live room establishes reuse of the art source and real depth and lighting. It has no game progression or location transitions.

The remaining cost is the live-world integration: convert screen-space movement and interaction anchors into world positions, connect room zones without bypassing privacy, and carry the existing saves and interaction lifecycle to the live host. The 3D room's cast uses one Milo test sheet. World rendering is still active behind the game overlays. It does not establish character quality for every animation, room or member of the cast. NPC behavior, pauses, and the rest of the game must be retested on the live host. Requiring Phaser feature parity before retiring the reference also leaves clerk visuals and secondary interactions as open work.

## What the first renders exposed

- The first actual B0 frame was black. Unlit StandardMaterial needed the baked artwork to contribute emission. The fixed host preserves the original camera space and uses the shared, read-only world frame. The experimental output has WebGL2 and no Phaser global.
- Milo drew a solid black plane and the glazing was black in B1. Diffuse alpha now reaches the alpha test, and the unlit glazing retains its atlas colors by day and tint at night. The floor anchor is computed from the visible feet in each animation frame. Furniture occlusion and the contact shadow use depth and geometry in the same scene.
- Hiding the roof from the camera alone was insufficient as proof. The room test keeps the camera fixed and compares actual pixels with the hidden shadow casters enabled and disabled. Lighting changes are visible, especially on the top and side of the kitchen cabinets. The low profile uses localized daylight with zero dynamic shadows.
- Importing the complete Babylon barrel did not finish the compatibility bundle in 92 seconds and used about 2.3 GB resident memory before the attempt was stopped. Targeted ES-module imports produced both standalone builds. The isolated npm lock pins the verified 9.37.1 package. No root lock or CI edits were required.

## Reproduction and evidence

Run with Node 22 and Python 3.12. NumPy is used by the offline exporter and Pillow is pinned by the original build.

```sh
npm ci
npm ci --prefix spikes/babylon --ignore-scripts
python -m pip install -r requirements-build.txt numpy
python tools/build_babylon_experiment.py
python tools/smoke_babylon.py
```

Use the existing isolated [Playwright 1.58 / Chromium 145 setup](PRE_ALPHA_ACCEPTANCE.md#local-run) for the Cloud test if the repository-pinned browser crashes. Smoke writes real PNGs to `dist/babylon-evidence` unless `--evidence-dir` is passed. The two HTML files open directly and embed their assets. Test the compatibility game in a separate browser profile if both builds are served from the same origin. The experiment shares the pre-alpha save namespace.

- The compatibility game is 3,919,981 bytes versus 3,811,984 for the standard Phaser build. The live room is 2,081,385 bytes. Both experimental files booted from `file://`. Smoke reached the garden and private revelation, played the Act II day in both languages, verified Phone and Knock, used MaxOS and manual saves with touch, and reached Chosen Family as well as both POV handoffs in English. Browser viewports were 360×740 and 740×360 for the touch checks. A coordinate-based tap moved Milo in the real game and movement stayed blocked with Phone open.
- Room evidence uses the same 27 source groups and 132 deduplicated textures as the original export. The room contains 1,938 exported triangles, including the aperture geometry and occluders. Captures show real daylight, roof shadow change, night lighting and Milo partly hidden behind the television. The original baked comparison is generated with Gemini's source geometry and software rasterizer.
- Locked installation and syntax passed. All 250 unit tests passed, comprising 248 pre-alpha regressions and the two renderer-frame tests. Root and isolated npm audits reported zero vulnerabilities. The regular build passed static validation of 48 bilingual Ink knots and eight ending tags.

One stationary four-second sample per profile on Cloud Chromium 145 with SwiftShader. These are CPU-backed browser frame intervals, not GPU timing or Android results.

| Profile | Internal size | Shadow map | Draw calls | FPS | p95 interval |
| --- | --- | --- | --- | --- | --- |
| Low | 320×180 | Off | 4 | 59.0 | 16.7 ms |
| Balanced | 480×270 | 512² | 7 | 58.5 | 16.7 ms |
| High | 640×360 | 1024² | 7 | 29.8 | 50.0 ms |

The renderer selection remains experimental. These results do not measure multiple live rooms, representative device memory, thermals or pause/background efficiency. The older Chromium 134 smoke crashed on navigation. The existing translation, privacy, relationship and ordinary-day acceptance gates remain tracked. The full standard Phaser smoke suite passed using the isolated Playwright 1.58 / Chromium 145 setup, including the marked illustration fixtures.

## Next gate before a wider migration

1. Try the live room on representative low-end and mid-range Android devices. Measure warm frame timing, thermal stability, battery use and WebGL context recovery across several minutes and repeated transitions. Targets remain 30 FPS low and 60 FPS on capable mid-range hardware. A software-browser run cannot establish them.
2. Review the daytime, low-tier, behind-furniture and lamp-lit frames against the original Gemini source. Approve scale, grounding and indoor lighting. The warmer lamp and softer daylight here are a test configuration.
3. Build and verify one connected floor slice with renderer-independent room/zone ownership, real wall and door collisions, touch interaction, and shared Ink/time/save contracts. Keep the same playable scene as a regression and switch to the next floor only when it works on target hardware.
