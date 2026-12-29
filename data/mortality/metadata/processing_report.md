# WHO processing report

The processing pipeline selects GHE cause 1230 from the source workbooks, converts counts and populations from thousands, and joins available published age-standardized rates. Source and output checksums are recorded in the processed manifest.

Validation checks unique slice keys, expected dimensions, finite nonnegative values and crude-rate consistency. The resulting table has 35,520 rows across 185 countries or areas. Aggregated crude rates use summed deaths and population. Combined age-standardized rates are not formed by averaging countries.

Run `python -m mortality_data.validate` from the project root on a clean output location. Existing reports are protected from overwrite. The build also refuses to replace existing processed outputs.

