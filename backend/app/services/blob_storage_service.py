
import json
import os
from datetime import datetime, timezone

from azure.identity import AzureCliCredential
from azure.storage.blob import BlobServiceClient, ContentSettings

from app.services.analytics_service import (
    get_cost_by_service,
    get_daily_cost_trend,
)


def get_blob_service_client():
    account_name = os.getenv("AZURE_STORAGE_ACCOUNT_NAME")

    if not account_name:
        raise ValueError("Azure Storage account name is not configured")

    credential = AzureCliCredential()

    account_url = f"https://{account_name}.blob.core.windows.net"

    return BlobServiceClient(
        account_url=account_url,
        credential=credential,
    )


def upload_processed_cost_data() -> dict:
    service_data = get_cost_by_service()
    daily_data = get_daily_cost_trend()

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "sample",
        "cost_by_service": service_data,
        "daily_cost_trend": daily_data,
    }

    client = get_blob_service_client()
    container = client.get_container_client("processed")

    blob_name = "cost-analytics/latest.json"

    container.upload_blob(
        name=blob_name,
        data=json.dumps(payload, indent=2),
        overwrite=True,
        content_settings=ContentSettings(
            content_type="application/json"
        ),
    )

    return {
        "status": "uploaded",
        "container": "processed",
        "blob": blob_name,
    }
