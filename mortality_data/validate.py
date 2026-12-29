"""Validate normalized WHO records without changing source estimates."""
import csv
import json
import math
from collections import Counter

from .build import ROOT, YEARS, AGES, SEX


def validate(path=ROOT / 'processed/cirrhosis.csv'):
    with path.open(encoding='utf-8', newline='') as file:
        rows = list(csv.DictReader(file))
    keys = set()
    countries = set()
    years = Counter()
    for row in rows:
        year = int(row['year'])
        key = (year, row['iso3'], row['age_group'], row['sex'])
        if key in keys:
            raise ValueError(f'Duplicate aggregate key: {key}')
        keys.add(key); countries.add(row['iso3']); years[year] += 1
        if year not in YEARS or row['age_group'] not in AGES or row['sex'] not in SEX.values():
            raise ValueError(f'Unexpected dimensions: {key}')
        deaths, population, rate = (float(row[k]) for k in ['deaths', 'population', 'crude_rate'])
        if not all(math.isfinite(v) and v >= 0 for v in [deaths, population, rate]) or population == 0:
            raise ValueError(f'Invalid numeric estimate: {key}')
        if not math.isclose(rate, deaths / population * 100000, rel_tol=1e-9, abs_tol=1e-9):
            raise ValueError(f'Rate mismatch: {key}')
        if row['age_standardized_rate']:
            value = float(row['age_standardized_rate'])
            if row['age_group'] != 'All ages' or not math.isfinite(value) or value < 0:
                raise ValueError(f'Invalid standardized rate: {key}')
    return {'rows': len(rows), 'countries_or_areas': len(countries), 'rows_by_year': dict(sorted(years.items())),
            'checks': ['unique dimensions', 'valid dimensions', 'finite nonnegative values', 'crude rate consistency', 'standardized rate placement']}


if __name__ == '__main__':
    report = validate()
    output = ROOT / 'processed/quality_report.json'
    if output.exists():
        raise FileExistsError('Inspect the existing quality report before regenerating')
    output.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report, indent=2))
