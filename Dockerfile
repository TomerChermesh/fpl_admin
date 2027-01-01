# Backend image for Google Cloud Run (Heroku keeps using the Procfile).
FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend backend
WORKDIR /app/backend
# Cloud Run sets PORT (8080 by default)
CMD exec uvicorn src.main:app --host 0.0.0.0 --port ${PORT:-8080} --no-access-log
