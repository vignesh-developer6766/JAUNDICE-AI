"""Normalized persistence models for research outputs and WHO aggregates."""
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, UniqueConstraint, Index
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


def utc_now():
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class ModelVersion(Base):
    __tablename__ = 'model_versions'
    version: Mapped[str] = mapped_column(String(40), primary_key=True)
    artifact_reference: Mapped[str] = mapped_column(String(255))
    threshold: Mapped[float] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ModelMetric(Base):
    __tablename__ = 'model_metrics'
    model_version: Mapped[str] = mapped_column(ForeignKey('model_versions.version'), primary_key=True)
    model_name: Mapped[str] = mapped_column(String(40), primary_key=True)
    metric_name: Mapped[str] = mapped_column(String(40), primary_key=True)
    split: Mapped[str] = mapped_column(String(30), primary_key=True)
    value: Mapped[float] = mapped_column(Float)


class Country(Base):
    __tablename__ = 'countries'
    iso3: Mapped[str] = mapped_column(String(3), primary_key=True)
    name: Mapped[str] = mapped_column(String(150))


class MortalityStatistic(Base):
    __tablename__ = 'mortality_statistics'
    __table_args__ = (UniqueConstraint('country_iso3', 'year', 'age_group', 'sex', 'cause_code', 'source',
                                       name='uq_mortality_slice'),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    country_iso3: Mapped[str] = mapped_column(ForeignKey('countries.iso3'))
    year: Mapped[int] = mapped_column(Integer)
    age_group: Mapped[str] = mapped_column(String(20))
    sex: Mapped[str] = mapped_column(String(20))
    cause_code: Mapped[int] = mapped_column(Integer)
    source: Mapped[str] = mapped_column(String(100))
    deaths: Mapped[float] = mapped_column(Float)
    population: Mapped[float] = mapped_column(Float)
    crude_rate: Mapped[float] = mapped_column(Float)
    age_standardized_rate: Mapped[float | None] = mapped_column(Float, nullable=True)


class Prediction(Base):
    __tablename__ = 'predictions'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    model_version: Mapped[str] = mapped_column(ForeignKey('model_versions.version'))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    predicted_class: Mapped[str] = mapped_column(String(40))
    experimental_group: Mapped[str | None] = mapped_column(String(20), nullable=True)
    classification_probability: Mapped[float] = mapped_column(Float)
    threshold: Mapped[float] = mapped_column(Float)
    base_value: Mapped[float] = mapped_column(Float)
    output_space: Mapped[str] = mapped_column(String(80))
    contributions: Mapped[list['PredictionExplanation']] = relationship(back_populates='prediction',
                                                                         cascade='all, delete-orphan')


class PredictionExplanation(Base):
    __tablename__ = 'prediction_explanations'
    __table_args__ = (UniqueConstraint('prediction_id', 'feature', name='uq_prediction_feature'),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[str] = mapped_column(ForeignKey('predictions.id', ondelete='CASCADE'))
    feature: Mapped[str] = mapped_column(String(60))
    value: Mapped[float] = mapped_column(Float)
    prediction: Mapped[Prediction] = relationship(back_populates='contributions')


class DataImport(Base):
    __tablename__ = "data_imports"
    checksum: Mapped[str] = mapped_column(String(64), primary_key=True)
    source: Mapped[str] = mapped_column(String(100))
    row_count: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class AuditEvent(Base):
    __tablename__ = "audit_events"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event: Mapped[str] = mapped_column(String(60))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


Index("ix_predictions_created_at", Prediction.created_at)
Index("ix_mortality_year_country", MortalityStatistic.year, MortalityStatistic.country_iso3)
