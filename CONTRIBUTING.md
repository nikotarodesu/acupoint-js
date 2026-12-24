# Contributing

Welcome! Open an issue describing a reproducible problem or a real interoperability need. For a nomenclature correction, include the canonical code, current value, proposed value, and a reference that readers can verify. Do not submit copied reference prose, personal health data, patient records, medical advice, or unlicensed illustrations.

1. Fork and check out a branch.
2. Make the smallest relevant change. Data edits belong in `src/data.js`.
3. After a data change, run `npm run generate:data`.
4. Add a regression test where appropriate and run `npm run check`.
5. Open a pull request describing the reason and verification.

The maintainer reviews changes for scope, provenance, correctness and compatibility. Please be respectful and avoid duplicate or speculative data changes.
