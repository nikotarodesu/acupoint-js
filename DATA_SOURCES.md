# Data provenance and scope

This independent project exposes factual identifiers and names, not an acupuncture practice guide.

## Source and extraction

The 361 records were derived on 2026-12-24 from the maintainer's existing public Japanese educational catalog [HARITARO](https://www.haritaro.jp/) ([repository](https://github.com/nikotarodesu/haritaro-oriental-medicine)):

| File | Git blob SHA |
| --- | --- |
| `src/data/acupointLookup.ts` | `f8e30a693dfb5fec134ee25f21dc8d236e809456` |
| `src/data/tsubo/directoryRows.ts` | `cf5cd73cc1f894999a711d21c994ee46f9efc45c` |

Only the standardized alphanumeric identifier, Japanese written name, Japanese kana reading, and romanized Mandarin name were retained. The records were sorted into the 14-channel catalog and the point number was derived from the code. None of the location prose, medical claims, indications, procedural information, images, treatment methods, or clinical notes were copied.

The coding convention and count are documented in the World Health Organization's *Standard Acupuncture Nomenclature, Part I (revised edition, 1991)*: [reference](https://iris.who.int/handle/10665/207635). The reference establishes nomenclature context only; this is not an official WHO dataset, publication, endorsement, or transcription of WHO explanatory text.

The source's Japanese readings and romanized names may differ from other conventions. All records have passed structural, count, and lookup tests, but the individual linguistic values have not been independently audited against multiple authoritative editions. Please report corrections with a citation, not copyrighted passages.

Common alternative codes are accepted as convenience mappings, not declared to be official WHO codes. The complete set is documented in the API reference.

## Licensing

The MIT license applies to this project's original software, documentation and original dataset organization, to the extent the maintainer has rights to grant them. Standard names and identifiers are factual nomenclature; no third-party texts, diagrams or proprietary content are licensed by this project. External reference material remains subject to its own terms.
