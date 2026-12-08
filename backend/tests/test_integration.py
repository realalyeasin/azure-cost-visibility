
import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_health_endpoint(client):
    response = client.get("/health")

    assert response.status_code == 200


def test_costs_endpoint(client):
    response = client.get("/api/costs")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_cost_summary_endpoint(client):
    response = client.get("/api/costs/summary")

    assert response.status_code == 200
    assert "total_cost" in response.json()
    assert "record_count" in response.json()


def test_service_analytics_endpoint(client):
    response = client.get("/api/analytics/by-service")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_daily_analytics_endpoint(client):
    response = client.get("/api/analytics/daily-trend")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_monthly_analytics_endpoint(client):
    response = client.get("/api/analytics/monthly-trend")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_monthly_comparison_endpoint(client):
    response = client.get("/api/analytics/monthly-comparison")

    assert response.status_code == 200
    assert "current_cost" in response.json()


def test_anomaly_endpoint(client):
    response = client.get("/api/analytics/anomalies")

    assert response.status_code == 200
    assert "count" in response.json()
    assert "anomalies" in response.json()


def test_alert_endpoint(client):
    response = client.get("/api/alerts")

    assert response.status_code == 200
    assert "count" in response.json()
    assert "alerts" in response.json()


def test_alert_history_endpoint(client):
    response = client.get("/api/alerts/history")

    assert response.status_code == 200
    assert "count" in response.json()
    assert "history" in response.json()
