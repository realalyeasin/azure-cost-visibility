
import json
import logging
import sys
from datetime import datetime, timezone
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT / "backend"))

from app.services.analytics_service import get_monthly_cost_trend
from app.services.alert_service import evaluate_cost_alerts

REPORT_DIR = PROJECT_ROOT / "data" / "automation"
REPORT_FILE = REPORT_DIR / "latest_monitoring_report.json"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

def main():
    logging.info("Starting automated cost monitoring")

    monthly_costs = get_monthly_cost_trend()
    alerts = evaluate_cost_alerts()

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "illustrative_sample_data",
        "monthly_costs": monthly_costs,
        "alert_count": len(alerts),
        "alerts": alerts,
        "status": "completed",
    }

    REPORT_DIR.mkdir(parents=True, exist_ok=True)

    REPORT_FILE.write_text(
        json.dumps(report, indent=2),
        encoding="utf-8",
    )

    logging.info("Monthly analytics processed")
    logging.info("Alerts detected: %s", len(alerts))
    logging.info("Report saved to: %s", REPORT_FILE)
    logging.info("Cost monitoring completed successfully")


if __name__ == "__main__":
    main()
