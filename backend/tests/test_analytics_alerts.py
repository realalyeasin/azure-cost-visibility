
from app.services import alert_service, analytics_service


def test_monthly_cost_trend():
    result = analytics_service.get_monthly_cost_trend()

    assert isinstance(result, list)
    assert len(result) > 0
    assert "month" in result[0]
    assert "cost" in result[0]


def test_monthly_cost_comparison():
    result = analytics_service.get_monthly_cost_comparison()

    assert "current_cost" in result
    assert "previous_cost" in result
    assert "change_percent" in result


def test_no_alert_below_threshold(monkeypatch, tmp_path):
    monkeypatch.setattr(
        alert_service,
        "get_monthly_cost_trend",
        lambda: [{"month": "2026-12", "cost": 50.0}],
    )

    monkeypatch.setattr(
        alert_service,
        "ALERT_HISTORY_FILE",
        tmp_path / "alert_history.json",
    )

    alerts = alert_service.evaluate_cost_alerts()

    assert alerts == []


def test_alert_above_threshold(monkeypatch, tmp_path):
    monkeypatch.setattr(
        alert_service,
        "get_monthly_cost_trend",
        lambda: [{"month": "2026-12", "cost": 150.0}],
    )

    history_file = tmp_path / "alert_history.json"

    monkeypatch.setattr(
        alert_service,
        "ALERT_HISTORY_FILE",
        history_file,
    )

    alerts = alert_service.evaluate_cost_alerts()

    assert len(alerts) == 1
    assert alerts[0]["current_cost"] == 150.0
    assert alerts[0]["threshold"] == 100.0

    assert history_file.exists()


def test_alert_history_is_saved(monkeypatch, tmp_path):
    history_file = tmp_path / "alert_history.json"

    monkeypatch.setattr(
        alert_service,
        "ALERT_HISTORY_FILE",
        history_file,
    )

    monkeypatch.setattr(
        alert_service,
        "get_monthly_cost_trend",
        lambda: [{"month": "2026-12", "cost": 150.0}],
    )

    alert_service.evaluate_cost_alerts()

    history = alert_service.get_alert_history()

    assert len(history) == 1
    assert history[0]["month"] == "2026-12"
