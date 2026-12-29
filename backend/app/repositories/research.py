"""Persistence operations for model metadata, predictions and WHO aggregates."""
import csv
import hashlib
import json
from datetime import timezone, datetime, timedelta, time
from pathlib import Path

from sqlalchemy import func, insert, select

from ..database import ROOT, session_scope
from ml.src.models.registry import selected_version
from ..database.models import (Country, ModelMetric, ModelVersion, MortalityStatistic, Prediction,
                        PredictionExplanation, DataImport, AuditEvent)

SOURCE = 'WHO Global Health Estimates 2023'
CAUSE = 1230


def seed():
    data_path = ROOT / 'data/mortality/processed/cirrhosis.csv'
    with data_path.open(encoding='utf-8', newline='') as file:
        rows = list(csv.DictReader(file))
    metrics = json.loads((ROOT / 'ml/reports' / ('evaluation_' + selected_version()) / 'metrics.json').read_text(encoding='utf-8'))
    with session_scope() as session:
        checksum = hashlib.sha256(data_path.read_bytes()).hexdigest()
        if session.get(DataImport, checksum) is None:
            session.add(DataImport(checksum=checksum, source=SOURCE, row_count=len(rows)))
            session.add(AuditEvent(event="population_import"))
        existing = session.scalar(select(func.count()).select_from(MortalityStatistic).where(
            MortalityStatistic.source == SOURCE, MortalityStatistic.cause_code == CAUSE))
        if existing and existing != len(rows):
            raise ValueError('Existing WHO slice is incomplete. Inspect it before importing.')
        if not existing:
            countries = {row['iso3']: row['country'] for row in rows}
            known = set(session.scalars(select(Country.iso3)))
            new_countries = [{'iso3': code, 'name': name} for code, name in countries.items() if code not in known]
            if new_countries:
                session.execute(insert(Country), new_countries)
            for start in range(0, len(rows), 1000):
                batch = []
                for row in rows[start:start + 1000]:
                    batch.append({'country_iso3': row['iso3'], 'year': int(row['year']),
                        'age_group': row['age_group'], 'sex': row['sex'], 'cause_code': CAUSE, 'source': SOURCE,
                        **{k: float(row[k]) for k in ['deaths', 'population', 'crude_rate']},
                        'age_standardized_rate': float(row['age_standardized_rate']) if row['age_standardized_rate'] else None})
                session.execute(insert(MortalityStatistic), batch)
        if session.get(ModelVersion, metrics['model_version']) is None:
            session.add(ModelVersion(version=metrics['model_version'], artifact_reference='ml/artifacts/models/' + selected_version(),
                                     threshold=metrics['threshold']))
            session.flush()
            session.execute(insert(ModelMetric), [
                {'model_version': metrics['model_version'], 'model_name': name, 'metric_name': metric,
                 'split': 'held_out', 'value': values[metric]}
                for name, values in metrics['models'].items()
                for metric in ['accuracy', 'precision', 'recall', 'f1', 'roc_auc', 'average_precision']])
    return {'mortality_rows': len(rows), 'model_version': metrics['model_version'], 'already_imported': bool(existing)}


def population_rows():
    with session_scope() as session:
        statement = select(Country.name.label('country'), Country.iso3, MortalityStatistic.year,
            MortalityStatistic.age_group, MortalityStatistic.sex, MortalityStatistic.deaths,
            MortalityStatistic.population, MortalityStatistic.crude_rate,
            MortalityStatistic.age_standardized_rate).select_from(MortalityStatistic).join(Country, Country.iso3 == MortalityStatistic.country_iso3
            ).where(MortalityStatistic.source == SOURCE, MortalityStatistic.cause_code == CAUSE)
        return [dict(row) for row in session.execute(statement).mappings()]


def metric_values(version):
    with session_scope() as session:
        rows = session.execute(select(ModelMetric.model_name, ModelMetric.metric_name, ModelMetric.value)
                               .where(ModelMetric.model_version == version, ModelMetric.split == 'held_out'))
        values = {}
        for name, metric, value in rows:
            values.setdefault(name, {})[metric] = value
        if not values:
            raise ValueError('Model metrics have not been imported')
        return values


def ping():
    with session_scope() as session:
        session.execute(select(1))
    return True


def save_prediction(result):
    with session_scope() as session:
        if session.get(ModelVersion, result['model_version']) is None:
            raise ValueError('Model version has not been imported')
        record = Prediction(experimental_group=result.get("experimental_group"),
            **{k: result[k] for k in ['model_version', 'predicted_class',
            'classification_probability', 'threshold', 'base_value', 'output_space']},
            contributions=[PredictionExplanation(**item) for item in result['contributions']])
        session.add(record)
        session.add(AuditEvent(event="prediction_saved"))
        session.flush()
        return record.id


def serialize_prediction(record):
    timestamp = record.created_at
    if timestamp.tzinfo is None:
        timestamp = timestamp.replace(tzinfo=timezone.utc)
    return {'prediction_id': record.id, 'created_at': timestamp.isoformat(),
            'assessed_at': timestamp.isoformat(), 'experimental_group': record.experimental_group,
            **{k: getattr(record, k) for k in ['model_version', 'predicted_class', 'classification_probability',
                'threshold', 'base_value', 'output_space']},
            'contributions': [{'feature': c.feature, 'value': c.value} for c in record.contributions]}


def _date_filter(statement, start=None, end=None):
    if start:
        statement = statement.where(Prediction.created_at >= datetime.combine(start, time.min, timezone.utc))
    if end:
        statement = statement.where(Prediction.created_at < datetime.combine(end + timedelta(days=1), time.min, timezone.utc))
    return statement


def list_predictions(limit=50, offset=0, start=None, end=None):
    with session_scope() as session:
        statement = _date_filter(select(Prediction), start, end)
        rows = session.scalars(statement.order_by(Prediction.created_at.desc(), Prediction.id)
                               .limit(limit).offset(offset)).all()
        return [serialize_prediction(row) for row in rows]


def count_predictions(start=None, end=None):
    with session_scope() as session:
        return session.scalar(_date_filter(select(func.count()).select_from(Prediction), start, end))


def get_prediction(prediction_id):
    with session_scope() as session:
        record = session.get(Prediction, prediction_id)
        return serialize_prediction(record) if record else None


if __name__ == '__main__':
    print(json.dumps(seed(), indent=2))


