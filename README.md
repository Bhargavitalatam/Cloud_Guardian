<div align="center">

# ☁️ CloudGuardian

### Cloud Reliability, Incident Management & Auto-Recovery Platform

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-24-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-1.28-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?style=for-the-badge&logo=prometheus&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-F46800?style=for-the-badge&logo=grafana&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2024-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

---

A production-grade **Site Reliability Engineering** dashboard that demonstrates real-world cloud operations including Kubernetes orchestration, auto-healing, CI/CD pipelines, incident management, and auto-scaling — all with **step-by-step animated timelines**.

[🔗 Live Demo](#-quick-start) · [📖 Documentation](#-architecture) · [🚀 Deploy](#-deployment)

---

</div>

## 🎯 What is CloudGuardian?

CloudGuardian is **not** a to-do app or e-commerce site. It's a **Cloud Operations Center** built for SRE teams to monitor, manage, and recover production systems in real-time.

> **Recruiter Experience:** Click one button → watch a 15-step incident lifecycle unfold in real-time → see Kubernetes self-heal, Prometheus alert, and auto-scaling respond — all within 30 seconds.

---

## 📸 Dashboard Preview

```
┌──────────────────────────────────────────────────────────────────────┐
│  ☁️ CLOUDGUARDIAN          SRE Platform     ● LIVE  prod-east-1    │
├──────────┬───────────────────────────────────────────────────────────┤
│          │                                                           │
│ Overview │  Cluster Overview                    ALL SYSTEMS OPERATIONAL
│ Monitor  │                                                           │
│ Ops  ●   │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│ Events   │  │ Pods     │ │ CPU      │ │ Memory   │ │ Disk     │   │
│ Incidents│  │ 15 / 15  │ │ 45%      │ │ 62%      │ │ 35%      │   │
│ Alerts   │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │
│          │                                                           │
│          │  ┌─────────────────────────┐  ┌───────────────────────┐  │
│ ───────  │  │ Service Mesh            │  │  Health Score         │  │
│ K8s v1.28│  │ ● api-gateway  ● order  │  │      ╭────╮          │  │
│ 3N / 15P │  │ ● payment     ● auth   │  │     │ 98% │          │  │
│          │  │ ● cache       ● queue  │  │      ╰────╯          │  │
│          │  └─────────────────────────┘  └───────────────────────┘  │
└──────────┴───────────────────────────────────────────────────────────┘
```

---

## ⚡ Features

### 🔴 Incident Management & Auto-Recovery
Click **"Trigger Service Failure"** and watch:

```
22:10:01  [INCIDENT]  payment-service crashed unexpectedly
22:10:02  [ALERT]     Severity: CRITICAL
22:10:03  [INCIDENT]  Running Pods: 15/15 → 14/15
22:10:04  [SYSTEM]    Prometheus detected service failure via health probe
22:10:05  [ALERT]     AlertManager generated CRITICAL alert
22:10:06  [ALERT]     PagerDuty notification dispatched
22:10:07  [RECOVERY]  Kubernetes initiated auto-recovery
22:10:08  [RECOVERY]  Failed pod terminated successfully
22:10:09  [RECOVERY]  ReplicaSet creating new pod for payment-service
22:10:10  [RECOVERY]  New pod created successfully
22:10:11  [RECOVERY]  Running Pods: 14/15 → 15/15
22:10:12  [RECOVERY]  Health checks passed - liveness & readiness probes OK
22:10:13  [RESOLVED]  Service restored: payment-service
22:10:14  [RESOLVED]  Incident closed automatically
22:10:15  [RESOLVED]  Cluster Healthy ✓
```

### 🚀 CI/CD Pipeline
Click **"Deploy New Version"** and watch:

```
22:10:01  [DEPLOY]  Developer pushed code to main branch
22:10:02  [DEPLOY]  GitHub Actions workflow triggered
22:10:03  [DEPLOY]  GitHub Actions Started
22:10:04  [DEPLOY]  Linting and code validation passed
22:10:05  [DEPLOY]  Unit tests: 142/142 passed
22:10:06  [DEPLOY]  Integration tests: 38/38 passed
22:10:07  [DEPLOY]  Code coverage: 87.3% - threshold met
22:10:08  [DEPLOY]  Docker image built: cloudguardian:v2.7.9
22:10:09  [DEPLOY]  Docker image scanned for vulnerabilities - 0 critical
22:10:10  [DEPLOY]  Docker image published to registry
22:10:11  [DEPLOY]  Kubernetes Deployment Started
22:10:12  [DEPLOY]  kubectl apply -f deployment.yaml
22:10:13  [DEPLOY]  Rolling Update Started
22:10:14  [DEPLOY]  Old pods terminating: v2.2.18
22:10:15  [DEPLOY]  New pods starting: v2.7.9
22:10:16  [DEPLOY]  Health checks completed - all pods ready
22:10:17  [DEPLOY]  Zero downtime deployment successful
22:10:18  [RESOLVED] Version updated: v2.2.18 → v2.7.9
22:10:19  [RESOLVED] Production Environment Updated Successfully ✓
```

### 📈 Auto Scaling
Click **"Trigger High Traffic"** and watch:

```
22:10:01  [ALERT]    Traffic increased by 400%
22:10:02  [ALERT]    CPU Usage: 97%
22:10:03  [SYSTEM]   Prometheus detected request rate spike
22:10:04  [ALERT]    Critical Alert Generated
22:10:05  [SCALING]  Auto Scaling Started
22:10:06  [SCALING]  HorizontalPodAutoscaler evaluating metrics
22:10:07  [SCALING]  3 New Pods Created
22:10:08  [SCALING]  Pods scheduling on nodes with capacity
22:10:09  [SCALING]  Traffic Distributed Successfully
22:10:10  [RESOLVED] CPU Usage reduced to 48%
22:10:11  [RESOLVED] Pod Autoscaler stabilized
22:10:12  [RESOLVED] Cluster Healthy ✓
```

---

## 🛠️ All Operations

| Operation | What It Demonstrates |
|-----------|---------------------|
| Trigger Service Failure | Kubernetes self-healing, pod restart, auto-recovery |
| Trigger High CPU Usage | Prometheus metrics, HPA scaling, resource management |
| Trigger High Traffic | AlertManager, load balancing, pod autoscaling |
| Deploy New Version | GitHub Actions, Docker build, rolling deployment |
| Rolling Update | Zero-downtime deployment, pod-by-pod rollout |
| Restart Failed Service | Graceful pod restart, health probes |
| View Cluster Logs | Kubernetes logging, application monitoring |
| Generate Incident | Multi-service incident, runbook automation |
| Trigger Auto Scaling | Manual HPA, resource balancing |
| Perform Health Check | Liveness/readiness probes across all services |
| Generate Alert | Prometheus alerting pipeline, notification routing |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CloudGuardian                            │
├─────────────────────────┬───────────────────────────────────────┤
│       Frontend          │              Backend                   │
│  ┌───────────────────┐  │  ┌─────────────────────────────────┐  │
│  │  React 18         │  │  │  FastAPI (Python 3.11)          │  │
│  │  Tailwind CSS     │  │  │  WebSocket Real-time Events     │  │
│  │  Vite             │◄─┼─►│  REST API + Step-by-Step Engine │  │
│  │  Lucide Icons     │  │  │  Cluster State Management       │  │
│  └───────────────────┘  │  └─────────────────────────────────┘  │
│  Port: 5173             │  Port: 8000                          │
├─────────────────────────┴───────────────────────────────────────┤
│                     Infrastructure                              │
│  ┌──────────┐  ┌────────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Docker   │  │ Kubernetes │  │ GitHub   │  │ Prometheus   │  │
│  │ Compose  │  │ + Minikube │  │ Actions  │  │ + Grafana    │  │
│  └──────────┘  └────────────┘  └──────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| [Node.js](https://nodejs.org/) | 18+ | Frontend runtime |
| [Python](https://python.org/) | 3.11+ | Backend runtime |
| [Docker](https://docker.com/) | 24+ | Containerization (optional) |
| [Minikube](https://minikube.sigs.k8s.io/) | 1.32+ | Local Kubernetes (optional) |

---

### 🔧 Option 1: Run Locally (Recommended)

**Step 1 — Clone the repository**

```bash
git clone https://github.com/Bhargavitalatam/Cloud_Guardian.git
cd Cloud_Guardian
```

**Step 2 — Start the Backend**

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Linux/Mac
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Backend is now running at **http://localhost:8000**

**Step 3 — Start the Frontend**

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend is now running at **http://localhost:5173**

**Step 4 — Open and Demo**

Open **http://localhost:5173** in your browser and click **Operations** in the sidebar.

---

### 🐳 Option 2: Docker Compose

```bash
git clone https://github.com/Bhargavitalatam/Cloud_Guardian.git
cd Cloud_Guardian

docker-compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:8000 |

---

### ☸️ Option 3: Kubernetes (Minikube)

```bash
# Start Minikube cluster
minikube start

# Build Docker images inside Minikube
eval $(minikube docker-env)
docker build -t cloudguardian-backend:latest ./backend
docker build -t cloudguardian-frontend:latest ./frontend

# Apply Kubernetes manifests
kubectl apply -f k8s/

# Get the service URL
minikube service cloudguardian-frontend --url
```

**Kubernetes Resources Created:**

| Resource | Description |
|----------|-------------|
| `Deployment` (backend) | 2 replicas, liveness/readiness probes |
| `Deployment` (frontend) | 2 replicas with Nginx |
| `Service` (backend) | ClusterIP internal service |
| `Service` (frontend) | LoadBalancer external access |
| `HPA` | Auto-scale backend 2-10 pods (CPU 70%) |
| `Ingress` | Route traffic to frontend/backend |

---

## 📁 Project Structure

```
Cloud_Guardian/
│
├── backend/
│   ├── main.py                 # FastAPI + WebSocket + Step Engine
│   ├── requirements.txt        # Python dependencies
│   └── Dockerfile             # Backend container
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main router
│   │   ├── hooks.js           # WebSocket + API hooks
│   │   ├── index.css          # Tailwind + animations
│   │   └── components/
│   │       ├── Sidebar.jsx        # Navigation
│   │       ├── Header.jsx         # Live status bar
│   │       ├── Dashboard.jsx      # Cluster overview
│   │       ├── ClusterVisual.jsx  # Service mesh grid
│   │       ├── Monitoring.jsx     # Resource gauges
│   │       ├── OperationsPanel.jsx # Operation buttons
│   │       ├── OperationTimeline.jsx # Animated timeline
│   │       ├── EventsTimeline.jsx  # Event stream
│   │       ├── Incidents.jsx      # Incident cards
│   │       └── Alerts.jsx         # Alert management
│   ├── Dockerfile             # Frontend container
│   ├── nginx.conf             # Reverse proxy config
│   └── package.json           # Node dependencies
│
├── k8s/
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   ├── frontend-service.yaml
│   ├── hpa.yaml               # HorizontalPodAutoscaler
│   └── ingress.yaml           # Ingress routing
│
├── .github/workflows/
│   └── ci-cd.yaml            # GitHub Actions pipeline
│
├── docker-compose.yml         # Multi-container setup
└── README.md
```

---

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18 | Component-based UI |
| **Styling** | Tailwind CSS | Utility-first styling |
| **Build** | Vite | Fast dev server + bundler |
| **Icons** | Lucide React | Cloud/SRE icon set |
| **Backend** | FastAPI | Async Python API |
| **Real-time** | WebSocket | Live event streaming |
| **Container** | Docker | Application packaging |
| **Orchestration** | Kubernetes | Pod management, HPA |
| **CI/CD** | GitHub Actions | Automated pipeline |
| **Monitoring** | Prometheus | Metrics collection |
| **Dashboards** | Grafana | Visualization |
| **Alerting** | AlertManager | Alert routing |

---

## 🎓 Concepts Demonstrated

| Category | Concepts |
|----------|----------|
| **Kubernetes** | Deployments, Services, HPA, Ingress, Pod Lifecycle, ReplicaSet, Probes |
| **Docker** | Multi-stage builds, Containerization, Image Registry, Docker Compose |
| **CI/CD** | GitHub Actions, Build Pipeline, Test Automation, Rolling Deployments |
| **Monitoring** | Prometheus Metrics, PromQL, Health Probes, AlertManager |
| **Auto-Recovery** | Self-Healing, Pod Restart, ReplicaSet Restoration, Incident Auto-Resolution |
| **Auto-Scaling** | Horizontal Pod Autoscaler, CPU/Memory Targets, Scale-Up/Scale-Down |
| **Incident Mgmt** | Detection, Alerting, Triage, Resolution, Post-Mortem Timeline |
| **Reliability** | Zero-Downtime Deploys, Health Checks, Circuit Breakers, Load Balancing |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info |
| GET | `/api/status` | Full cluster status |
| GET | `/api/events` | Event history |
| GET | `/api/incidents` | Incident list |
| GET | `/api/deployments` | Deployment history |
| GET | `/api/alerts` | Alert list |
| GET | `/api/services` | Service status map |
| WS | `/ws` | Real-time WebSocket |
| POST | `/api/operations/trigger-failure` | Simulate service crash |
| POST | `/api/operations/high-cpu` | Simulate CPU spike |
| POST | `/api/operations/high-traffic` | Simulate traffic surge |
| POST | `/api/operations/deploy` | Full CI/CD deploy |
| POST | `/api/operations/rolling-update` | Rolling deployment |
| POST | `/api/operations/restart` | Restart failed pods |
| POST | `/api/operations/health-check` | Health probe all services |
| POST | `/api/operations/generate-incident` | Create incident |
| POST | `/api/operations/trigger-scaling` | Manual autoscale |
| POST | `/api/operations/generate-alert` | Fire alert |
| POST | `/api/operations/view-logs` | Stream cluster logs |

---

## 📄 License

MIT License - feel free to use this project for learning and portfolio purposes.

---

<div align="center">

**Built to demonstrate Cloud Engineering & Site Reliability Engineering concepts**

⭐ Star this repo if you found it useful!

</div>
