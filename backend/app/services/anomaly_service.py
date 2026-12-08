
import numpy as np
import pandas as pd

from app.services.cost_service import load_cost_records


def detect_cost_anomalies() -> list[dict]:
    records = load_cost_records()

    if len(records) < 3:
        return []

    df = pd.DataFrame(
        [record.model_dump() for record in records]
    )

    daily = (
        df.groupby("date", as_index=False)["cost"]
        .sum()
        .sort_values("date")
    )

    mean_cost = daily["cost"].mean()
    std_cost = daily["cost"].std(ddof=0)

    if std_cost == 0:
        return []

    daily["z_score"] = (
        daily["cost"] - mean_cost
    ) / std_cost

    anomalies = daily[daily["z_score"] > 2]

    return [
        {
            "date": row.date.strftime("%Y-%m-%d"),
            "cost": round(float(row.cost), 2),
            "average_cost": round(float(mean_cost), 2),
            "z_score": round(float(row.z_score), 2),
            "severity": "high",
        }
        for row in anomalies.itertuples(index=False)
    ]
