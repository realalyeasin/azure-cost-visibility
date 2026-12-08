# Solution Architecture Document (SAD)

## Azure Cost Visibility Dashboard

**Version:** 1.0\
**Date:** 8 December 2026\
**Project type:** Portfolio / demonstration application\
**Status:** Implemented locally; Azure billing integration remains a
future improvement.

------------------------------------------------------------------------

## 1. Executive Summary

The Azure Cost Visibility Dashboard is a full-stack portfolio
application demonstrating cloud infrastructure provisioning, Azure
resource discovery, data processing, cost analytics, dashboard
development, alert evaluation, containerization, and continuous
integration.

The solution uses a React and TypeScript frontend, a Python FastAPI
backend, Azure Resource Graph for resource discovery, Azure Blob Storage
for processed analytics, and Bicep for infrastructure as code.

**Data accuracy statement:** The cost analytics currently use
illustrative sample records. They are not actual Azure invoices, usage
records, or Cost Management results. The Azure Cost Management Query API
integration was not completed and is explicitly outside the verified
capabilities of this implementation.

## 2. Objectives and Scope

### 2.1 Objectives

-   Demonstrate a complete cloud-oriented application lifecycle.
-   Provision selected Azure infrastructure using Bicep.
-   Discover Azure resources using Azure Resource Graph.
-   Process and aggregate cost-shaped data with Pandas and NumPy.
-   Expose REST endpoints using FastAPI.
-   Present metrics and analytics in a React dashboard.
-   Demonstrate threshold-based alerts and anomaly indicators.
-   Store processed analytics in Azure Blob Storage.
-   Package the application using Docker Compose.
-   Run automated checks through GitHub Actions.

### 2.2 In Scope

-   Local development and demonstration deployment.
-   Azure resource group and storage account provisioning.
-   Private Blob Storage containers for project data.
-   Azure CLI-based authentication during local development.
-   Resource inventory retrieval.
-   Sample-data cost analytics and alert demonstration.
-   Backend, frontend, and API integration tests.
-   Docker build and local container startup.
-   GitHub Actions CI workflow.

### 2.3 Out of Scope

-   Production-grade multi-tenant SaaS operation.
-   Actual Azure billing or invoice accuracy.
-   Completed live Cost Management Query API ingestion.
-   Production identity, secrets, and access governance.
-   High availability, disaster recovery, and service-level objectives.
-   Public cloud hosting of the application.

## 3. Architecture Overview

``` mermaid
flowchart TB
    User[User / Browser]
    Frontend[React + TypeScript + Recharts]
    Nginx[Nginx reverse proxy]
    Backend[FastAPI REST API]
    Cost[Cost and analytics services]
    Alerts[Alert and anomaly services]
    ResourceGraph[Azure Resource Graph]
    Blob[Azure Blob Storage]
    Sample[(Illustrative sample dataset)]
    History[(Local alert history)]
    Azure[(Azure resources)]
    Bicep[Bicep templates]
    CI[GitHub Actions]

    User --> Frontend
    Frontend --> Nginx
    Nginx --> Backend
    Backend --> Cost
    Backend --> Alerts
    Backend --> ResourceGraph
    Cost --> Sample
    Cost --> Blob
    Alerts --> History
    ResourceGraph --> Azure
    Bicep --> Azure
    CI --> Backend
    CI --> Frontend
```

The browser communicates with the frontend. In the Docker deployment,
Nginx serves the compiled frontend and proxies API requests to the
backend container. The backend contains separate services for cost
records, analytics, Azure resource discovery, Blob Storage uploads,
anomalies, and alerts.

## 4. Technology Architecture

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Presentation            React, TypeScript, Vite Dashboard and
                                                  client-side interaction

  Charts and UI           Recharts, Tailwind CSS, Data visualization and
                          Lucide React            styling

  Web server              Nginx                   Static frontend hosting
                                                  and API reverse proxy

  API                     Python, FastAPI,        REST endpoints and data
                          Pydantic                validation

  Analytics               Pandas, NumPy           Grouping, aggregation,
                                                  trend calculations

  Azure identity          Azure Identity / Azure  Local developer
                          CLI credential          authentication

  Resource discovery      Azure Resource Graph    Azure resource
                                                  inventory

  Object storage          Azure Blob Storage SDK  Processed analytics
                                                  JSON

  Infrastructure          Azure Bicep             Repeatable resource
                                                  provisioning

  Containers              Docker, Docker Compose  Local containerized
                                                  execution

  CI                      GitHub Actions          Automated tests and
                                                  frontend build

  Testing                 Pytest, HTTPX, Vitest   Backend and frontend
                                                  verification
  -----------------------------------------------------------------------

## 5. Component Design

### 5.1 Frontend

The frontend is a Vite-based React and TypeScript application. It
presents:

-   KPI summary cards.
-   Cost by service.
-   Daily and monthly trends.
-   Monthly comparison.
-   Azure resource inventory.
-   Cost anomaly indicators.
-   Active alerts and alert history.
-   Cost record filtering.

The frontend accesses backend functionality through the `/api` route. In
local Vite development, the development server proxies API calls to the
FastAPI server. In Docker, Nginx proxies API calls to the backend
service.

### 5.2 Backend

FastAPI exposes health, cost, analytics, Azure resource, storage, and
alert endpoints. Pydantic models validate structured records and alert
configuration.

