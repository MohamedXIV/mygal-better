# R2 story illustration verification

Base candidate is R1-B [PR #81](https://github.com/MohamedXIV/mygal-better/pull/81) at `2e3534b6d5b7fd2ed05b2702197a0702f789cc51`. [Epic #78](https://github.com/MohamedXIV/mygal-better/issues/78) remains open. See the [authoring and persistence contract](../STORY_ILLUSTRATION_SYSTEM.md).

- The unit suite retains the R1-B regressions and traverses all eight endings in both languages. Each path reaches the corresponding illustration hook. Added tests cover catalog validation, ordered playback, duplicate cues, skip and interruptions, active POV and knowledge checks, failed assets, and reload with a real pending Knock reply.
- The browser suite reaches the actual garden and revelation interactions in production with no assets. The marked fixture checks fullscreen and dialogue modes, Arabic controls, touch Continue and Skip, checkpoint restore, conflict prevention, and corrupt-asset recovery. Fixture tests supplement the original gameplay and standalone Dialogue Lab smoke.
- Run `npm run check:syntax`, `npm run test:unit`, `npm run build`, `npm audit --audit-level=moderate`, and `npm run test:smoke` from the checkout. The R2 PR records exact-head command results and the local browser toolchain. The previous cloud workaround uses a local Playwright 1.58 environment with Pillow installed from `requirements-build.txt` and Chromium 145; repository pins and CI are unchanged.

Production illustration slots await authored artwork and owner review. The N2/N3 breadth, integration and owner playtest gates listed in [R1-B verification](r1-b-narrative-reset.md#acceptance-still-open) remain open. Future real-time 3D integration and visual style acceptance will need verification when those tracks are available.
