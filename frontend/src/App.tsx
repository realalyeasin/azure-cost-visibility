
import { useEffect, useState } from 'react'
import {
  Activity,
  Cloud,
  Database,
  DollarSign,
  LayoutDashboard,
  Server,
  Settings,
  TrendingUp,
  MapPin,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import {
  getCostSummary,
  getServiceCosts,
  getDailyCosts,
  getCostRecords,
  getAzureResources,
  getCostAnomalies,
  getMonthlyCosts,
  getAlerts,
  getAlertHistory,
  type CostAlert,
  type MonthlyCost,
  type CostAnomaly,
  type AzureResource,
  type CostSummary,
  type ServiceCost,
  type DailyCost,
  type CostRecord,
} from './services/api'

function App() {
  const [summary, setSummary] = useState<CostSummary | null>(null)
  const [services, setServices] = useState<ServiceCost[]>([])
  const [dailyCosts, setDailyCosts] = useState<DailyCost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [resources, setResources] = useState<AzureResource[]>([])
  const [resourceLoading, setResourceLoading] = useState(true)
  const [resourceError, setResourceError] = useState<string | null>(null)
  const [costRecords, setCostRecords] = useState<CostRecord[]>([])
  const [selectedService, setSelectedService] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [anomalies, setAnomalies] = useState<CostAnomaly[]>([])
  const [anomalyLoading, setAnomalyLoading] = useState(true)
  const [monthlyCosts, setMonthlyCosts] = useState<MonthlyCost[]>([])
  const [alerts, setAlerts] = useState<CostAlert[]>([])
  const [alertHistory, setAlertHistory] = useState<CostAlert[]>([])

  async function loadDashboard() {
    try {
      setLoading(true)
      setRefreshing(true)
      setError(null)

      const [summaryData, serviceData, dailyData, recordData, anomalyData, monthlyData, alertData, historyData] =
        await Promise.all([
          getCostSummary(),
          getServiceCosts(),
          getDailyCosts(),
          getCostRecords(),
          getCostAnomalies(),
          getMonthlyCosts(),
          getAlerts(),
          getAlertHistory(),
        ])


      setSummary(summaryData)
      setServices(serviceData)
      setDailyCosts(dailyData)
      setCostRecords(recordData)
      setAnomalies(anomalyData.anomalies)
      setAnomalyLoading(false)
      setMonthlyCosts(monthlyData)
      setAlerts(alertData.alerts)
      setAlertHistory(historyData.history)

      try {
        setResourceLoading(true)
        setResourceError(null)

        const resourceData = await getAzureResources()
        setResources(resourceData.resources)
      } catch (err) {
        setResourceError(
          err instanceof Error
            ? err.message
            : 'Unable to load Azure resources',
        )
      } finally {
        setResourceLoading(false)
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard data',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  const formatCurrency = (value: number, currency = 'EUR') =>
    new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency,
    }).format(value)

  const availableServices = [
    ...new Set(costRecords.map((record) => record.service_name)),
  ]

  const filteredRecords = costRecords.filter((record) => {
    const matchesService =
      !selectedService || record.service_name === selectedService

    const matchesStartDate =
      !startDate || record.date >= startDate

    const matchesEndDate =
      !endDate || record.date <= endDate

    return matchesService && matchesStartDate && matchesEndDate
  })

  const totalCost = summary?.total_cost ?? 0

  const metrics = [
    {
      title: 'Total Cloud Cost',
      value: summary
        ? formatCurrency(totalCost, summary.currency)
        : '—',
      description: 'From backend analytics',
      icon: DollarSign,
    },
    {
      title: 'Cost Anomalies',
      value: anomalyLoading ? '...' : anomalies.length.toString(),
      description: 'Unusually high-cost days',
      icon: AlertTriangle,
    },
    {
      title: 'Cost Records',
      value: summary?.record_count.toString() ?? '—',
      description: 'Records processed',
      icon: Database,
    },
    {
      title: 'Services Tracked',
      value: services.length.toString(),
      description: 'Services in cost data',
      icon: Cloud,
    },
    {
      title: 'Azure Resources',
      value: resourceLoading ? '...' : resources.length.toString(),
      description: 'Retrieved from Azure Resource Graph',
      icon: Server,
    },
  ]

  //const maxCost = Math.max(...services.map((service) => service.cost), 0)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 md:flex">
      <aside className="w-full border-b border-slate-800 bg-slate-900 p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="mb-10 flex items-center gap-3">
          <Cloud className="text-sky-400" size={30} />
          <div>
            <h1 className="font-bold">CloudCost</h1>
            <p className="text-xs text-slate-400">Azure Visibility</p>
          </div>
        </div>

        <nav className="space-y-2">
          <div className="flex items-center gap-3 rounded-lg bg-sky-500/10 p-3 text-sky-400">
            <LayoutDashboard size={19} />
            Dashboard
          </div>
          <div className="flex items-center gap-3 p-3 text-slate-400">
            <Activity size={19} />
            Cost Analytics
          </div>
          <div className="flex items-center gap-3 p-3 text-slate-400">
            <Server size={19} />
            Resources
          </div>
          <div className="flex items-center gap-3 p-3 text-slate-400">
            <Settings size={19} />
            Settings
          </div>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-6 md:p-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Azure Cost Dashboard</h2>
            <p className="mt-1 text-sm text-slate-400">
              Cloud spending and resource visibility
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-300">
              Illustrative sample data · Not actual billing
            </span>

            <button
              onClick={() => void loadDashboard()}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </header>

        {loading && (
          <p className="mb-6 text-sm text-sky-400">
            Loading dashboard data...
          </p>
        )}

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            Could not load dashboard data: {error}
          </div>
        )}

        <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon

            return (
              <article
                key={metric.title}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm text-slate-400">{metric.title}</p>
                  <Icon className="text-sky-400" size={21} />
                </div>

                <p className="text-2xl font-bold">{metric.value}</p>

                <p className="mt-2 text-xs text-slate-500">
                  {metric.description}
                </p>
              </article>
            )
          })}
        </section>
        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex items-center gap-3">
            <AlertTriangle className="text-amber-400" size={22} />
            <div>
              <h3 className="font-semibold">Cost Anomaly Detection</h3>
              <p className="text-xs text-slate-400">
                Statistical analysis of daily spending
              </p>
            </div>
          </div>

          {anomalyLoading ? (
            <p className="text-sm text-sky-400">
              Analyzing daily costs...
            </p>
          ) : anomalies.length === 0 ? (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
              <p className="font-medium text-emerald-400">
                No unusual cost spikes detected
              </p>
              <p className="mt-1 text-sm text-slate-400">
                No daily costs exceeded the configured statistical threshold.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {anomalies.map((anomaly) => (
                <div
                  key={anomaly.date}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
                >
                  <div>
                    <p className="font-medium text-amber-300">
                      Unusual spending detected
                    </p>
                    <p className="text-sm text-slate-400">
                      Date: {anomaly.date}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-white">
                      {formatCurrency(anomaly.cost)}
                    </p>
                    <p className="text-xs text-slate-400">
                      Z-score: {anomaly.z_score}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-6 flex items-center gap-2">
              <TrendingUp className="text-sky-400" size={20} />
              <h3 className="font-semibold">Cost by Azure Service</h3>
            </div>

            {services.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={services}
                  layout="vertical"
                  margin={{ left: 15, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    type="number"
                    stroke="#94a3b8"
                    tickFormatter={(value) => `€${Number(value).toFixed(2)}`}
                  />
                  <YAxis
                    type="category"
                    dataKey="service_name"
                    width={130}
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      'Cost',
                    ]}
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar
                    dataKey="cost"
                    fill="#38bdf8"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-slate-400">
                {loading ? 'Loading services...' : 'No service data available.'}
              </p>
            )}
          </article>

          <article className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-6 flex items-center gap-2">
              <Activity className="text-sky-400" size={20} />
              <h3 className="font-semibold">Daily Cost Trend</h3>
            </div>

            {dailyCosts.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={dailyCosts}
                  margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="date"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tickFormatter={(value) => `€${Number(value).toFixed(2)}`}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      'Daily cost',
                    ]}
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cost"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ fill: '#38bdf8', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-slate-400">
                {loading ? 'Loading daily costs...' : 'No daily cost data available.'}
              </p>
            )}
          </article>
        </section>
        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold">Cost Records</h3>
            <p className="mt-1 text-sm text-slate-400">
              Filter and explore individual cost entries
            </p>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Azure service
              </label>
              <select
                value={selectedService}
                onChange={(event) => setSelectedService(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm text-white"
              >
                <option value="">All services</option>
                {availableServices.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                Start date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-400">
                End date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm text-white"
              />
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Showing {filteredRecords.length} of {costRecords.length} records
            </p>

            <button
              onClick={() => {
                setSelectedService('')
                setStartDate('')
                setEndDate('')
              }}
              className="text-sm text-sky-400 hover:text-sky-300"
            >
              Clear filters
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-700 text-slate-400">
                <tr>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Service</th>
                  <th className="px-3 py-3">Resource</th>
                  <th className="px-3 py-3">Resource group</th>
                  <th className="px-3 py-3 text-right">Cost</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record, index) => (
                  <tr
                    key={`${record.date}-${record.resource_name}-${index}`}
                    className="border-b border-slate-800 hover:bg-slate-800/50"
                  >
                    <td className="px-3 py-4 text-slate-400">
                      {record.date}
                    </td>
                    <td className="px-3 py-4 text-slate-200">
                      {record.service_name}
                    </td>
                    <td className="px-3 py-4 text-slate-400">
                      {record.resource_name}
                    </td>
                    <td className="px-3 py-4 text-slate-400">
                      {record.resource_group}
                    </td>
                    <td className="px-3 py-4 text-right font-medium text-slate-200">
                      {new Intl.NumberFormat('de-DE', {
                        style: 'currency',
                        currency: record.currency,
                      }).format(record.cost)}
                    </td>
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-8 text-center text-slate-400"
                    >
                      No matching cost records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <br></br>
        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">
                Cost Alerts
              </h3>
              <p className="text-sm text-slate-400">
                Monthly spending threshold monitoring
              </p>
            </div>

            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm text-amber-400">
              {alerts.length} Active
            </span>
          </div>

          {alerts.length === 0 ? (
            <p className="rounded-lg border border-slate-800 p-4 text-sm text-slate-400">
              No active cost alerts. Spending is below the configured threshold.
            </p>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <div
                  key={`${alert.alert_type}-${alert.month ?? index}`}
                  className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4"
                >
                  <p className="font-medium text-amber-300">
                    {alert.message}
                  </p>
                  <p className="mt-2 text-sm text-slate-300">
                    Current cost: {formatCurrency(alert.current_cost)}
                  </p>
                  <p className="text-sm text-slate-400">
                    Threshold: {formatCurrency(alert.threshold)}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-slate-800 pt-4">
            <h4 className="mb-3 text-sm font-semibold text-slate-300">
              Alert History ({alertHistory.length})
            </h4>

            {alertHistory.length === 0 ? (
              <p className="text-sm text-slate-500">
                No historical alerts recorded.
              </p>
            ) : (
              <div className="space-y-2">
                {alertHistory.map((alert, index) => (
                  <div
                    key={`${alert.alert_type}-${alert.month ?? index}`}
                    className="flex flex-wrap justify-between gap-2 text-sm"
                  >
                    <span className="text-slate-400">
                      {alert.month ?? 'Unknown month'}
                    </span>
                    <span className="text-slate-300">
                      {formatCurrency(alert.current_cost)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <br />
        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5">
            <h3 className="font-semibold text-white">
              Monthly Spending Trend
            </h3>
            <p className="text-sm text-slate-400">
              Total cloud spending grouped by month
            </p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyCosts}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />
                <XAxis
                  dataKey="month"
                  stroke="#94a3b8"
                />
                <YAxis
                  stroke="#94a3b8"
                  tickFormatter={(value) => `€${value}`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    'Monthly Cost',
                  ]}
                />
                <Bar
                  dataKey="cost"
                  fill="#38bdf8"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>


        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Azure Resource Inventory</h3>
              <p className="mt-1 text-sm text-slate-400">
                Resources retrieved from your Azure subscription
              </p>
            </div>

            <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs text-sky-400">
              {resources.length} resources
            </span>
          </div>

          {resourceLoading ? (
            <p className="text-sm text-sky-400">Loading Azure resources...</p>
          ) : resourceError ? (
            <p className="text-sm text-red-400">{resourceError}</p>
          ) : resources.length === 0 ? (
            <p className="text-sm text-slate-400">No Azure resources found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700 text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Resource name</th>
                    <th className="px-3 py-3">Resource type</th>
                    <th className="px-3 py-3">Resource group</th>
                    <th className="px-3 py-3">Location</th>
                  </tr>
                </thead>

                <tbody>
                  {resources.map((resource) => (
                    <tr
                      key={resource.id}
                      className="border-b border-slate-800 hover:bg-slate-800/50"
                    >
                      <td className="px-3 py-4 font-medium text-slate-200">
                        {resource.name}
                      </td>
                      <td className="px-3 py-4 text-slate-400">
                        {resource.type}
                      </td>
                      <td className="px-3 py-4 text-slate-400">
                        {resource.resourceGroup}
                      </td>
                      <td className="px-3 py-4">
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <MapPin size={14} />
                          {resource.location}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="mt-8 text-xs text-slate-500">
          Azure Cost Visibility · Portfolio Project · Development Environment
        </footer>
      </main>
    </div>
  )
}

export default App
