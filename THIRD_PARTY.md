# Third-party notices / Άδειες τρίτων

SKAKION communicates with an independent, unmodified Stockfish.js engine through the UCI text protocol in a dedicated Web Worker.

- Stockfish.js 19.0.1, lite single-threaded WebAssembly, by Nathan Rugg, Chess.com and Stockfish contributors.
- License: GNU GPL version 3. Full license: https://github.com/nmrugg/stockfish.js/blob/v19.0.1/Copying.txt
- Exact upstream release and binary downloads: https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.1
- Corresponding source, including browser port and build scripts: https://github.com/nmrugg/stockfish.js/tree/v19.0.1
- Source archive: https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.1.tar.gz
- Upstream build instructions: https://github.com/nmrugg/stockfish.js/blob/v19.0.1/README.md

The build downloads the two unmodified official release artifacts, the license and corresponding source archive. The upstream build documentation identifies the neural network resources used by the lite build. Build with the upstream single-threaded lite target. No license for the SKAKION application itself is selected yet; the Stockfish engine remains GPL-3.0.

In a deployed build, the files are under `engine/` (including `Copying.txt` and `stockfish.js-v19.0.1-source.tar.gz`).
