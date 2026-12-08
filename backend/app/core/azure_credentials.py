
from azure.identity import AzureCliCredential


def get_azure_credential() -> AzureCliCredential:
    """
    Return an Azure credential using the existing Azure CLI login.
    """
    return AzureCliCredential()
