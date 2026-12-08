# Operations and Deployment Guide

## Azure Cost Visibility Dashboard

**Version:** 1.0\
**Date:** 8 December 2026\
**Purpose:** Local development, testing, and portfolio demonstration.

------------------------------------------------------------------------

## 1. Prerequisites

-   Windows 10/11 with PowerShell.
-   Python 3.13.
-   Node.js 22 or a compatible supported release.
-   npm.
-   Git.
-   Docker Desktop for containerized execution.
-   Azure CLI for Azure resource discovery and Blob Storage integration.

The repository root is `F:\Project\Azure\azure-cost-visibility` on the
original development machine. Replace this path if using a different
checkout.

## 2. Local Backend Setup

From the repository root:

``` powershell
py -3.13 -m venv backend\.venv
.\backend\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
pip install pytest httpx
$env:PYTHONPATH="$PWD\backend"
uvicorn app.main:app --reload --app-dir backend
```

Verify:

-   Health endpoint: `http://localhost:8000/health`
-   API documentation: `http://localhost:8000/docs`

Keep this terminal open while using the local Vite frontend.

## 3. Local Frontend Setup

Open a second PowerShell terminal:

``` powershell
cd F:\Project\Azure\azure-cost-visibility\frontend
npm ci
npm run dev
```

Open `http://localhost:5173`.

For a production build:

``` powershell
npm run build
```

## 4. Azure Developer Authentication

Azure integrations use the Azure CLI credential flow during local
development.

Sign in:

``` powershell
az login
```

Check the active subscription:

``` powershell
az account show --output table
```

Set the subscription ID for the current PowerShell session without
printing credentials:

``` powershell
$env:AZURE_SUBSCRIPTION_ID = (az account show --query id --output tsv)
```

Set the storage account name using the deployed account name from your
Azure environment:

``` powershell
$env:AZURE_STORAGE_ACCOUNT_NAME = "<your-storage-account-name>"
```

Set the backend import path if starting the backend in this same
terminal:

``` powershell
$env:PYTHONPATH="$PWD\backend"
```

The developer identity requires appropriate permissions for Resource
Graph queries and Blob Storage data operations. The Blob Storage upload
requires a data-plane role such as Storage Blob Data Contributor at the
appropriate scope.

Never paste access tokens, client secrets, or passwords into source
code, README files, screenshots, or Git commits.

## 5. Docker Compose

From the repository root:

Build:

``` powershell
docker compose build
```

Start:

``` powershell
docker compose up -d
```

Inspect:

``` powershell
docker compose ps
```

View logs:

``` powershell
docker compose logs --tail 100
```

Follow backend logs:

``` powershell
docker compose logs -f backend
```

Stop:

``` powershell
docker compose down
```

Application URLs:

-   Frontend: `http://localhost:5173`
-   Backend: `http://localhost:8000`
-   API documentation: `http://localhost:8000/docs`

**Azure credential note:** The Compose configuration does not
automatically mount the host's Azure CLI login into the backend
container. Azure-dependent endpoints may therefore fail in the container
even when local development works. Do not mount credential directories
or pass tokens into containers as a quick workaround. Use a properly
designed managed identity or secure workload identity for an
Azure-hosted deployment.

## 6. Automated Tests

### Backend

From the repository root with the backend virtual environment activated:

``` powershell
python -m pytest -v
```

### Frontend

``` powershell
cd frontend
npm test
npm run build
```

### CI

The GitHub Actions workflow is located at `.github/workflows/ci.yml`.
Pushes and pull requests targeting the configured main/master branches
trigger the defined test and build jobs.

Review the Actions tab in GitHub to confirm the latest workflow run
completed successfully.

## 7. Monitoring Script

From the repository root with the backend environment available:

``` powershell
$env:PYTHONPATH="$PWD\backend"
python scripts\run_cost_monitoring.py
```

