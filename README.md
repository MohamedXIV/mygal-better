# MYGAL — Different Worlds, Same Couch

An in-development retro 2D life-sim / visual-novel hybrid in Alderbrook, with systemic relationships, secrets, autonomous characters and authored narrative. English and Arabic (RTL).

## Current status — Foundation first

**The GitHub checkout and the supplied v8 source pack are not yet equivalent.** A commit labelled v8 is not proof of source parity. See [baseline audit](docs/FOUNDATION_AUDIT.md) and [active roadmap](docs/ROADMAP.md).

- Runtime today: JavaScript, Phaser, Ink/inkjs, DOM/CSS and Web Audio.
- Asset/build tooling: Python, Aseprite Lua and, in the v8 pack, Blender scripts.
- TypeScript and Vite are declared dependencies; modular TS migration and a working Vite entry are not yet established.
- Target: local-first, offline-capable, no runtime LLM or backend requirement.

## Development

Follow [foundation issue #3](https://github.com/MohamedXIV/mygal-better/issues/3) before changing gameplay. The existing build scripts are historical entry points, not a verified clean-checkout workflow:

```sh
npm install
npm run assets:generate
npm run validate:content
npm run build:single
```

The current builder and Vite workflow need reconciliation and validation (issue #4). Do not assume the generated HTML is fully offline: existing builders reference CDN runtimes.

## Documentation

- [Active roadmap and engineering gates](docs/ROADMAP.md)
- [Foundation audit and extraction plan](docs/FOUNDATION_AUDIT.md)
- [Contextual Narrative Engine design](docs/CONTEXTUAL_NARRATIVE_ENGINE.md)
- [Repository contribution rules](CONTRIBUTING.md)
- [Historical v2 design](docs/MYGAL_v2_Design_Upgrade_AR.md), [v2 roadmap](docs/ROADMAP_v2.md), [v8 sync note](docs/SYNC_STATUS_v8.md)

GitHub Issues are the authoritative backlog. Old issue numbers in historical documents were planning identifiers, not actual GitHub issue links.

## Layout

- `src/engine_bundle.js`: current legacy monolith; do not extend it with new systems before F0.
- `story/{en,ar}/mygal.ink`: authored story and choices.
- `tools/`: content validation, build and asset generation.
- `assets/`: source/runtime asset inputs; preserve authored and modular assets.
- `dist/`: generated output, not source of truth.
