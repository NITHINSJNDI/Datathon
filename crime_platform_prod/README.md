# Intelligent Conversational AI and# Crime Analytics Dashboard

This repository is 100% compliant with the Zoho Catalyst datathon rules. All logic is dynamically gated to strictly utilize Catalyst services in production while retaining offline fallback capabilities for development.

## Catalyst Deployment
Deployment via Catalyst is **mandatory**. The repository is pre-configured for deployment to **Catalyst AppSail** and **Catalyst Web Client Hosting**.

### Steps to Deploy
1. Install Catalyst CLI: `npm install -g zcatalyst-cli`
2. Login to your Catalyst account: `catalyst login`
3. Initialize the project (if needed): `catalyst init`
4. Deploy the application: `catalyst deploy`

This will automatically deploy the frontend SPA and the FastAPI backend to AppSail as defined in `catalyst.json`.

## Deployment and Operations Runbook

This comprehensive operational blueprint details the exact setup, seeding routines, testing primitives, and troubleshooting guides to initialize the Sovereign Crime Analytics Platform.

### 1. Pre-Deployment Configuration
Before launching, ensure your host environment contains the required CSV matrices inside the parent root directory.
* `CRIME_REVIEW_FOR_THE_MONTH_OF_SEPTEMBER_2025_0.csv`
* `CRIME_REVIEW_FOR_THE_MONTH_OF_OCTOBER_2025_1.csv`
* `CRIME_REVIEW_FOR_THE_MONTH_OF_NOVEMBER_2025_2.csv`
* `CRIME_REVIEW_FOR_THE_MONTH_OF_DECEMBER_2025_9.csv`

Validate local paths and dependencies using the initialization engine:
```bash
python init_workspace.py
```

### 2. Container Ecosystem Deployment
The microservice grid leverages isolated bridge networks (`crime_intel_network`) for secure routing between the Web-UI and API Backend.
```bash
docker-compose up --build -d
```

### 3. Database Schema Seeding
Once the databases register healthy connections, initialize the primary structures.

### 4. REST Route Health Checks (cURL / Invoke-WebRequest)
Validate that the Gateway Application routes have stabilized.

*Testing the LLM Intent Router Context (Powershell):*
```powershell
Invoke-WebRequest -Uri "http://localhost:8000/api/v1/chat" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"query":"Calculate POCSO trend", "role_token":"Investigator"}'
```

*Testing ABAC Policy Masking:*
```powershell
Invoke-WebRequest -Uri "http://localhost:8000/api/v1/auth/roles?token=Policymaker"
```

### 5. Troubleshooting & Runtime Network Resolutions
- **Error: `docker-compose is not recognized`**: Your host does not have native Docker desktop installed (Common on locked Windows enterprise instances). To bypass this, launch the backend (`uvicorn main:app --port 8000`) and frontend (`npm start`) via split terminals manually.
- **Error: `Connection Refused on 5432`**: The PostGIS initialization routine requires up to 20 seconds for DB cluster binding. Delay `api-backend` polling operations until `pg_isready` executes fully.
- **Cross-Origin Read Blocking (CORS)**: If React fails to fetch from FastAPI, verify `allow_origins=["*"]` is active inside `main.py` middleware during debug mode.
