# v8 build baseline

Source: v8 sync PR #15, exact head 12dc6d955a6001b1a7571614081cea939e84bdd9. This change is scoped to build tooling and smoke tests; no simulation or dialogue behavior changed.

## Build

Use Node 22 and Python 3.12:

```sh
python -m pip install -r requirements-build.txt
npm install
npm run check:syntax
npm run build
npm run dev
```

Open the printed local Vite URL with /mygal.html. The standalone output is dist/mygal.html. Local Phaser/inkjs are embedded; external fonts may fall back to system fonts offline. No generated HTML or generated base assets should be committed. The five tracked modular rooms and their PNGs are used directly; missing required layouts or props fail the build rather than silently disappearing.

## Verification

```sh
python -m pip install -r requirements-test.txt
python -m playwright install chromium
npm run test:smoke
```

Static validator tests ending tag presence, not narrative reachability. The browser smoke checks real Ink compilation for both languages, the five modular rooms, new game, RTL and autosave with external HTTPS blocked. It is not a full regression suite.

## Known gaps

- Vite was updated to 6.4.6 after npm audit identified Vite/esbuild advisories; the generated lockfile and final audit remain pending.
- The initial local browser was blocked, but GitHub Actions run 46862898451 passed on f41c4f3, including five modular rooms, real EN/AR compilation, RTL, new game, canvas and autosave with external HTTPS blocked.
- Base procedural generator is inherited from main and only covers six base rooms. Audit missing assets/portraits and gameplay behavior after a real CI build.
- Modular generator scripts still contain Gemini environment paths and reference an optional Milo source sheet absent from the archive. The already tracked modular PNGs are sufficient for the modular asset inputs; portable regeneration of that art is separate work.
- Existing state-field and belief-key bugs remain #6, after characterization tests (#5).
- GitHub Actions workflow is installed at `.github/workflows/foundation.yml`; CI must pass on the exact integration PR head before accepting the baseline. Initial legacy state tests are available via npm run test:unit (seven locally passing, three TODOs).
- The integration branch combines #14 documentation with #15 source and #16 build changes, preserving source provenance. Main has not been changed.