The script generates a local monitoring report under
`data\automation\latest_monitoring_report.json`. Alert history is
maintained under `data\alerts\` when applicable.

The script is a local demonstration. Do not assume it is scheduled
unless a Windows Task Scheduler task has separately been created and
verified.

## 8. API Quick Reference

  Method   Endpoint                              Purpose
  -------- ------------------------------------- ----------------------------
  GET      `/health`                             Health check
  GET      `/api/costs`                          Cost records
  GET      `/api/costs/summary`                  Summary metrics
  GET      `/api/azure/resources`                Azure resource inventory
  GET      `/api/analytics/by-service`           Cost by service
  GET      `/api/analytics/daily-trend`          Daily cost trend
  GET      `/api/analytics/monthly-trend`        Monthly cost trend
  GET      `/api/analytics/monthly-comparison`   Monthly comparison
  GET      `/api/analytics/anomalies`            Anomaly indicators
  GET      `/api/alerts`                         Current alerts
  GET      `/api/alerts/history`                 Alert history
  POST     `/api/storage/upload-analytics`       Upload processed analytics

Use `/docs` for the live OpenAPI schema and request details.

## 9. Troubleshooting

### Backend cannot find the application module

Confirm the repository root is the current directory and set:

``` powershell
$env:PYTHONPATH="$PWD\backend"
```

Start using:

``` powershell
uvicorn app.main:app --reload --app-dir backend
```

### Frontend cannot reach the API

-   Confirm FastAPI is running on port 8000.
-   Confirm the Vite proxy configuration in `frontend/vite.config.ts`.
-   Check the backend terminal for errors.
-   Check browser developer tools for failed network requests.

### Azure authentication fails

Run:

``` powershell
az login
az account show --output table
```

Confirm the intended subscription is selected and the developer identity
has the required access.

### Blob upload says storage account is not configured

Set the environment variable in the same terminal that starts the
backend:

``` powershell
$env:AZURE_STORAGE_ACCOUNT_NAME = "<your-storage-account-name>"
```

### Docker frontend cannot reach backend

Check:

``` powershell
docker compose ps
docker compose logs backend
docker compose logs frontend
```

Verify that Nginx proxies `/api/` to `http://backend:8000/api/` and that
the Compose service is named `backend`.

### Docker Azure endpoints fail

The host Azure CLI login is not automatically available inside the
container. This is an expected limitation of the current local Compose
setup. Use local execution for Azure CLI authenticated operations or
design a secure identity integration before containerized Azure access.

### GitHub Actions fails

Open the repository's Actions tab, select the failed run, and inspect
the failing job and step. Reproduce the corresponding command locally
before changing the workflow.

## 10. Data and Cost Safety

-   The sample cost dataset is illustrative, not actual billing data.
-   The Cost Management Query API integration is incomplete.
-   Do not use sample analytics for financial decisions.
-   Avoid deploying additional Azure services solely to make
    screenshots.
-   Review Azure resource usage and remove resources that are no longer
    needed.
-   Be aware that Azure services may incur charges even when used for a
    portfolio demonstration.

## 11. Pre-Demonstration Checklist

-   [ ] Backend starts and `/health` responds.
-   [ ] Frontend opens and displays the sample-data disclaimer.
-   [ ] Charts and filters render.
-   [ ] API documentation opens.
-   [ ] Backend tests pass.
-   [ ] Frontend tests pass.
-   [ ] Frontend production build succeeds.
-   [ ] Docker Compose starts both containers.
-   [ ] GitHub Actions latest run is green.
-   [ ] No secrets, tokens, `.env` files, or personal data are
    committed.
-   [ ] Screenshots contain no subscription IDs, tenant IDs, access
    tokens, or sensitive account information.
-   [ ] README and architecture documentation match the current
    implementation.

## 12. Shutdown

Stop local development processes with `Ctrl+C`.

Stop Docker containers from the repository root:

``` powershell
docker compose down
```

This stops and removes the Compose containers and network. It does not
delete the Azure resource group or storage account.