The service layer separates API routing from business logic. Pandas and
NumPy perform aggregation and statistical calculations.

### 5.3 Azure Resource Discovery

The resource discovery service uses Azure Resource Graph and the Azure
CLI credential flow. The developer must be signed in through Azure CLI
and configure the subscription ID in the backend environment.

Resource discovery is distinct from billing ingestion: successful
resource discovery does not mean actual cost data has been retrieved.

### 5.4 Blob Storage

The storage service uploads a JSON analytics payload to the `processed`
container. The payload includes a generation timestamp, source label,
service-level analytics, and daily trend data.

The storage account is configured for HTTPS-only access, TLS 1.2
minimum, and disabled public blob access. Access is granted through
Azure role-based access control.

### 5.5 Alerts and Anomalies

The alert service compares the latest monthly sample cost against a
demonstration threshold and stores alert history locally. The anomaly
service uses a simple statistical z-score over daily sample totals.

These are demonstration implementations. Their results should not be
used for financial decisions or operational billing actions.

## 6. Data Flow

1.  A user opens the dashboard.
2.  The React application requests summary, analytics, resource, and
    alert data from FastAPI.
3.  FastAPI calls the relevant service modules.
4.  Cost and analytics services read the illustrative sample dataset.
5.  Pandas and NumPy aggregate the records into service, daily, and
    monthly views.
6.  Azure Resource Graph retrieves resource inventory when Azure
    authentication and subscription configuration are available.
7.  The Blob Storage service can upload processed analytics to the
    `processed` container.
8.  Alert evaluation compares the latest sample monthly total with the
    configured threshold and records alert history.
9.  The frontend renders returned data in KPI cards, charts, and tables.

## 7. Infrastructure Design

The infrastructure is deployed in the Germany West Central Azure region.

  -----------------------------------------------------------------------
  Resource                            Purpose
  ----------------------------------- -----------------------------------
  Resource group                      Logical boundary for project
  `rg-costvis-dev-gwc-001`            resources

  Azure Storage Account               Object storage for project
                                      analytics

  `cost-exports` container            Intended location for cost export
                                      files

  `processed` container               Processed analytics output

  `reports` container                 Intended location for generated
                                      reports
  -----------------------------------------------------------------------

The storage account uses Standard LRS and the Hot access tier.
Containers are private. The deployed configuration enforces HTTPS and
TLS 1.2.

The Bicep templates are stored under `infrastructure/`. Review the
templates and parameter files in the repository for the exact deployed
configuration.

## 8. Security Considerations

Implemented controls:

-   Public blob access disabled.
-   HTTPS-only storage traffic.
-   TLS 1.2 minimum.
-   Azure RBAC for Blob Storage data access.
-   Azure CLI credential flow for local development.
-   No credentials should be committed to source control.
-   `.env` files and common local build artifacts are excluded by
    `.dockerignore`.

Known gaps and future controls:

-   Use managed identity when hosting in Azure.
-   Add application-level authentication and authorization.
-   Store secrets in a managed secret store if required.
-   Apply least-privilege RBAC to each runtime identity.
-   Add security scanning and dependency vulnerability checks.
-   Define production logging, retention, and audit requirements.

## 9. Deployment Architecture

### Local development

-   FastAPI runs on port 8000.
-   Vite serves the frontend on port 5173.
-   Vite proxies `/api` and `/health` to FastAPI.

### Docker Compose

-   Backend container exposes port 8000.
-   Frontend container runs Nginx and is published on host port 5173.
-   Nginx proxies API calls to the `backend` Compose service.
-   `docker compose up -d` starts both containers.

Azure CLI credentials from the host are not automatically available
inside the backend container. Therefore, Azure Resource Graph and Blob
Storage operations inside Docker require an explicitly configured secure
credential approach. Do not copy developer tokens into an image.

## 10. Testing and Quality

The repository includes:

-   Backend unit tests using Pytest.
-   API integration tests using FastAPI's test client and HTTPX.
-   Frontend service tests using Vitest.
-   Frontend production build verification.
-   Docker image build and Compose startup checks.
-   GitHub Actions CI for backend tests, frontend tests, and frontend
    build.

The CI workflow does not itself prove a production Azure deployment. It
verifies the configured automated checks.

## 11. Limitations and Risks

1.  Cost records are illustrative sample data.
2.  Cost Management Query API integration is incomplete.
3.  Anomaly detection uses a small demonstration dataset and a simple
    statistical threshold.
4.  Alert evaluation is a local demonstration rather than a production
    notification service.
5.  Docker containers do not automatically inherit host Azure CLI
    authentication.
6.  Production identity, monitoring, availability, and deployment
    controls are not implemented.

## 12. Future Roadmap

-   Complete and validate Azure Cost Management ingestion.
-   Add billing export ingestion and data provenance.
-   Add managed identity for Azure-hosted execution.
-   Add secure user authentication and authorization.
-   Persist alert configuration and history in a managed data store.
-   Add notification delivery and operational monitoring.
-   Add end-to-end browser tests.
-   Deploy to an Azure hosting service only after reviewing cost
    implications.

## 13. Conclusion

The project demonstrates a practical full-stack cloud engineering
workflow: infrastructure as code, Azure resource discovery, backend API
development, data processing, dashboard implementation, object storage,
alert logic, testing, containerization, and CI automation.

Its current sample-data limitation is documented so that the portfolio
accurately distinguishes implemented functionality from future work.
