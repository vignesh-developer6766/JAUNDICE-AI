# Population mortality analytics

## Source and scope

The module uses WHO Global Health Estimates 2023, specifically the country death tables and published age-standardized rates. WHO recommends the citation *Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000-2023. Geneva, World Health Organization; 2026.*

- [WHO source tables and methods](https://www.who.int/data/gho/data/themes/mortality-and-global-health-estimates/ghe-leading-causes-of-death/)
- [WHO dataset terms](https://data.who.int/about/data/terms-and-conditions)
- Retrieved 2026-12-28. Source workbook checksums are in `mortality_data/processed/manifest.json`.

The selected cause is **Cirrhosis of the liver**, GHE code 1230. It includes the WHO subcauses under that code. It does not represent all liver disease, jaundice, liver cancer or all hepatitis deaths. Estimates cover 185 countries or areas and years 2000, 2010, 2015, 2019–2023. The dashboard's combined totals cover these available locations.

WHO provides estimated deaths in thousands. The conversion multiplies deaths and population by 1,000. Crude rates are deaths divided by population times 100,000. Age-standardized rates come directly from the WHO table and are available for all-age country slices. Combined age-standardized rates are not calculated by averaging countries. Counts are estimates and may be fractional before display rounding.

The source tables do not provide incident cases in this module. No case counts are inferred from deaths. The estimates have uncertainty, and WHO notes that the 2000–2023 series is not comparable with earlier WHO releases. Follow the source terms and attribution requirements when reusing the data. WHO does not endorse this application.

## Processing and verification

`mortality_data/build.py` extracts cause 1230 from the WHO workbooks into `mortality_data/processed/cirrhosis.csv`. Each row represents one year, country, age group and sex. The dataset contains 35,520 rows. The quality report checks unique keys, dimensions, nonnegative finite values and crude-rate consistency.

To reproduce from the project root, install `mortality_data/requirements.txt` in the project environment, then run `python -m mortality_data.download`, `python -m mortality_data.build` and `python -m mortality_data.validate`. Preserve existing processed outputs before rebuilding. Downloads retain existing files and the build refuses to overwrite processed files.

## API and dashboard

The Population view supports year, country, age and sex filters, plus death-count and crude-rate chart measures. Routes under `/api/v1/analytics/` provide `options`, `overview`, `countries`, `trends`, `age-groups` and `gender`.

Aggregations use a single age, sex and year slice. Age and sex breakdowns use their respective categories without adding the total categories again. Rates for combined countries use summed deaths and population. This module has no dependency on the ILPD classifier or individual predictions.
