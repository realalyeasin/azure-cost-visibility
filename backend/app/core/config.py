
import os
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings:
    APP_NAME: str = "Azure Cost Visibility API"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    DATA_FILE: Path = (
        PROJECT_ROOT / "data" / "sample" / "costs.json"
    )

    AZURE_LOCATION: str = os.getenv(
        "AZURE_LOCATION",
        "germanywestcentral",
    )
    AZURE_SUBSCRIPTION_ID: str = os.getenv(
    "AZURE_SUBSCRIPTION_ID",
    "",
    )

    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")


settings = Settings()
