# Acupoint JS

A small, dependency-free JavaScript toolkit for identifying the 361 standard acupuncture points across 14 meridians. Built for educational software, terminology normalization, accessibility, and data interoperability.

[日本語 README](README.ja.md) · [Data provenance](DATA_SOURCES.md) · [Contributing](CONTRIBUTING.md)

**Not a clinical decision tool.** This package only provides names and identifiers. It does not provide treatment recommendations, point locations, needling instructions, or diagnosis.

## Why use it?

- One consistent canonical code for each of 361 points.
- Resolve aliases such as SJ5 → TE5, LV3 → LR3, and UB23 → BL23.
- Search Japanese names, hiragana/katakana readings, and tone-insensitive Pinyin.
- Deterministic results, frozen data records, TypeScript declarations, and a standalone JSON export.
- No runtime dependencies, no network requests, no API keys.

## Install

From GitHub (Node.js 18+, ESM):

```sh
npm install github:nikotarodesu/acupoint-js
```

The scoped package name is `@nikotarodesu/acupoint-js`. This repository release does not imply that the package has been published to the npm registry.

## Quick start

```js
import {
  getPoint, normalizeCode, lookup, search, listPoints, resolvePoint, resolveCodes
} from '@nikotarodesu/acupoint-js';

normalizeCode('sj-05'); // 'TE5'
getPoint('LI4');
// { code: 'LI4', meridian: 'LI', number: 4,
//   nameJa: '合谷', kana: 'ごうこく', pinyin: 'Hegu' }

lookup('内関');           // exact name, returns [PC6]
search('hé gǔ');          // tone-insensitive, returns LI4 first
search('ゴウコク');        // returns LI4
search('三里', { meridian: 'ST' }); // contains, returns ST36
listPoints({ meridian: 'LU' }).length; // 11
resolvePoint('Futu'); // { status: 'ambiguous', candidates: [LI18, ST32] }
resolvePoint('Futu', { meridian: 'ST' }); // { status: 'match', point: ST32 }
resolveCodes(['SJ5', 'LU12']); // match TE5, not-found
```

## API

| Export | Behavior |
| --- | --- |
| `count` | Total number of points (361) |
| `meridians` | Immutable array of 14 channels with code, English and Japanese names, count and supported aliases |
| `getMeridian(code)` | Channel object or `undefined` |
| `normalizeCode(input)` | Canonical code or `undefined`; supports case, full-width characters, hyphens/spaces before the number and leading zeroes |
| `getPoint(code)` | Immutable record or `undefined`; never guesses an invalid code |
| `lookup(query, options?)` | Exact normalized code/name matches; returns an array because names can be ambiguous |
| `search(query, options?)` | Exact and partial names, channel-code prefixes; exact names first, then code prefixes, name prefixes, substrings. An exact channel code returns that channel; a complete valid point code returns only that point; invalid complete codes return no matches |
| `resolvePoint(query, {meridian}?)` | Exact match, ambiguous candidates or not-found; never silently selects a point |
| `resolveCodes(inputs)` | Validate codes in input order, preserving invalid entries and duplicates |
| `listPoints(options?)` | All or filtered points in canonical channel/number order |

Options: `{meridian?: string, limit?: number}`. Invalid meridian codes or non-integer/out-of-range limits throw. An empty query returns no matches. Arrays returned by functions are independent; records and meridians are frozen.

Name matching normalizes Unicode width, case, whitespace, common separators, kana type, and Latin tone marks; it does **not** translate between languages, Japanese romanization, or arbitrary historical names. Pinyin names are romanized Mandarin, not Japanese romaji.

### Supported channel code aliases

| Canonical | Accepted aliases |
| --- | --- |
| BL | UB |
| KI | KD |
| TE | SJ, TB, TH |
| LR | LV |
| GV | DU |
| CV | REN |

Other canonical codes: LU, LI, ST, SP, HT, SI, PC, GB. Aliases are deliberately limited to avoid silently guessing unfamiliar terminology.

### CLI

```sh
npx --package=github:nikotarodesu/acupoint-js acupoint get SJ5
npx --package=github:nikotarodesu/acupoint-js acupoint search 内関
npx --package=github:nikotarodesu/acupoint-js acupoint list LU
npx --package=github:nikotarodesu/acupoint-js acupoint resolve Futu
npx --package=github:nikotarodesu/acupoint-js acupoint validate SJ5 LI4 LU12
```

Successful commands output JSON. Unknown codes, unresolved/ambiguous exact lookups and batch validation failures yield exit status 1; invalid command arguments yield 2.

### JSON and browser usage

The same records are available without JavaScript functions at [data/acupoints.json](data/acupoints.json). The module works in ESM-aware browsers or bundlers. For a local browser example, run a static HTTP server in the repository (for example, `python3 -m http.server 8000`) and visit `http://localhost:8000/examples/`.

## Integrate with an existing catalog

Instead of replacing your own content, validate identifiers at import boundaries and join records by canonical code. See [integration examples](examples/integration.md) for a migration and matching pattern. Always handle ambiguity explicitly; neither a partial match nor the first candidate is a safe identifier.

## Quality checks

```sh
npm run check
npm run check:package
# Optional, install the pinned development compiler first:
npm ci --prefix scripts/typecheck
npm run check:package -- --types
npm pack
```

The package check installs the actual tarball into a temporary consumer project offline and checks public ESM and JSON exports, declaration file presence, and the installed CLI. With `--types`, it also compiles a strict TypeScript consumer against the installed package using both NodeNext and Bundler module resolution, covering public exports, result discrimination, invalid argument types and immutable records. CI runs the full checks on Node.js 18, 20, 22, and 24. The compiler is isolated in a private development-only tooling directory; neither the distributed package nor a normal GitHub install gains a dependency.

Tests cover all 361 point IDs and their name round trips, channel ranges, Unicode search, aliases, out-of-range inputs, JSON consistency, immutability, and CLI behavior. The source tests and the ordinary package smoke check need no network. The optional compiler check can run offline after `npm ci --prefix scripts/typecheck`. Individual name transcriptions remain open to documented correction; see data provenance.

## Contributing and license

Issues and focused pull requests are welcome, especially independently sourced naming corrections and interoperability use cases. See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under MIT. The upstream educational site is separate; this license does not apply to it.
