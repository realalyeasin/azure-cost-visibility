
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_get_all_costs():
    response = client.get("/api/costs")

    assert response.status_code == 200
    assert len(response.json()) == 4


def test_cost_summary():
    response = client.get("/api/costs/summary")

    assert response.status_code == 200
    assert response.json()["total_cost"] == 0.40
    assert response.json()["record_count"] == 4


def test_filter_by_service():
    response = client.get(
        "/api/costs",
        params={"service_name": "Azure Blob Storage"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_filter_by_date():
    response = client.get(
        "/api/costs",
        params={
            "start_date": "2026-12-02",
            "end_date": "2026-12-03",
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_invalid_date_range():
    response = client.get(
        "/api/costs",
        params={
            "start_date": "2026-12-04",
            "end_date": "2026-12-01",
        },
    )

    assert response.status_code == 400
