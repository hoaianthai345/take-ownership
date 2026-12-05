"""
Pytest fixtures for testing.
Database isolation: each test gets its own temporary database via tmp_path.
"""

import os
import pytest
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from backend.app.models import metadata


@pytest.fixture
def test_db(tmp_path):
    """
    Create a temporary test database for each test.
    Never touches dev database (data/shop.db).
    
    Usage:
        def test_something(test_db):
            engine, conn = test_db
            # Use engine and conn for testing
    """
    # Create temporary database in tmp_path
    db_file = tmp_path / "test.db"
    db_url = f"sqlite:///{db_file}"
    
    # Set TO_DB_PATH env var for this test
    old_db_path = os.getenv("TO_DB_PATH")
    os.environ["TO_DB_PATH"] = str(db_file)
    
    # Create engine and tables
    engine = create_engine(
        db_url,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    metadata.create_all(engine)
    
    # Create connection
    conn = engine.connect()
    
    try:
        yield engine, conn
    finally:
        conn.close()
        engine.dispose()
        # Restore old TO_DB_PATH
        if old_db_path is not None:
            os.environ["TO_DB_PATH"] = old_db_path
        elif "TO_DB_PATH" in os.environ:
            del os.environ["TO_DB_PATH"]
