# Verification of the first live Babylon home slice

Runtime source tested at `669522549409e6958b59d7d3afc549e10cecc94b`, stacked on the feasibility branch at `b20ecb22df9d448958a34688599329e94769fc35` ([#87](https://github.com/MohamedXIV/mygal-better/pull/87)). See the [floor contract and build commands](../BABYLON_HOME_FLOOR.md).

## Local results

| Check | Result |
| --- | --- |
| Syntax and unit tests | Passed, 252 tests. The eight bilingual authored ending checks remain in the suite. |
| Standard build and Ink validation | Passed, including 48 bilingual knots and eight ending tags. |
| Root and isolated Babylon npm audit | Zero findings in both lockfiles. The isolated lock adds `@babylonjs/loaders@9.37.1` for the optional GLB. |
| Standard browser smoke | Passed in the isolated Playwright 1.58 / Chromium 145 setup, including the ordinary day in EN/AR, both POV handoffs, Chosen Family in EN/AR, mobile controls, and illustration fixture failure/reload. The last source adjustments affect only live-floor connectors and build inputs. |
| B0 compatibility check | Passed offline with an actual WebGL2 canvas, tap movement, and Phone input blocking in the compatibility build. |
| Live floor browser smoke | Passed offline. Keyboard and mouse navigate from the living room to the kitchenette and encounter the counter collider. The normal Kitchen modal blocks movement. In-game Wait changes the rendered light from morning to dusk to night. The physical lamp switch changes the frame, the manual save restores canonical time, position and light state, and the existing front door links both ways. The Arabic RTL mobile viewport runs on Low and opens Kitchen via touch. |
| Fallback probe | Passed with a corrupt GLB fixture and omitted bakes. The room continued to render the existing animated sprite and clock-driven ambient. |

The test HTML includes three 1024² Blender 4.3.2 Cycles bakes and the locally supplied VRoid GLB. Captures include the morning, dusk, night with the lamp on and off, and the Arabic Low-profile kitchen interaction. The HTML has SHA-256 `f62140f2a54348ce0c37c66ae4d449fcb6d3ae974e46ef4e09350e4425dda2c2`. The upload and generated files are outside Git. The Phase B0 and Phaser artifacts can still be built independently.

## Remaining gates

- Test sustained frame time, GPU memory and thermals on representative Android hardware with one and several skinned characters. Cloud Chromium uses SwiftShader. The target is 30 FPS on the representative low-end device.
- Review scale, lighting, the procedural VRoid walk and visual direction with the owner before expanding the home. The GLB has no authored animation clips. This fixture uses rig motion and a contact shadow. Other NPCs retain their sheets.
- Complete the rest of the ground floor, interior stairs, upper floor and the transition to the final architectural footprint. The garden, upstairs and bathroom currently use compatibility art. Rain rendering, optional volumetrics, post-processing and wider prop interaction parity remain follow-up work.
- Preserve official CI, #50 and #77 human acceptance, broader N2/N3 playtesting and the other full ending playthroughs.
