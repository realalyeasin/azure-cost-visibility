
from app.models.alert import CostAlert
from app.services.analytics_service import get_monthly_cost_trend
import json
from pathlib import Path

# Portfolio demonstration threshold
DEFAULT_MONTHLY_THRESHOLD = 100.0

PROJECT_ROOT = Path(__file__).resolve().parents[3]
ALERT_HISTORY_FILE = PROJECT_ROOT / "data" / "alerts" / "alert_history.json"


def save_alert_history(alerts: list[dict]) -> None:
    ALERT_HISTORY_FILE.parent.mkdir(parents=True, exist_ok=True)

    history = []

    if ALERT_HISTORY_FILE.exists():
        history = json.loads(
            ALERT_HISTORY_FILE.read_text(encoding="utf-8")
        )

    for alert in alerts:
        alert["month"] = get_monthly_cost_trend()[-1]["month"]

        already_saved = any(
            item["alert_type"] == alert["alert_type"]
            and item["month"] == alert["month"]
            for item in history
        )

        if not already_saved:
            history.append(alert)

    ALERT_HISTORY_FILE.write_text(
        json.dumps(history, indent=2),
        encoding="utf-8",
    )


def get_alert_history() -> list[dict]:
    if not ALERT_HISTORY_FILE.exists():
        return []

    return json.loads(
        ALERT_HISTORY_FILE.read_text(encoding="utf-8")
    )

def evaluate_cost_alerts() -> list[dict]:
    monthly_data = get_monthly_cost_trend()

    if not monthly_data:
        return []

    current_month = monthly_data[-1]
    current_cost = current_month["cost"]

    alerts = []

    if current_cost >= DEFAULT_MONTHLY_THRESHOLD:
        alert = CostAlert(
            alert_type="monthly_cost_threshold",
            message=(
                f"Monthly cloud cost exceeded "
                f"the EUR {DEFAULT_MONTHLY_THRESHOLD:.2f} threshold."
            ),
            current_cost=current_cost,
            threshold=DEFAULT_MONTHLY_THRESHOLD,
            severity="warning",
        )

        alerts.append(alert.model_dump())
    save_alert_history(alerts)
    return alerts
