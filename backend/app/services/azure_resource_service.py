
from azure.mgmt.resourcegraph import ResourceGraphClient
from azure.mgmt.resourcegraph.models import (
    QueryRequest,
    QueryRequestOptions,
)

from app.core.azure_credentials import get_azure_credential
from app.core.config import settings


def get_azure_resources() -> list[dict]:
    subscription_id = settings.AZURE_SUBSCRIPTION_ID

    if not subscription_id:
        raise ValueError("Azure subscription ID is not configured")

    credential = get_azure_credential()
    client = ResourceGraphClient(credential)

    query = """
    Resources
    | project name, type, resourceGroup, location, id
    | order by type asc
    """

    request = QueryRequest(
        subscriptions=[subscription_id],
        query=query,
        options=QueryRequestOptions(
            result_format="objectArray"
        ),
    )

    response = client.resources(request)

    return response.data
