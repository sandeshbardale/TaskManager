import os
from collections.abc import Generator
from pathlib import Path
from urllib.parse import urlparse

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.config import normalize_database_url, settings
from app.db.session import get_db
from app.main import app


def _get_test_database_url() -> str:
    """Resolve and validate a dedicated PostgreSQL test database URL."""
    raw_url = os.getenv("TEST_DATABASE_URL") or settings.TEST_DATABASE_URL
    if not raw_url:
        raise RuntimeError(
            "TEST_DATABASE_URL must be configured to run tests against a separate "
            "PostgreSQL database."
        )
    test_url = normalize_database_url(raw_url)
    if test_url == settings.DATABASE_URL:
        raise RuntimeError(
            "TEST_DATABASE_URL must point to a separate database, not DATABASE_URL."
        )
    db_name = urlparse(test_url).path.lstrip("/")
    if not db_name:
        raise RuntimeError("TEST_DATABASE_URL must include a database name.")
    return test_url


@pytest.fixture(scope="session")
def test_engine() -> Generator[Engine, None, None]:
    """Create a session-scoped PostgreSQL engine and apply Alembic migrations."""
    test_url = _get_test_database_url()
    backend_root = Path(__file__).resolve().parent.parent
    alembic_cfg = Config(str(backend_root / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(backend_root / "alembic"))
    alembic_cfg.set_main_option("sqlalchemy.url", test_url)

    command.upgrade(alembic_cfg, "head")

    engine = create_engine(test_url, pool_pre_ping=True)
    try:
        yield engine
    finally:
        engine.dispose()


@pytest.fixture()
def db_session(test_engine: Engine) -> Generator[Session, None, None]:
    """Provide an isolated transactional PostgreSQL session per test."""
    connection = test_engine.connect()
    transaction = connection.begin()
    session = Session(bind=connection, join_transaction_mode="create_savepoint")
    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """Return a FastAPI TestClient wired to the isolated test DB session."""

    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def signup_and_login(
    client: TestClient,
    email: str,
    password: str = "StrongPass123!",
) -> tuple[dict[str, str], dict]:
    """Helper to register a user and return (auth_headers, user_json)."""
    signup_res = client.post(
        "/api/v1/auth/signup",
        json={"email": email, "password": password},
    )
    assert signup_res.status_code == 201, signup_res.text
    login_res = client.post(
        "/api/v1/auth/login",
        data={"username": email, "password": password},
    )
    assert login_res.status_code == 200, login_res.text
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}, signup_res.json()
