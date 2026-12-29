# ILPD quality report

Validation ran on the UCI CSV snapshot documented in `dataset_documentation.md`. Machine-readable results are in `ml/reports/ilpd_validation.json`.

| Check | Observed | Brief expectation |
| --- | ---: | ---: |
| Records | 583 | 583 |
| Liver-patient records | 416 | 416 |
| Non-patient records | 167 | 167 |
| Duplicate rows | 13 | 13 |
| Unique rows | 570 | 570 |
| Unique liver-patient rows | 406 | 406 |
| Unique non-patient rows | 164 | 164 |
| Missing ratio values | 4 | Not specified |
| Invalid field or row errors | 0 | Not specified |

Duplicates are compared across all 11 fields after trimming and normalizing numeric values. Missing values remain in the raw file. These counts match the supplied brief, whose paper details remain unverified.

Reproduce with `node ml/src/data/validate.mjs`. Run validator tests with `node --test ml/tests/validate.test.mjs`. The validator checks the expected unquoted UCI CSV format and does not print individual records.
