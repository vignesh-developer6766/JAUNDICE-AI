"""Queries over WHO aggregate cirrhosis estimates. Independent of ILPD."""
import csv
from functools import lru_cache
from pathlib import Path

DATA = Path(__file__).resolve().parents[3] / 'data/mortality/processed/cirrhosis.csv'
YEARS = [2000, 2010, 2015, 2019, 2020, 2021, 2022, 2023]
AGES = ['All ages', '0-4', '5-14', '15-29', '30-49', '50-59', '60-69', '70+']
SEXES = ['Both sexes', 'Male', 'Female']
SOURCE = 'WHO Global Health Estimates 2023'


@lru_cache(maxsize=1)
def records():
    from ..database import database_configured
    if database_configured():
        from ..repositories.research import population_rows
        rows = population_rows()
        if not rows:
            raise ValueError('WHO population data has not been imported')
        return rows
    with DATA.open(encoding='utf-8', newline='') as file:
        rows = list(csv.DictReader(file))
    for row in rows:
        row['year'] = int(row['year'])
        for key in ['deaths', 'population', 'crude_rate', 'age_standardized_rate']:
            row[key] = float(row[key]) if row[key] else None
    return rows


def select(rows, *, year=None, country=None, age_group=None, sex=None):
    return [row for row in rows if (year is None or row['year'] == year)
            and (country is None or row['iso3'] == country.upper())
            and (age_group is None or row['age_group'] == age_group)
            and (sex is None or row['sex'] == sex)]


def aggregate(rows):
    """Aggregate only one age, sex and year slice to avoid double counting."""
    if not rows:
        return None
    if any(len({r[key] for r in rows}) != 1 for key in ['year', 'age_group', 'sex']):
        raise ValueError('Aggregate requires a single year, age and sex slice')
    deaths = sum(r['deaths'] for r in rows)
    population = sum(r['population'] for r in rows)
    return {'deaths': deaths, 'population': population,
            'crude_rate': deaths / population * 100000 if population else None,
            'age_standardized_rate': rows[0]['age_standardized_rate'] if len(rows) == 1 else None,
            'countries_covered': len(rows)}


def options():
    countries = {r['iso3']: r['country'] for r in records()}
    return {'years': YEARS, 'age_groups': AGES, 'sexes': SEXES,
            'countries': [{'iso3': code, 'name': name} for code, name in sorted(countries.items(), key=lambda x: x[1])]}

