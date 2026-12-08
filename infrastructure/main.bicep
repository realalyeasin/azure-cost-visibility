
targetScope = 'subscription'

param location string = 'germanywestcentral'

param resourceGroupName string = 'rg-costvis-dev-gwc-001'

resource projectResourceGroup 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: resourceGroupName
  location: location
  tags: {
    Project: 'AzureCostVisibility'
    Environment: 'Dev'
    ManagedBy: 'Bicep'
    CostCenter: 'Portfolio'
  }
}

output resourceGroupId string = projectResourceGroup.id
output resourceGroupName string = projectResourceGroup.name
output resourceGroupLocation string = projectResourceGroup.location
