
import logging
from datetime import date
from azure.core.exceptions import AzureError
from app.services.analytics_service import get_cost_by_service, get_daily_cost_trend, get_monthly_cost_comparison
from app.services.azure_resource_service import get_azure_resources
from fastapi import FastAPI, HTTPException
from app.services.blob_storage_service import upload_processed_cost_data
from app.core.config import settings
from app.core.logging_config import configure_logging
from app.services.cost_service import (
    filter_cost_records,
    get_cost_summary,
)
from app.services.alert_service import (
    evaluate_cost_alerts,
    get_alert_history,
)
from app.services.analytics_service import get_monthly_cost_trend
from app.services.anomaly_service import detect_cost_anomalies
from app.services.alert_service import evaluate_cost_alerts
configure_logging()
logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Backend API for the Azure Cost Visibility Dashboard",
)


@app.get("/")
def root():
    logger.info("API home endpoint accessed")

    return {
        "message": "Azure Cost Visibility API is running",
        "status": "healthy",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "azure-cost-visibility-api",
    }


@app.get("/api/costs")
def get_costs(
    service_name: str | None = None,
    resource_group: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
):
    try:
        records = filter_cost_records(
            service_name=service_name,
            resource_group=resource_group,
            start_date=start_date,
            end_date=end_date,
        )

        logger.info("Retrieved %s cost records", len(records))
        return records

    except ValueError as error:
        logger.warning("Invalid cost filter: %s", error)
        raise HTTPException(status_code=400, detail=str(error))

    except OSError:
        logger.exception("Could not read cost data")
        raise HTTPException(
            status_code=500,
            detail="Could not load cost data",
        )


@app.get("/api/costs/summary")
def get_costs_summary():
    try:
        summary = get_cost_summary()

        logger.info("Cost summary calculated successfully")
        return summary

    except OSError:
        logger.exception("Could not calculate cost summary")
        raise HTTPException(
            status_code=500,
            detail="Could not calculate cost summary",
        )
@app.get("/api/azure/resources")
def get_resources():
    try:
        resources = get_azure_resources()

        logger.info(
            "Retrieved %s Azure resources",
            len(resources),
        )

        return {
            "count": len(resources),
            "resources": resources,
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except AzureError:
        logger.exception("Azure Resource Graph query failed")
        raise HTTPException(
            status_code=502,
            detail="Could not retrieve resources from Azure",
        )
@app.get("/api/analytics/by-service")
def cost_by_service():
    return get_cost_by_service()


@app.get("/api/analytics/daily-trend")
def daily_cost_trend():
    return get_daily_cost_trend()
@app.post("/api/storage/upload-analytics")
def upload_analytics():
    try:
        return upload_processed_cost_data()
    except Exception:
        logger.exception("Analytics upload failed")
        raise HTTPException(
            status_code=500,
            detail="Could not upload analytics to Azure Storage",
        )
@app.get("/api/analytics/anomalies")
def cost_anomalies():
    return {
        "count": len(detect_cost_anomalies()),
        "anomalies": detect_cost_anomalies(),
    }
@app.get("/api/analytics/monthly-trend")
def monthly_cost_trend():
    return get_monthly_cost_trend()
@app.get("/api/analytics/monthly-comparison")
def monthly_cost_comparison():
    return get_monthly_cost_comparison()
@app.get("/api/alerts")
def get_alerts():
    alerts = evaluate_cost_alerts()

    return {
        "count": len(alerts),
        "alerts": alerts,
    }
@app.get("/api/alerts/history")
def alert_history():
    history = get_alert_history()

    return {
        "count": len(history),
        "history": history,
    }