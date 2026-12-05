# Story illustration system

Ink owns narrative order. The illustration player owns presentation time and exposes image loading, display, exit and cancellation operations to its host. The current host is the existing VN overlay, which sits above the world. It works with the same Ink and save state whether the world beneath it uses baked backgrounds or real-time 3D.

## Authoring a cue

Add a stable, lowercase hyphenated ID to `src/narrative/illustration-catalog.json`. Use the same ID in both Ink languages.

```json
"private-revelation": {
  "knot": "a1_4_private_reveal",
  "mode": "dialogue",
  "knowledge": "knows_alien"
}
```

```ink
# speaker:lumi_light # expr:flicker # effect:set_belief:milo:knows_alien:true # illustration:private-revelation
I'm not from Earth.
```

Place the cue on the existing metadata line immediately before its prose. Each catalog ID must appear once per locale, in its specified knot and at the same narrative boundary. The compiler checks catalog fields, IDs, knot ownership, cue order and placement relative to gameplay effect tags. Place sensitive images on or after the line that grants the relevant knowledge. The example shows the boundary shape. The full authored line has additional tags and text.

| Field | Contract |
| --- | --- |
| `knot` | Ink knot containing the cue. |
| `scene` | Outer Ink session that owns the cue. Defaults to `knot`. Ending diverts declare `a4_2_decision_about_truth` as their outer scene. |
| `mode` | `dialogue` plays behind one dialogue line. `fullscreen` hides that line until the illustration closes. |
| `pov` | `milo` (default) or `mira`. The actual active POV must match. |
| `knowledge` | Optional `knows_alien` gate reads the active POV's authored belief. The default allows only the POV check. Asset authors must keep an ungated image within what that character already knows. |
| `entryMs`, `exitMs`, `minimumMs` | Milliseconds, integers from 0 to 10,000. Defaults are 180, 150 and 450. Zero disables the corresponding transition or minimum hold. Reduced-motion preference removes the fades. |
| `skippable` | Defaults to true. Skip closes the image alone and may interrupt the minimum hold. |

The build embeds the optional asset at `assets/story_illustrations/<id>.webp`. Use still WebP files sized for the intended viewport and composed for a contained, uncropped view. Assets and fixture references load from embedded data URIs. Leave any identities, clues or decisions needed for comprehension in the Ink text. The illustration is supplementary.

## Playback and persistence

1. The VN validates the entire Ink tag batch, applies existing gameplay effects in order, then offers the cue to the illustration player. The player checks the outer scene, POV and required belief before requesting artwork. It records each eligible cue once per Ink session.
2. An absent asset leaves the ordinary VN line intact. If an embedded image cannot decode or does not load within 1.5 seconds, the view clears it and releases the line. A denied cue is never shown. A late result from an interrupted cue cannot open artwork in a different scene.
3. Fullscreen artwork needs a manual Continue or Skip. Both return to the same line. Dialogue artwork stays behind its line, then fades out before the VN advances. Skip leaves that line in place. During loading, the minimum hold or exit, input cannot advance Ink. The existing VN owns world pause and choices. The illustration player uses real time for presentation and never advances simulation time or delivers replies.
4. The v4 save envelope keeps consumed cue IDs and the optional active cue beside the Ink cursor and presented line. Reload rechecks eligibility and asset availability, displays the saved line without applying tags, and restarts the presentation minimum for a still-active cue. A dismissed cue reloads as dismissed, including a save taken during fade-out. No wall-clock timestamp or renderer object is saved. Older scene envelopes can lack the optional illustration field. Pre-R2 active Ink cursors still follow the existing exact content revision check, so finish that scene on its original build or load an earlier between-scene slot.

The DOM uses tap-friendly Continue and Skip controls and the existing VN keyboard input. EN/AR share cue IDs, while the host localizes the controls and inherits RTL. Closing or replacing a scene resets all view work and invalidates outstanding asset and exit callbacks.

## Developer fixture

After a normal build, run `python3 tools/build_canvas_html.py --illustration-fixtures` to create `dist/mygal-illustration-fixture.html` separately. It uses existing baked images as visibly labeled test fixtures for the garden and revelation and embeds a broken Act IV image to exercise fallback. The browser smoke builds and exercises this page along with the normal game and standalone Dialogue Lab. The production build has no artwork placeholders.
