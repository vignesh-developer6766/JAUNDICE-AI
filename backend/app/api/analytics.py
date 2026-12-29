"""Population analytics endpoints."""
from typing import Literal

from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from .. import population
from ..schemas import PopulationOverview, Items, CountryEstimate, TrendPoint, AgePoint, SexPoint

router = APIRouter()
AgeGroup = Literal['All ages', '0-4', '5-14', '15-29', '30-49', '50-59', '60-69', '70+']
Sex = Literal['Both sexes', 'Male', 'Female']


def population_records():
    try:
        return population.records()
    except (OSError, ValueError, SQLAlchemyError):
        raise HTTPException(status_code=503, detail='WHO population dataset is unavailable or has not been imported.') from None


@router.get('/api/v1/analytics/options')
def analytics_options():
    population_records()
    return population.options()


@router.get('/api/v1/population/summary')
@router.get('/api/v1/analytics/overview', response_model=PopulationOverview)
def analytics_overview(year: int = 2023, country: str | None = None,
                       age_group: AgeGroup = 'All ages', sex: Sex = 'Both sexes'):
    rows = population.select(population_records(), year=year, country=country, age_group=age_group, sex=sex)
    return {'available': bool(rows), 'source': population.SOURCE, 'cause': 'Cirrhosis of the liver',
            'year': year, 'age_group': age_group, 'sex': sex, 'country': country,
            'summary': population.aggregate(rows)}


@router.get('/api/v1/population/countries')
@router.get('/api/v1/analytics/countries', response_model=Items[CountryEstimate])
def analytics_countries(year: int = 2023, country: str | None = None,
                        age_group: AgeGroup = 'All ages', sex: Sex = 'Both sexes'):
    rows = population.select(population_records(), year=year, country=country, age_group=age_group, sex=sex)
    return {'items': sorted(rows, key=lambda row: row['deaths'], reverse=True)}


@router.get('/api/v1/population/trends')
@router.get('/api/v1/analytics/trends', response_model=Items[TrendPoint])
def analytics_trends(country: str | None = None, age_group: AgeGroup = 'All ages', sex: Sex = 'Both sexes'):
    rows = population.select(population_records(), country=country, age_group=age_group, sex=sex)
    return {'items': [{'year': year, **population.aggregate(slice_)} for year in population.YEARS
                      if (slice_ := population.select(rows, year=year))]}


@router.get('/api/v1/population/age-distribution')
@router.get('/api/v1/analytics/age-groups', response_model=Items[AgePoint])
def analytics_age_groups(year: int = 2023, country: str | None = None, sex: Sex = 'Both sexes'):
    rows = population.select(population_records(), year=year, country=country, sex=sex)
    return {'items': [{'age_group': age, **population.aggregate(slice_)} for age in population.AGES[1:]
                      if (slice_ := population.select(rows, age_group=age))]}


@router.get('/api/v1/population/sex-distribution')
@router.get('/api/v1/analytics/gender', response_model=Items[SexPoint])
def analytics_gender(year: int = 2023, country: str | None = None, age_group: AgeGroup = 'All ages'):
    rows = population.select(population_records(), year=year, country=country, age_group=age_group)
    return {'items': [{'sex': sex, **population.aggregate(slice_)} for sex in ['Male', 'Female']
                      if (slice_ := population.select(rows, sex=sex))]}


@router.get("/api/v1/population/asmr")
def population_asmr(year: int = 2023, country: str | None = None, sex: Sex = "Both sexes"):
    rows = population.select(population_records(), year=year, country=country, age_group="All ages", sex=sex)
    return {"source": population.SOURCE, "unit": "per 100000", "items": [
        {"country": row["country"], "iso3": row["iso3"], "age_standardized_rate": row["age_standardized_rate"]}
        for row in rows]}


@router.get("/api/v1/analytics/dashboard")
def analytics_dashboard(year: int = 2023, country: str | None = None,
                        age_group: AgeGroup = "All ages", sex: Sex = "Both sexes"):
    return {"overview": analytics_overview(year, country, age_group, sex),
            "trends": analytics_trends(country, age_group, sex)}
