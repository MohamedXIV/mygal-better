# v8 build baseline

Source: v8 sync PR #15, exact head 12dc6d955a6001b1a7571614081cea939e84bdd9. This baseline includes build tooling, smoke tests, a missing generated portrait, and Ink grammar repairs for existing choices. No new gameplay or dialogue content was added.

## Build

Use Node 22 and Python 3.12:

```sh
python -m pip install -r requirements-build.txt
npm ci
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

Static validator tests ending tag presence, not narrative reachability. The build compiles Ink for both languages; browser smoke checks compiled runtime loading, the five modular rooms, new game, RTL and autosave with external HTTPS blocked. It is not a full regression suite.

## Known gaps

- Vite 6.4.6 and esbuild 0.25.12 passed npm audit with zero vulnerabilities in CI run 46864272240. Its generated package-lock.json is committed. The integration CI now enforces npm ci and audit.
- The initial local browser was blocked, but GitHub Actions run 46862898451 passed on f41c4f3, including five modular rooms, real EN/AR compilation, RTL, new game, canvas and autosave with external HTTPS blocked.
- Base procedural generator is inherited from main and only covers six base rooms. Audit missing assets/portraits and gameplay behavior after a real CI build.
- Modular generator scripts still contain Gemini environment paths and reference an optional Milo source sheet absent from the archive. The already tracked modular PNGs are sufficient for the modular asset inputs; portable regeneration of that art is separate work.
- Existing state-field and belief-key bugs remain #6, after characterization tests (#5).
- GitHub Actions workflow is installed at `.github/workflows/foundation.yml`; CI must pass on the exact integration PR head before accepting the baseline. Initial legacy state tests are available via npm run test:unit (seven locally passing, three TODOs).
- The integration branch combines #14 documentation with #15 source and #16 build changes, preserving source provenance. Main has not been changed.

## First module extraction

The pure state domain lives in `src/simulation/state.js`: initial state, save migration and period calculation. The legacy runtime imports it as an ES module. `tools/bundle_runtime.mjs` uses the existing locked Vite dependency to emit a single classic script; the Python HTML builder embeds it, so the offline single-file output is preserved. No new dependency or save format. The remaining legacy VM harness injects the actual imported module while direct Node tests cover the pure domain.
