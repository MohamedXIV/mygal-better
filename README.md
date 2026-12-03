# MYGAL — Different Worlds, Same Couch

An in-development retro 2D life-sim / visual-novel hybrid in Alderbrook, with systemic relationships, secrets, autonomous characters and authored narrative. English and Arabic (RTL).

## Current status — N2 Living Characters

**F0 and N1 accepted.** PR #42 delivered the contextual narrative vertical slice, 111 passing tests, browser checks and owner Dialogue Lab acceptance. N2 expands character voice, activity and repeatable everyday conversations. See [baseline audit](docs/FOUNDATION_AUDIT.md) and [active roadmap](docs/ROADMAP.md).

- Runtime today: JavaScript, Phaser, Ink/inkjs, DOM/CSS and Web Audio.
- Asset/build tooling: Python, Aseprite Lua and, in the v8 pack, Blender scripts.
- Vite serves the built HTML locally; TypeScript modular migration is planned, not yet implemented.
- Pre-pre-alpha: historical development saves may break as the schema evolves; [current save policy](docs/SAVE_POLICY.md).
- Target: local-first, offline-capable, no runtime LLM or backend requirement.

## Development

Use Node 22 and Python 3.12; see [build baseline](docs/BUILD_BASELINE.md).

```sh
python -m pip install -r requirements-build.txt
npm ci
npm run build
npm run test:unit
npm run dev
```

Open the printed Vite URL with /mygal.html. The standalone build is dist/mygal.html. Phaser and inkjs are embedded locally; external fonts have fallback fonts. CI checks EN/AR build-time Ink compilation, startup with external HTTPS blocked, and narrative save/resume.

## Documentation

- [N2 Living Characters](docs/N2_LIVING_CHARACTERS.md)
- [Character Voice Bible](docs/CHARACTER_VOICE_BIBLE.md)
- [Active roadmap and engineering gates](docs/ROADMAP.md)
- [Foundation audit and extraction plan](docs/FOUNDATION_AUDIT.md)
- [Contextual Narrative Engine design](docs/CONTEXTUAL_NARRATIVE_ENGINE.md)
- [Approved digital life, naming, communication and Lumi design](docs/DIGITAL_LIFE_DESIGN.md)
- [Pre-pre-alpha save policy](docs/SAVE_POLICY.md)
- [Agent entry point](AGENTS.md)
- [Repository contribution rules](CONTRIBUTING.md)
- [Historical v2 design](docs/MYGAL_v2_Design_Upgrade_AR.md), [v2 roadmap](docs/ROADMAP_v2.md), [v8 sync note](docs/SYNC_STATUS_v8.md)

GitHub Issues are the authoritative backlog. Old issue numbers in historical documents were planning identifiers, not actual GitHub issue links.

## Layout

- `src/engine_bundle.js`: current legacy monolith; prefer focused domain modules for new systems.
- `story/{en,ar}/mygal.ink`: authored story and choices.
- `tools/`: content validation, build and asset generation.
- `assets/`: source/runtime asset inputs; preserve authored and modular assets.
- `dist/`: generated output, not source of truth.
