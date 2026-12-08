
import json
from datetime import date
from pathlib import Path

from app.models.cost import CostRecord, CostSummary


PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATA_FILE = PROJECT_ROOT / "data" / "sample" / "costs.json"


def load_cost_records() -> list[CostRecord]:
    with DATA_FILE.open("r", encoding="utf-8") as file:
        raw_records = json.load(file)

    return [CostRecord.model_validate(record) for record in raw_records]


def filter_cost_records(
    service_name: str | None = None,
    resource_group: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
) -> list[CostRecord]:
    records = load_cost_records()

    if start_date and end_date and start_date > end_date:
        raise ValueError("Start date cannot be after end date")

    if service_name:
        records = [
            record for record in records
            if record.service_name.lower() == service_name.lower()
        ]

    if resource_group:
        records = [
            record for record in records
            if record.resource_group.lower() == resource_group.lower()
        ]

    if start_date:
        records = [
            record for record in records
            if record.date >= start_date
        ]

    if end_date:
        records = [
            record for record in records
            if record.date <= end_date
        ]

    return records


def get_cost_summary() -> CostSummary:
    records = load_cost_records()

    total = sum(record.cost for record in records)

    return CostSummary(
        total_cost=round(total, 2),
        currency="EUR",
        record_count=len(records),
    )
