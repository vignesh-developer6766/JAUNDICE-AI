# ILPD data dictionary

| Source field | Meaning |
| --- | --- |
| Age | Age in years |
| Gender | Recorded sex category |
| Total_Bilirubin | Total bilirubin |
| Direct_Bilirubin | Direct bilirubin |
| Alkphos | Alkaline phosphatase |
| Sgpt | Alanine aminotransferase |
| Sgot | Aspartate aminotransferase |
| Total_Protiens | Total proteins, as named in source |
| Albumin | Albumin |
| A_G_Ratio | Albumin to globulin ratio |
| Dataset | Source class, 1 liver patient and 2 non-patient |

There are 583 source rows, 13 duplicate rows and four missing ratio values. Measurement units are not encoded in the CSV. The application labels conventional units as provisional. Numeric missing values are handled within training pipelines.

