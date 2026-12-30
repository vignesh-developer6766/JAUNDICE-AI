"""FastAPI entry point for the Jaundice AI research application."""
import json
import logging
import os
import time
from pathlib import Path
from datetime import date, datetime, timezone
from typing import Literal

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from ml.src.explain import REPORT_DIR, artifacts_available, explain_record
from ml.src.models.registry import load_model, selected_version
from . import population
from . import db_repository
from .services.assessment import timestamp_result
from .database import database_configured, history_enabled
from sqlalchemy.exc import SQLAlchemyError
from .api.analytics import router as analytics_router
from .api.jauvi_access import router as jauvi_access_router
from .schemas import AssessmentInput, ErrorResponse, HistoryItem, HistoryPage, PredictionResult

app = FastAPI(title='Jaundice AI Research API', version='0.2.0',
              responses={422: {'model': ErrorResponse}, 500: {'model': ErrorResponse},
                         503: {'model': ErrorResponse}})
_DEFAULT_CORS = 'https://jaundice-ai.netlify.app,http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:5174'
_ALLOWED_ORIGINS = [o.strip() for o in os.environ.get('CORS_ORIGINS', _DEFAULT_CORS).split(',') if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=['GET', 'POST', 'OPTIONS'],
    allow_headers=['Authorization', 'Content-Type'],
)
app.include_router(analytics_router)
app.include_router(jauvi_access_router)
EVALUATION_REPORT = Path(__file__).resolve().parents[2] / 'ml/reports' / ('evaluation_' + selected_version()) / 'metrics.json'
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(name)s %(message)s')
logger = logging.getLogger('jaundice.api')


@app.middleware('http')
async def request_timing(request: Request, call_next):
    started = time.perf_counter()
    response = await call_next(request)
    route = getattr(request.scope.get('route'), 'path', 'unmatched')
    logger.info('%s %s %s %.1fms', request.method, route, response.status_code,
                (time.perf_counter() - started) * 1000)
    return response


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    fields = [{'path': '.'.join(str(part) for part in error['loc']), 'message': error['msg']}
              for error in exc.errors()]
    return JSONResponse(status_code=422, content={'error': {'code': 'validation_error',
                        'message': 'Request validation failed.', 'fields': fields}})


@app.exception_handler(StarletteHTTPException)
async def http_error(request: Request, exc: StarletteHTTPException):
    return JSONResponse(status_code=exc.status_code, headers=exc.headers,
                        content={'error': {'code': f'http_{exc.status_code}', 'message': str(exc.detail)}})


@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception):
    logger.error('Request failed with %s', type(exc).__name__)
    return JSONResponse(status_code=500, content={'error': {'code': 'internal_error',
                        'message': 'The request could not be completed.'}})


@app.get('/')
def project_info():
    return {'name': 'Jaundice AI', 'version': '0.2.0', 'purpose': 'Research only'}


@app.get('/health')
def health():
    return {'status': 'ok', 'model_available': artifacts_available()}


@app.get('/health/database')
def database_health():
    database_call(db_repository.ping)
    return {'status': 'ok'}


@app.get('/api/v1/models')
def models():
    if not artifacts_available():
        raise HTTPException(status_code=503, detail="Registered model is unavailable.")
    registered = load_model()
    return {"selected_version": registered.version, "models": [
        {"name": name, "version": registered.version, "weight": weight}
        for name, weight in registered.metadata["ensemble_weights"].items()
    ] + [{"name": "ensemble", "version": registered.version, "weight": None}]}


@app.get('/api/v1/model/info')
def model_info():
    available = artifacts_available()
    return {'available': available, 'version': selected_version() if available else None,
            'threshold': load_model().metadata['threshold'] if available else None, 'purpose': 'Research classification'}


@app.get('/api/v1/models/metrics')
@app.get('/api/v1/model/metrics')
def model_metrics():
    if not EVALUATION_REPORT.is_file():
        raise HTTPException(status_code=503, detail='Evaluation report is unavailable.')
    report = json.loads(EVALUATION_REPORT.read_text(encoding='utf-8'))
    if database_configured():
        values = database_call(db_repository.metric_values, report['model_version'])
        for name, metrics in report['models'].items():
            if name not in values:
                raise HTTPException(status_code=503, detail='Model metrics have not been imported.')
            metrics.update(values[name])
    return report


@app.get('/api/v1/model/charts/{chart}')
def model_chart(chart: Literal['roc_curves', 'precision_recall_curves', 'confusion_matrices', 'model_comparison']):
    path = EVALUATION_REPORT.parent / f'{chart}.png'
    if not path.is_file():
        raise HTTPException(status_code=503, detail='Evaluation chart is unavailable.')
    return FileResponse(path, media_type='image/png')


def run_explanation(payload: AssessmentInput):
    if not artifacts_available():
        raise HTTPException(status_code=503, detail='Model or explanation background is unavailable.')
    try:
        result = explain_record(payload.model_dump())
        return timestamp_result(result)
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail='Model or explanation background is unavailable.') from None
    except Exception as exc:
        logger.error('Prediction service failed with %s', type(exc).__name__)
        raise HTTPException(status_code=500, detail='Prediction could not be completed.') from None


@app.post('/api/v1/predictions', response_model=PredictionResult)
def predict(payload: AssessmentInput):
    result = run_explanation(payload)
    if history_enabled():
        result['prediction_id'] = database_call(db_repository.save_prediction, result)
    return result


def database_call(operation, *args):
    try:
        return operation(*args)
    except (SQLAlchemyError, ValueError, OSError) as exc:
        logger.error('Database operation failed with %s', type(exc).__name__)
        raise HTTPException(status_code=503, detail='Database is unavailable or has not been initialized.') from None


def require_history():
    if not history_enabled():
        raise HTTPException(status_code=503, detail='Prediction history is disabled.')


@app.get('/api/v1/predictions/history', response_model=HistoryPage)
@app.get('/api/v1/predictions', response_model=HistoryPage)
def prediction_history(limit: int = Query(50, ge=1, le=100), offset: int = Query(0, ge=0),
                       start: date | None = None, end: date | None = None):
    if start and end and start > end:
        raise HTTPException(status_code=422, detail="Start date must precede end date.")
    if end == date.max:
        raise HTTPException(status_code=422, detail="End date is out of range.")
    require_history()
    return {'items': database_call(db_repository.list_predictions, limit, offset, start, end),
            'total': database_call(db_repository.count_predictions, start, end)}


@app.get('/api/v1/predictions/{prediction_id}', response_model=HistoryItem)
def prediction_detail(prediction_id: str):
    require_history()
    result = database_call(db_repository.get_prediction, prediction_id)
    if result is None:
        raise HTTPException(status_code=404, detail='Prediction was not found.')
    return result


@app.post('/api/v1/predictions/explain', response_model=PredictionResult)
@app.post('/api/v1/explanations', response_model=PredictionResult)
def explanations(payload: AssessmentInput):
    return run_explanation(payload)


@app.get('/api/v1/explanations/summary')
def explanation_summary():
    path = REPORT_DIR / 'summary.json'
    if not path.is_file():
        raise HTTPException(status_code=503, detail='SHAP summary is unavailable.')
    return json.loads(path.read_text(encoding='utf-8'))


@app.get('/api/v1/explanations/charts/{chart}')
def explanation_chart(chart: Literal['summary', 'importance', 'individual_example']):
    path = REPORT_DIR / f'{chart}.png'
    if not path.is_file():
        raise HTTPException(status_code=503, detail='SHAP chart is unavailable.')
    return FileResponse(path, media_type='image/png')

