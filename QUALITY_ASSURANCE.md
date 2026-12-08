# SKAKION — Quality assurance / Ποιοτικός έλεγχος

## v0.8.0 — scope

The release gate includes the existing rule, Stockfish, academy, puzzle, progress, translation, browser and accessibility suites, plus an independent reference suite using chess.js 1.4.0 (development-only dependency). The 22 lessons and 300 composed puzzle positions retain their identifiers and solution data.

## Verified baseline

[CI run 48090095637](https://github.com/itzortzak/skakion/actions/runs/48090095637) completed successfully: 6,750 compared positions, 207,999 legal-move comparisons, deterministic sample of 64 games, SAN checks and educational positions; Chromium, Firefox and WebKit; 32 automated axe combinations; and actual offline Stockfish. Earlier Firefox failure (run 48086049287) was addressed by waiting for the puzzle selector to initialize.

## v0.8.0 changes and acceptance gates

- FEN counter/rank validation, pinned en passant, castling through attacked squares, repetition and 50/75-move cases.
- Claims by explicitly announced UCI move, based on FIDE Laws of Chess (effective 1 January 2023), articles 9.2.1 and 9.3; see https://handbook.fide.com/chapter/E012023. Accepted claims do not execute the announced move. Existing v1 backup schema retained, with the announced move validated against the replayed position.
- Independent traversal of the supplied mate trees, checking legal moves, all defender branches and terminal checkmate against chess.js; exact mate distance and completeness of winning attacker branches remain checked by the project solver.
- More restrictive backup validation, invalid-claim rejection, keyboard focus and accessible draw-dialog errors.
- CI tests both language versions and all four themes; curriculum data remain unchanged.

## Pedagogical interpretation and limitations

The Academy's prescribed moves are guided examples rather than claims of unique optimal play. Puzzle levels are instructional categories, not empirically calibrated Elo ratings. The composed positions have verified legal solutions, but no proof of historical reachability for every position. Automated linguistic coverage is not equivalent to independent human proofreading or classroom validation.

The game handles common insufficient-material cases, not every theoretically dead position. It does not simulate tournament arbitration, clocks, touch-move or sanctions for incorrect claims. The axe suite is not certification of WCAG 2.2 AA; real assistive technology and physical-device testing remain open. Local-only storage and its existing multi-tab limitations remain. Native mobile apps, public release/deployment verification, software licensing of the project and Zenodo deposition are separate tasks.

The complete current CI result, rather than a static assertion in this document, is the authoritative acceptance gate: https://github.com/itzortzak/skakion/actions.
