import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from src.routes import ai_usage, feedback, fpl, notifications
from src.logger import AppLogger

logger = AppLogger.get()

_SILENT_PATHS = {'/', '/health'}


def create_app() -> FastAPI:
    fast_api_app: FastAPI = FastAPI(title='FPL Proxy API', version='1.0.0')

    fast_api_app.add_middleware(
        CORSMiddleware,
        allow_origins=['*'],
        allow_credentials=True,
        allow_methods=['*'],
        allow_headers=['*'],
    )

    @fast_api_app.middleware('http')
    async def log_requests(request: Request, call_next):
        if request.url.path in _SILENT_PATHS:
            return await call_next(request)
        start = time.time()
        logger.info(f'→ {request.method} {request.url.path}')
        response = await call_next(request)
        elapsed = (time.time() - start) * 1000
        level = 'error' if response.status_code >= 500 else 'info'
        getattr(logger, level)(f'← {request.method} {request.url.path} {response.status_code} ({elapsed:.0f}ms)')
        return response

    fast_api_app.include_router(fpl.router)
    fast_api_app.include_router(feedback.router)
    fast_api_app.include_router(ai_usage.router)
    fast_api_app.include_router(notifications.router)

    @fast_api_app.get('/')
    def _health() -> dict:
        return {'status': 'ok'}

    @fast_api_app.get('/health')
    def _health_check() -> dict:
        return {'status': 'healthy'}

    return fast_api_app


app: FastAPI = create_app()
