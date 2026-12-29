# ILPD data dictionary

The downloaded CSV has no header. Fields appear in this order.

| Position | Project field | Meaning | Type |
| --- | --- | --- | --- |
| 1 | age | Age | Numeric |
| 2 | gender | Dataset gender category, Male or Female | Text |
| 3 | total_bilirubin | Total bilirubin | Numeric |
| 4 | direct_bilirubin | Direct bilirubin | Numeric |
| 5 | alkaline_phosphatase | Alkaline phosphatase | Numeric |
| 6 | alt | SGPT / ALT | Numeric |
| 7 | ast | SGOT / AST | Numeric |
| 8 | total_proteins | Total proteins | Numeric |
| 9 | albumin | Albumin | Numeric |
| 10 | albumin_globulin_ratio | Albumin/globulin ratio | Numeric, may be missing |
| 11 | target | 1 liver patient, 2 non-liver patient | Integer category |

The CSV does not encode measurement units. Confirm units against source documentation before exposing a clinical input workflow. These fields do not establish clinical reference ranges.
