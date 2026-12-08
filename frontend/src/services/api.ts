
const API_BASE_URL = '/api'

export interface CostSummary {
  total_cost: number
  currency: string
  record_count: number
}

export interface ServiceCost {
  service_name: string
  cost: number
}

export interface DailyCost {
  date: string
  cost: number
}

export interface CostRecord {
  date: string
  service_name: string
  resource_group: string
  resource_name: string
  cost: number
  currency: string
}

export interface AzureResource {
  name: string
  type: string
  resourceGroup: string
  location: string
  id: string
}

export interface AzureResourceResponse {
  count: number
  resources: AzureResource[]
}

export interface CostAnomaly {
  date: string
  cost: number
  average_cost: number
  z_score: number
  severity: string
}

export interface AnomalyResponse {
  count: number
  anomalies: CostAnomaly[]
}
export interface MonthlyCost {
  month: string
  cost: number
}
export interface CostAlert {
  alert_type: string
  message: string
  current_cost: number
  threshold: number
  currency: string
  severity: string
  status: string
  month?: string
}

export interface AlertResponse {
  count: number
  alerts: CostAlert[]
}

export interface AlertHistoryResponse {
  count: number
  history: CostAlert[]
}

async function fetchApi<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`)

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json() as Promise<T>
}

export const getCostSummary = () =>
  fetchApi<CostSummary>('/costs/summary')

export const getServiceCosts = () =>
  fetchApi<ServiceCost[]>('/analytics/by-service')

export const getDailyCosts = () =>
  fetchApi<DailyCost[]>('/analytics/daily-trend')

export const getCostRecords = (filters?: {
  service_name?: string
  start_date?: string
  end_date?: string
}) => {
  const params = new URLSearchParams()

  if (filters?.service_name) {
    params.set('service_name', filters.service_name)
  }

  if (filters?.start_date) {
    params.set('start_date', filters.start_date)
  }

  if (filters?.end_date) {
    params.set('end_date', filters.end_date)
  }

  const query = params.toString()

  return fetchApi<CostRecord[]>(`/costs${query ? `?${query}` : ''}`)
}

export const getAzureResources = () =>
  fetchApi<AzureResourceResponse>('/azure/resources')
export const getCostAnomalies = () =>
  fetchApi<AnomalyResponse>('/analytics/anomalies')
export const getMonthlyCosts = () =>
  fetchApi<MonthlyCost[]>('/analytics/monthly-trend')
export const getAlerts = () =>
  fetchApi<AlertResponse>('/alerts')

export const getAlertHistory = () =>
  fetchApi<AlertHistoryResponse>('/alerts/history')