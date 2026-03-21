from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.routes import fpl
from src.db import get_client


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_client().admin.command('ping')
    yield


def create_app() -> FastAPI:
    fast_api_app: FastAPI = FastAPI(title='FPL Proxy API', version='1.0.0', lifespan=lifespan)

    fast_api_app.add_middleware(
        CORSMiddleware,
        allow_origins=['*'],
        allow_credentials=True,
        allow_methods=['*'],
        allow_headers=['*'],
    )

    fast_api_app.include_router(fpl.router)

    @fast_api_app.get('/')
    def _health() -> dict:
        return {'status': 'ok'}

    @fast_api_app.get('/health')
    def _health_check() -> dict:
        return {'status': 'healthy'}

    return fast_api_app


app: FastAPI = create_app()
