# Azure Cost Visibility Dashboard

A full-stack cloud cost visibility and analytics platform built with **Microsoft Azure, Python FastAPI, React, TypeScript, Docker, and Bicep**.

The project demonstrates cloud infrastructure provisioning, Azure resource discovery, cost analytics, interactive dashboards, automated monitoring, alerting, containerization, and CI workflows.

> **Project status:** Portfolio / demonstration project. The dashboard currently uses illustrative sample cost data. It does not represent actual Azure billing charges.

---

## 1. Project Overview

Azure Cost Visibility Dashboard is designed to provide a centralized view of cloud resource information and cost analytics.

The application combines a Python backend with a React-based frontend to present cost summaries, service-level spending, spending trends, Azure resource inventory, anomaly indicators, and configurable cost alerts.

The infrastructure is provisioned using Azure Bicep, while Docker Compose provides a reproducible local deployment environment.

## 2. Key Features

- **Cost Overview:** Total cost, record count, tracked services, and resource inventory.
- **Cost Analytics:** Service-level cost distribution and daily/monthly spending trends.
- **Azure Resource Discovery:** Retrieve Azure resources using Azure Resource Graph.
- **Cost Anomaly Detection:** Demonstration-grade statistical anomaly detection.
- **Cost Alerts:** Threshold-based monthly cost monitoring and alert history.
- **Data Processing:** Cost aggregation and analysis using Pandas and NumPy.
- **Azure Blob Storage:** Upload processed analytics as JSON.
- **Interactive Dashboard:** React and TypeScript interface with charts and filters.
- **Infrastructure as Code:** Azure resources provisioned using Bicep.
- **Containerization:** Docker images and Docker Compose.
- **Continuous Integration:** GitHub Actions workflow for backend tests, frontend tests, and frontend builds.

## 3. Architecture

```mermaid
flowchart TD
    U[User] --> FE[React + TypeScript Dashboard]
    FE --> API[FastAPI Backend]

    API --> COST[Cost Analytics Services]
    API --> ARG[Azure Resource Graph]
    API --> ALERT[Alert and Anomaly Services]

    COST --> DATA[Illustrative Cost Dataset]
    COST --> PROCESS[Pandas and NumPy]
    PROCESS --> BLOB[Azure Blob Storage]

    ARG --> AZURE[Azure Resources]

    ALERT --> HISTORY[Alert History]

    INFRA[Bicep Infrastructure] --> AZURE
    DOCKER[Docker Compose] --> FE
    DOCKER --> API
    CI[GitHub Actions] --> TESTS[Automated Tests]
```

## 4. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI and Styling | Tailwind CSS, Lucide React |
| Charts | Recharts |
| Backend | Python, FastAPI, Pydantic |
| Data Analytics | Pandas, NumPy |
| Cloud Platform | Microsoft Azure |
| Azure Integration | Azure Resource Graph, Azure SDK, Azure Identity |
| Storage | Azure Blob Storage |
| Infrastructure as Code | Bicep |
| Containerization | Docker, Docker Compose |
| CI | GitHub Actions |
| Backend Testing | Pytest, HTTPX |
| Frontend Testing | Vitest |
| Version Control | Git, GitHub |

## 5. Dashboard Capabilities

The dashboard includes:

- Overall cloud cost summary
- Cost by Azure service
- Daily cost trends
- Monthly cost trends
- Monthly cost comparison
- Azure resource inventory
- Cost anomaly indicators
- Active cost alerts
- Alert history
- Date and service filters

## 6. Project Structure

```text
azure-cost-visibility/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   └── services/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
│
├── data/
│   └── sample/
│
├── docs/
│   ├── architecture/
│   └── operations/
│
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
│
├── infrastructure/
│   ├── modules/
│   └── parameters/
│
├── screenshots/
│
├── scripts/
│
├── docker-compose.yml
├── pytest.ini
├── LICENSE
└── README.md
```

## 7. Local Installation and Execution

### Prerequisites

- Python 3.13
- Node.js 22 or compatible supported version
- npm
- Git
- Docker Desktop (optional for containerized execution)
- Azure CLI (for Azure integration)

### Clone the repository

```powershell
git clone https://github.com/realalyeasin/azure-cost-visibility.git
cd azure-cost-visibility
```

### Run the backend

```powershell
py -3.13 -m venv backend\.venv
.\backend\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
pip install pytest httpx
$env:PYTHONPATH="$PWD\backend"
uvicorn app.main:app --reload --app-dir backend
```

Backend API:

`http://localhost:8000`

Interactive API documentation:

`http://localhost:8000/docs`

### Run the frontend

Open another PowerShell terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Frontend:

`http://localhost:5173`

### Run with Docker Compose

From the project root:

```powershell
docker compose build
docker compose up -d
```

Access the application:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- API documentation: `http://localhost:8000/docs`

Stop the containers:

```powershell
docker compose down
```

## 8. Azure Infrastructure

The infrastructure is provisioned using Bicep.

The project includes:

- Azure Resource Group
- Azure Storage Account
- Private Blob Storage containers:
  - `cost-exports`
  - `processed`
  - `reports`
- Resource tagging
- HTTPS-only storage configuration
- TLS 1.2 minimum

Azure Resource Graph integration is used to discover deployed Azure resources.

Azure authentication during local development uses Azure CLI credentials.

## 9. API Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /health` | Application health |
| `GET /api/costs` | Retrieve cost records |
| `GET /api/costs/summary` | Cost summary |
| `GET /api/azure/resources` | Azure resource inventory |
| `GET /api/analytics/by-service` | Service cost analytics |
| `GET /api/analytics/daily-trend` | Daily cost trends |
| `GET /api/analytics/monthly-trend` | Monthly cost trends |
| `GET /api/analytics/monthly-comparison` | Monthly comparison |
| `GET /api/analytics/anomalies` | Cost anomaly detection |
| `GET /api/alerts` | Current cost alerts |
| `GET /api/alerts/history` | Alert history |
| `POST /api/storage/upload-analytics` | Upload processed analytics |

## 10. Testing

Backend tests:

```powershell
python -m pytest -v
```

Frontend tests:

```powershell
cd frontend
npm test
```

Frontend production build:

```powershell
npm run build
```

The project includes backend unit tests, API integration tests, and frontend service tests.

## 11. Automation and Monitoring

A Python monitoring script is available:

```powershell
python scripts/run_cost_monitoring.py
```

The script generates a monitoring report containing monthly cost information and alert evaluation results.

The application also maintains alert history for demonstration purposes.

## 12. Current Limitations and Future Improvements

The following improvements are potential future development tasks:

- Integrate and validate live Azure Cost Management Query API data.
- Replace illustrative cost records with actual billing exports.
- Add secure application-level authentication and authorization.
- Add configurable alert thresholds through the frontend.
- Expand anomaly detection with larger historical datasets.
- Add production deployment and managed identity support.
- Expand automated end-to-end testing.

**Important:** Cost Management Query API integration was not completed in this implementation. The dashboard's sample cost analytics must not be interpreted as actual Azure charges.

## 13. Learning Outcomes

This project demonstrates practical experience with:

- Azure cloud infrastructure and resource management
- Infrastructure as Code using Bicep
- Python backend development and REST APIs
- Azure identity and resource discovery
- Cloud storage integration
- Data processing and analytics
- React and TypeScript dashboard development
- Docker-based application deployment
- Automated testing and CI workflows
- Cloud monitoring and cost alert concepts

## 14. License

This project is distributed under the license included in the repository.

---

**Author:** [Al Yeasin](https://github.com/realalyeasin)

**Repository:** https://github.com/realalyeasin/azure-cost-visibility