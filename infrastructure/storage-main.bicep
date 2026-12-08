
targetScope = 'resourceGroup'

module storage './modules/storage.bicep' = {
  name: 'costvis-storage-deployment'
  params: {
    location: resourceGroup().location
  }
}

output storageAccountName string = storage.outputs.storageAccountName
output storageAccountId string = storage.outputs.storageAccountId
output blobEndpoint string = storage.outputs.blobEndpoint
