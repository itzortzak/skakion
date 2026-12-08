# SKAKION — Technical and research documentation, v1.0.0

## Scope and implementation
SKAKION is a bilingual educational chess web application with four pages (Play, Chess Academy, Puzzles, My progress). The implementation uses HTML, CSS and JavaScript without a server-side database. Shared 0x88 rules generate pseudo-legal moves, exclude moves that expose one's king, and compute SAN, position identities and game outcomes. The Stockfish.js 19.0.1 Lite single-threaded WASM engine runs in a dedicated Web Worker through UCI. Five difficulty settings are instructional parameters, not measured Elo ratings. A local fallback provides legal moves when the engine is unavailable. See THIRD_PARTY.md for upstream licensing.

The Academy contains 22 guided lessons in eight units. The bank contains 300 composed positions in nine topics, generated reproducibly from a fixed seed by scripts/generate-puzzles.js. The 130 mate puzzles include complete bounded solution trees (all successful attacker branches and all legal defender branches). Their exact mate distance is checked by the project solver; chess.js independently checks the supplied tree's legal branches and terminal mates. Position composition is not proof of historical reachability. The 101 puzzles with multiple accepted initial solutions permit equivalent responses.

Progress uses versioned localStorage records, with a separate appearance key. Saved games are reconstructed by replaying UCI moves. JSON imports are validated before confirmation; PGN exports contain SAN and results. No account or central learner tracking is implemented. The service worker precaches a content-fingerprinted build with scoped paths, including the Stockfish engine; offline readiness requires a successful initial online visit.

## Reproducibility
The original verified runtime/package baseline is GitHub Actions run 48093260668, commit d71a43afabbfdf73fb3c43818132e500ae2c1b7f. Use the subsequent documentation-inclusive build containing the coauthored citation, and record its actual commit and checksums. The rules engine and curriculum are unchanged. Obtain release-package from the run Artifacts; extract the ZIP and SHA256SUMS.txt. Verify with sha256sum -c SHA256SUMS.txt (Linux) or shasum -a 256 -c SHA256SUMS.txt (macOS). Serve the extracted app with Python HTTP server.

Source build: bash scripts/build-pages.sh; python3 -m http.server 8000 --directory dist. The build downloads pinned upstream Stockfish release files and checks sizes; reproducibility refers to the source version and workflow, not a guarantee of byte-identical ZIP archives across timestamps or environments. Test dependencies are pinned in workflow commands: Playwright 1.51.1, axe-core 4.10.3, chess.js 1.4.0; Node 22 on Ubuntu 24.04.

## Validation
Verified v0.8.0 run 48091383981 and v1.0.0 run 48093260668: rule regression, Stockfish handshake/cancellation, academy, puzzle objectives and trees, local data, bilingual content, independent oracle and real browser tests. Reference suite covers 6,750 positions, 207,999 legal-move comparisons, SAN and 2,147 forced-mate tree nodes. Chromium, Firefox and WebKit pass keyboard, dialog, theme, viewport and persistence tests. The 32 axe checks cover four pages, two languages, four themes. Chromium verifies offline navigation and actual offline WASM Stockfish.

These checks are not a formal proof of all chess rules, complete WCAG 2.2 AA certification, physical device verification or an empirical learning study. The software does not simulate tournament arbitration, timers, touch-move sanctions or all theoretical dead positions. Independent human language review and classroom validation remain open. No DOI or live public deployment is claimed.

Evidence: https://github.com/itzortzak/skakion/actions/runs/48093260668 ; https://github.com/itzortzak/skakion/actions/runs/48091383981 ; QUALITY_ASSURANCE.md. Pedagogical framework, assessment rubric and scholarly references: docs/TEACHER_GUIDE.el.md.
