"""Request and response contracts for the research API."""
from typing import Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict, Field


class AssessmentInput(BaseModel):
    model_config = ConfigDict(extra='forbid', allow_inf_nan=False, strict=True)

    age: float = Field(ge=0)
    gender: Literal['Male', 'Female']
    total_bilirubin: float = Field(ge=0)
    direct_bilirubin: float = Field(ge=0)
    alkaline_phosphatase: float = Field(ge=0)
    alt: float = Field(ge=0)
    ast: float = Field(ge=0)
    total_proteins: float = Field(ge=0)
    albumin: float = Field(ge=0)
    albumin_globulin_ratio: float = Field(ge=0)


class Contribution(BaseModel):
    feature: str
    value: float


class PredictionResult(BaseModel):
    prediction_id: str | None = None
    assessed_at: str | None = None
    experimental_group: Literal['Low', 'Moderate', 'High'] | None = None
    model_version: str
    classification_probability: float = Field(ge=0, le=1)
    predicted_class: Literal['liver patient', 'non-patient']
    threshold: float = Field(ge=0, le=1)
    base_value: float
    output_space: str
    contributions: list[Contribution]


class HistoryItem(PredictionResult):
    created_at: str


class ErrorField(BaseModel):
    path: str
    message: str


class ErrorDetail(BaseModel):
    code: str
    message: str
    fields: list[ErrorField] | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail


class PopulationAggregate(BaseModel):
    deaths: float
    population: float
    crude_rate: float | None
    age_standardized_rate: float | None
    countries_covered: int


class PopulationOverview(BaseModel):
    available: bool
    source: str
    cause: str
    year: int
    age_group: str
    sex: str
    country: str | None
    summary: PopulationAggregate | None


class CountryEstimate(BaseModel):
    year: int
    country: str
    iso3: str
    age_group: str
    sex: str
    deaths: float
    population: float
    crude_rate: float | None
    age_standardized_rate: float | None


class TrendPoint(PopulationAggregate):
    year: int


class AgePoint(PopulationAggregate):
    age_group: str


class SexPoint(PopulationAggregate):
    sex: str


T = TypeVar('T')


class Items(BaseModel, Generic[T]):
    items: list[T]


class HistoryPage(Items[HistoryItem]):
    total: int
