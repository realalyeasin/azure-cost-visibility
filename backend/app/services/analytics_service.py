
import pandas as pd
import numpy as np

from app.services.cost_service import load_cost_records


def get_cost_by_service() -> list[dict]:
    records = load_cost_records()

    if not records:
        return []

    df = pd.DataFrame([record.model_dump() for record in records])

    result = (
        df.groupby("service_name", as_index=False)["cost"]
        .sum()
        .sort_values("cost", ascending=False)
    )

    result["cost"] = np.round(result["cost"], 2)

    return result.to_dict(orient="records")


def get_daily_cost_trend() -> list[dict]:
    records = load_cost_records()

    if not records:
        return []

    df = pd.DataFrame([record.model_dump() for record in records])

    result = (
        df.groupby("date", as_index=False)["cost"]
        .sum()
        .sort_values("date")
    )

    result["cost"] = np.round(result["cost"], 2)
    result["date"] = result["date"].astype(str)

    return result.to_dict(orient="records")

def get_monthly_cost_trend() -> list[dict]:
    records = load_cost_records()

    if not records:
        return []

    df = pd.DataFrame(
        [record.model_dump() for record in records]
    )

    df["date"] = pd.to_datetime(df["date"])
    df["month"] = df["date"].dt.strftime("%Y-%m")

    result = (
        df.groupby("month", as_index=False)["cost"]
        .sum()
        .sort_values("month")
    )

    result["cost"] = np.round(result["cost"], 2)

    return result.to_dict(orient="records")

def get_monthly_cost_comparison() -> dict:
    monthly = get_monthly_cost_trend()

    if not monthly:
        return {
            "current_month": None,
            "current_cost": 0,
            "previous_month": None,
            "previous_cost": 0,
            "change_percent": None,
        }

    current = monthly[-1]
    previous = monthly[-2] if len(monthly) > 1 else None

    current_cost = current["cost"]
    previous_cost = previous["cost"] if previous else 0

    change_percent = None

    if previous_cost > 0:
        change_percent = round(
            ((current_cost - previous_cost) / previous_cost) * 100,
            2,
        )

    return {
        "current_month": current["month"],
        "current_cost": current_cost,
        "previous_month": previous["month"] if previous else None,
        "previous_cost": previous_cost,
        "change_percent": change_percent,
    }


