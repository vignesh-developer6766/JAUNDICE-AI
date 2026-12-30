FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
COPY backend/requirements.txt backend/requirements.txt
COPY ml/requirements.txt ml/requirements.txt
RUN python -m pip install --no-cache-dir -r backend/requirements.txt
COPY backend backend
COPY ml ml
COPY mortality_data mortality_data
COPY data/mortality/processed data/mortality/processed
COPY data/ilpd/raw/ilpd.csv data/ilpd/raw/ilpd.csv
RUN useradd -m -u 1000 user && mkdir -p /app/backend/data && chown -R user:user /app
USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PORT=7860 \
    MODEL_VERSION=rebuild-v1 \
    PREDICTION_HISTORY_ENABLED=false
EXPOSE 7860
CMD ["sh", "-c", "python -m alembic -c backend/alembic.ini upgrade head && python -m backend.app.db_repository && uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-7860}"]
