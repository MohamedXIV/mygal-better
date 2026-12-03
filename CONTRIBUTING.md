# Contributing to MYGAL

Start with [AGENTS.md](AGENTS.md), the [active roadmap](docs/ROADMAP.md) and a real GitHub issue. Read the [approved digital-life design](docs/DIGITAL_LIFE_DESIGN.md) before modifying computers, communications or Lumi. F0 precedes new features.

- Work in a focused branch and PR; never overwrite main or import a zip directly into main.
- Preserve original source assets, Ink content, EN/AR parity and current-schema save/load. See [pre-pre-alpha save policy](docs/SAVE_POLICY.md): historical compatibility is optional. Do not commit generated HTML, local caches, secrets or dependency directories.
- Inspect actual source, not sync-status descriptions. Record baseline head, build/test commands and actual results in PRs. Mark unrun checks explicitly.
- Keep changes small and cohesive; mechanical refactors and behavior changes should be independently reviewable.
- Data-driven config over magic numbers; pure simulation functions separate from Phaser/DOM/storage; deterministic seeds for simulation and replay.
- Avoid adding a framework or dependency without a concrete need. Keep Ink for authored narrative; do not introduce a runtime LLM.
- Do not run historical issue creation or sync scripts without reviewing their behavior; real issue numbers differ from old planning IDs.
- A feature is not complete merely because a sync note says implemented. Require evidence, and preserve known limitations in the issue/PR.
