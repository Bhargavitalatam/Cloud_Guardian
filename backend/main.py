import asyncio
import json
import os
import random
from datetime import datetime
from typing import List, Dict
from collections import deque
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse


def now():
    return datetime.now().strftime("%H:%M:%S")


class ClusterState:
    def __init__(self):
        self.pods_running = 15
        self.pods_total = 15
        self.cpu_usage = 45
        self.memory_usage = 62
        self.disk_usage = 35
        self.network_status = "Healthy"
        self.cluster_health = "Healthy"
        self.deployment_status = "Success"
        self.auto_scaling_enabled = True
        self.health_score = 98
        self.failed_services = 0
        self.events: List[Dict] = []
        self.incidents: List[Dict] = []
        self.deployments: List[Dict] = []
        self.alerts: List[Dict] = []
        self.active_connections: List[WebSocket] = []
        self.operation_in_progress = False
        self.timeline_queue: deque = deque()
        self.cluster_snapshot = {}
        self.service_statuses: Dict[str, str] = {
            "api-gateway": "healthy",
            "order-service": "healthy",
            "payment-service": "healthy",
            "notification-service": "healthy",
            "user-service": "healthy",
            "inventory-service": "healthy",
            "analytics-service": "healthy",
            "auth-service": "healthy",
            "logging-service": "healthy",
            "cache-service": "healthy",
            "queue-service": "healthy",
            "search-service": "healthy",
            "cdn-service": "healthy",
            "database-proxy": "healthy",
            "metrics-collector": "healthy",
        }

    def add_event(self, event_type: str, message: str):
        event = {
            "id": len(self.events) + 1,
            "time": now(),
            "type": event_type,
            "message": message,
        }
        self.events.insert(0, event)
        if len(self.events) > 200:
            self.events = self.events[:200]
        return event

    def get_cluster(self):
        return {
            "status": self.cluster_health,
            "pods_running": self.pods_running,
            "pods_total": self.pods_total,
            "cpu_usage": self.cpu_usage,
            "memory_usage": self.memory_usage,
            "disk_usage": self.disk_usage,
            "network_status": self.network_status,
            "deployment_status": self.deployment_status,
            "auto_scaling_enabled": self.auto_scaling_enabled,
            "health_score": self.health_score,
            "failed_services": self.failed_services,
            "services": self.service_statuses,
        }

    def get_status(self):
        return {
            "cluster": self.get_cluster(),
            "events": self.events[:50],
            "incidents": self.incidents[:20],
            "deployments": self.deployments[:10],
            "alerts": self.alerts[:20],
        }


state = ClusterState()


@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(simulate_background_metrics())
    yield


app = FastAPI(title="CloudGuardian API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def broadcast(event_type: str, data: dict):
    message = json.dumps({"type": event_type, "data": data})
    disconnected = []
    for ws in state.active_connections:
        try:
            await ws.send_text(message)
        except Exception:
            disconnected.append(ws)
    for ws in disconnected:
        state.active_connections.remove(ws)


async def emit_step(timeline_id: str, step_num: int, message: str, category: str, detail: str = ""):
    step = {
        "timeline_id": timeline_id,
        "step_num": step_num,
        "time": now(),
        "message": message,
        "category": category,
        "detail": detail,
    }
    state.timeline_queue.append({"type": "timeline_step", "data": step})
    await broadcast("timeline_step", step)
    state.add_event(category, message)


async def simulate_background_metrics():
    while True:
        await asyncio.sleep(5)
        if state.cluster_health == "Healthy" and not state.operation_in_progress:
            state.cpu_usage = max(20, min(80, state.cpu_usage + random.randint(-3, 3)))
            state.memory_usage = max(30, min(85, state.memory_usage + random.randint(-2, 2)))
            state.disk_usage = max(15, min(60, state.disk_usage + random.randint(-1, 1)))
            state.health_score = max(85, min(100, 100 - state.cpu_usage // 5 - state.memory_usage // 10))
        state.cluster_snapshot = state.get_cluster()
        state.timeline_queue.append({"type": "metrics_update", "data": {
            "cpu_usage": state.cpu_usage,
            "memory_usage": state.memory_usage,
            "disk_usage": state.disk_usage,
            "health_score": state.health_score,
            "pods_running": state.pods_running,
            "pods_total": state.pods_total,
        }})
        await broadcast("metrics_update", state.timeline_queue[-1]["data"])


STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "dist")


@app.get("/api")
async def api_info():
    return {"service": "CloudGuardian API", "version": "1.0.0", "status": "running"}


@app.get("/")
async def root():
    index_path = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"service": "CloudGuardian API", "version": "1.0.0", "status": "running"}


@app.get("/api/status")
async def get_status():
    return state.get_status()


@app.get("/api/events")
async def get_events():
    return {"events": state.events}


@app.get("/api/incidents")
async def get_incidents():
    return {"incidents": state.incidents}


@app.get("/api/deployments")
async def get_deployments():
    return {"deployments": state.deployments}


@app.get("/api/alerts")
async def get_alerts():
    return {"alerts": state.alerts}


@app.get("/api/services")
async def get_services():
    return {"services": state.service_statuses}


@app.get("/api/operation-status")
async def get_operation_status():
    return {"in_progress": state.operation_in_progress}


@app.get("/api/timeline")
async def get_timeline_poll():
    steps = []
    while state.timeline_queue:
        steps.append(state.timeline_queue.popleft())
    return {"steps": steps, "cluster": state.get_cluster()}


async def run_timeline(timeline_id: str, steps: list):
    for i, (message, category) in enumerate(steps):
        await emit_step(timeline_id, i + 1, message, category)
        await asyncio.sleep(1.2)
    state.timeline_queue.append({"type": "timeline_complete", "data": {"timeline_id": timeline_id}})
    await broadcast("timeline_complete", {"timeline_id": timeline_id})


@app.post("/api/operations/trigger-failure")
async def trigger_service_failure():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"failure-{random.randint(1000,9999)}"
    failed = random.choice(list(state.service_statuses.keys()))
    state.service_statuses[failed] = "failed"
    state.failed_services += 1
    state.cluster_health = "Degraded"
    state.health_score = max(40, state.health_score - 20)

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    steps = [
        (f"{failed} crashed unexpectedly", "incident"),
        (f"Severity: CRITICAL", "alert"),
        (f"Running Pods: {state.pods_running}/{state.pods_total} -> {state.pods_running - 1}/{state.pods_total}", "incident"),
        ("Prometheus detected service failure via health probe", "system"),
        ("AlertManager generated CRITICAL alert", "alert"),
        ("PagerDuty notification dispatched", "alert"),
        ("Kubernetes initiated auto-recovery", "recovery"),
        (f"Failed pod terminated successfully", "recovery"),
        (f"ReplicaSet creating new pod for {failed}", "recovery"),
        (f"New pod created successfully", "recovery"),
    ]

    await run_timeline(tid, steps)

    state.service_statuses[failed] = "healthy"
    state.failed_services = max(0, state.failed_services - 1)
    if state.failed_services == 0:
        state.cluster_health = "Healthy"
    state.health_score = min(100, state.health_score + 25)

    final_steps = [
        (f"Running Pods: {state.pods_running - 1}/{state.pods_total} -> {state.pods_running}/{state.pods_total}", "recovery"),
        ("Health checks passed - liveness & readiness probes OK", "recovery"),
        (f"Service restored: {failed}", "resolved"),
        ("Incident closed automatically", "resolved"),
        ("Cluster Healthy", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    incident = {
        "id": len(state.incidents) + 1,
        "service": failed,
        "type": "Service Failure",
        "severity": "Critical",
        "status": "Resolved",
        "time": now(),
    }
    state.incidents.insert(0, incident)

    alert = {
        "id": len(state.alerts) + 1,
        "type": "Service Failure",
        "service": failed,
        "severity": "Critical",
        "message": f"{failed} failed and was auto-recovered",
        "time": now(),
        "status": "resolved",
    }
    state.alerts.insert(0, alert)

    state.operation_in_progress = False
    return {"status": "success", "service": failed}


@app.post("/api/operations/high-cpu")
async def trigger_high_cpu():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"cpu-{random.randint(1000,9999)}"
    state.cpu_usage = random.randint(94, 99)
    state.health_score = max(25, 100 - state.cpu_usage)
    state.cluster_health = "Critical"

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    alert = {
        "id": len(state.alerts) + 1,
        "type": "High CPU Usage",
        "severity": "Warning",
        "message": f"CPU Usage spiked to {state.cpu_usage}%",
        "time": now(),
        "status": "active",
    }
    state.alerts.insert(0, alert)

    steps = [
        (f"CPU Usage: {state.cpu_usage}%", "alert"),
        ("Prometheus metric node_cpu_seconds_total exceeded threshold", "system"),
        ("PromQL: rate(node_cpu_seconds_total[5m]) > 0.9", "system"),
        ("AlertManager generated WARNING alert", "alert"),
        ("Email notification sent to on-call SRE team", "alert"),
        ("Auto Scaling Triggered", "scaling"),
        ("HorizontalPodAutoscaler scaled up deployments", "scaling"),
    ]

    await run_timeline(tid, steps)

    new_pods = random.randint(3, 5)
    state.pods_running += new_pods
    state.pods_total = state.pods_running

    mid_steps = [
        (f"{new_pods} new pods created", "scaling"),
        ("Pods scheduled across nodes: node-1, node-2, node-3", "scaling"),
        ("Load balancer redistributing traffic", "scaling"),
    ]

    await run_timeline(tid + "-mid", mid_steps)

    state.cpu_usage = random.randint(32, 48)
    state.memory_usage = random.randint(42, 58)
    state.health_score = min(100, 100 - state.cpu_usage // 5)
    state.cluster_health = "Healthy"
    alert["status"] = "resolved"

    final_steps = [
        (f"CPU Usage reduced to {state.cpu_usage}%", "resolved"),
        ("Resources normalized", "resolved"),
        ("Alert auto-resolved", "resolved"),
        ("Cluster Healthy", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success", "cpu_usage": state.cpu_usage}


@app.post("/api/operations/high-traffic")
async def trigger_high_traffic():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"traffic-{random.randint(1000,9999)}"
    state.cpu_usage = random.randint(88, 96)
    state.memory_usage = random.randint(78, 92)
    state.health_score = max(25, 100 - state.cpu_usage // 2)
    state.cluster_health = "Degraded"

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    alert = {
        "id": len(state.alerts) + 1,
        "type": "High Traffic",
        "severity": "Warning",
        "message": f"Traffic increased by {random.randint(300,500)}%",
        "time": now(),
        "status": "active",
    }
    state.alerts.insert(0, alert)

    steps = [
        ("Traffic increased by 400%", "alert"),
        (f"CPU Usage: {state.cpu_usage}%", "alert"),
        ("Prometheus detected request rate spike", "system"),
        ("Critical Alert Generated", "alert"),
        ("Auto Scaling Started", "scaling"),
        ("HorizontalPodAutoscaler evaluating metrics", "scaling"),
    ]

    await run_timeline(tid, steps)

    new_pods = random.randint(3, 5)
    state.pods_running += new_pods
    state.pods_total = state.pods_running

    mid_steps = [
        (f"{new_pods} New Pods Created", "scaling"),
        ("Pods scheduling on nodes with capacity", "scaling"),
        ("Traffic Distributed Successfully", "scaling"),
    ]

    await run_timeline(tid + "-mid", mid_steps)

    state.cpu_usage = random.randint(38, 52)
    state.memory_usage = random.randint(40, 60)
    state.health_score = min(100, 100 - state.cpu_usage // 5)
    state.cluster_health = "Healthy"
    alert["status"] = "resolved"

    final_steps = [
        (f"CPU Usage reduced to {state.cpu_usage}%", "resolved"),
        ("Pod Autoscaler stabilized at new replica count", "resolved"),
        ("Cluster Healthy", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success", "pods_added": new_pods}


@app.post("/api/operations/deploy")
async def deploy_new_version():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"deploy-{random.randint(1000,9999)}"
    old_version = f"v2.{random.randint(1,5)}.{random.randint(0,99)}"
    new_version = f"v2.{random.randint(6,9)}.{random.randint(0,99)}"
    state.deployment_status = "Deploying"

    deployment = {
        "id": len(state.deployments) + 1,
        "version": new_version,
        "status": "in_progress",
        "time": now(),
        "steps": [],
    }
    state.deployments.insert(0, deployment)

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    steps = [
        ("Developer pushed code to main branch", "deploy"),
        ("GitHub Actions workflow triggered", "deploy"),
        ("GitHub Actions Started", "deploy"),
        ("Linting and code validation passed", "deploy"),
        ("Unit tests: 142/142 passed", "deploy"),
        ("Integration tests: 38/38 passed", "deploy"),
        ("Code coverage: 87.3% - threshold met", "deploy"),
        (f"Docker image built: cloudguardian:{new_version}", "deploy"),
        ("Docker image scanned for vulnerabilities - 0 critical", "deploy"),
        (f"Docker image published to registry: cloudguardian:{new_version}", "deploy"),
    ]

    await run_timeline(tid, steps)

    mid_steps = [
        ("Kubernetes Deployment Started", "deploy"),
        ("kubectl apply -f deployment.yaml", "deploy"),
        ("Rolling Update Started", "deploy"),
        (f"Old pods terminating: {old_version}", "deploy"),
        (f"New pods starting: {new_version}", "deploy"),
    ]

    await run_timeline(tid + "-mid", mid_steps)

    state.deployment_status = "Success"

    final_steps = [
        ("Health checks completed - all pods ready", "deploy"),
        ("Zero downtime deployment successful", "deploy"),
        (f"Version updated: {old_version} -> {new_version}", "resolved"),
        ("Production Environment Updated Successfully", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    deployment["status"] = "completed"
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success", "version": new_version}


@app.post("/api/operations/rolling-update")
async def rolling_update():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"rolling-{random.randint(1000,9999)}"
    state.deployment_status = "Updating"

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    steps = [
        ("Rolling Update Initiated", "deploy"),
        ("Updating pods sequentially", "deploy"),
        ("Pod 1/15 terminated", "deploy"),
        ("Pod 1/15 recreated with new config", "deploy"),
        ("Health check passed for pod 1", "deploy"),
        ("Pod 2/15 terminated", "deploy"),
        ("Pod 2/15 recreated with new config", "deploy"),
        ("Health check passed for pod 2", "deploy"),
        ("Continuing rollout across remaining pods...", "deploy"),
    ]

    await run_timeline(tid, steps)

    state.deployment_status = "Success"

    final_steps = [
        ("All 15 pods updated successfully", "deploy"),
        ("Rolling Update Complete", "resolved"),
        ("Zero downtime achieved", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success"}


@app.post("/api/operations/restart")
async def restart_failed_service():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"restart-{random.randint(1000,9999)}"
    failed = [s for s, st in state.service_statuses.items() if st == "failed"]
    if not failed:
        target = random.choice(list(state.service_statuses.keys()))
        failed = [target]

    for svc in failed:
        state.service_statuses[svc] = "restarting"

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    steps = [
        (f"Restarting {', '.join(failed)}", "recovery"),
        ("kubectl delete pod --grace-period=30", "recovery"),
        ("Pod termination initiated", "recovery"),
        ("Waiting for pod graceful shutdown", "recovery"),
        ("New pod launching from ReplicaSet", "recovery"),
    ]

    await run_timeline(tid, steps)

    for svc in failed:
        state.service_statuses[svc] = "healthy"

    state.failed_services = sum(1 for s in state.service_statuses.values() if s == "failed")
    if state.failed_services == 0:
        state.cluster_health = "Healthy"
        state.health_score = min(100, state.health_score + 15)

    final_steps = [
        ("Pod restarted successfully", "recovery"),
        ("Health probes passing", "recovery"),
        ("Service restored", "resolved"),
        ("Cluster Healthy", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success"}


@app.post("/api/operations/health-check")
async def perform_health_check():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"health-{random.randint(1000,9999)}"

    steps = [
        ("Health check initiated across all services", "system"),
        ("Checking api-gateway... OK", "recovery"),
        ("Checking order-service... OK", "recovery"),
        ("Checking payment-service... OK", "recovery"),
        ("Checking notification-service... OK", "recovery"),
        ("Checking user-service... OK", "recovery"),
        ("Checking inventory-service... OK", "recovery"),
        ("Checking analytics-service... OK", "recovery"),
        ("Checking auth-service... OK", "recovery"),
    ]

    await run_timeline(tid, steps)

    healthy = sum(1 for s in state.service_statuses.values() if s == "healthy")
    total = len(state.service_statuses)

    final_steps = [
        (f"Health check complete: {healthy}/{total} services healthy", "resolved"),
        ("All liveness probes passing", "resolved"),
        ("All readiness probes passing", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)

    state.operation_in_progress = False
    return {"status": "success", "healthy": healthy, "total": total}


@app.post("/api/operations/generate-incident")
async def generate_incident():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"incident-{random.randint(1000,9999)}"
    affected = random.choice([
        ["payment-service"],
        ["order-service", "inventory-service"],
        ["payment-service", "notification-service", "analytics-service"],
    ])
    severity = "Critical" if len(affected) >= 2 else "High"

    for svc in affected:
        state.service_statuses[svc] = "degraded"
    state.cluster_health = "Degraded"
    state.health_score = max(30, state.health_score - 25)

    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    incident = {
        "id": len(state.incidents) + 1,
        "service": ", ".join(affected),
        "type": "Performance Degradation",
        "severity": severity,
        "status": "Active",
        "time": now(),
    }
    state.incidents.insert(0, incident)

    alert = {
        "id": len(state.alerts) + 1,
        "type": "Incident",
        "severity": severity,
        "message": f"Performance degradation on {', '.join(affected)}",
        "time": now(),
        "status": "active",
    }
    state.alerts.insert(0, alert)

    steps = [
        (f"Incident detected: {', '.join(affected)}", "incident"),
        (f"Severity: {severity}", "alert"),
        ("Prometheus alerts firing", "system"),
        ("AlertManager dispatched notifications", "alert"),
        ("Incident commander auto-assigned", "incident"),
        ("Runbook auto-selected: service-degradation-v2", "system"),
        ("Auto Recovery initiated", "recovery"),
    ]

    await run_timeline(tid, steps)

    mid_steps = [
        ("Kubernetes restarting affected pods", "recovery"),
        ("Horizontal Pod Autoscaler scaling up", "scaling"),
        ("Circuit breaker activated for affected services", "recovery"),
        ("Traffic rerouted to healthy instances", "recovery"),
    ]

    await run_timeline(tid + "-mid", mid_steps)

    for svc in affected:
        state.service_statuses[svc] = "healthy"
    state.cluster_health = "Healthy"
    state.health_score = min(100, state.health_score + 30)
    incident["status"] = "Resolved"
    alert["status"] = "resolved"

    final_steps = [
        ("All services restored", "resolved"),
        ("Post-recovery health checks passed", "resolved"),
        ("Incident closed automatically", "resolved"),
        ("Cluster Healthy", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success", "incident": incident}


@app.post("/api/operations/trigger-scaling")
async def trigger_auto_scaling():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"scaling-{random.randint(1000,9999)}"
    state.auto_scaling_enabled = True

    steps = [
        ("Manual Auto Scaling triggered", "scaling"),
        ("Evaluating current resource utilization", "system"),
        ("HPA target: CPU < 70%, Memory < 80%", "system"),
        ("Scale-up decision confirmed", "scaling"),
    ]

    await run_timeline(tid, steps)

    new_pods = random.randint(3, 5)
    state.pods_running += new_pods
    state.pods_total = state.pods_running

    mid_steps = [
        (f"{new_pods} pods scaled up", "scaling"),
        ("Pods scheduled across 3 nodes", "scaling"),
        ("Load balancer updating endpoints", "scaling"),
    ]

    await run_timeline(tid + "-mid", mid_steps)

    final_steps = [
        (f"Running Pods: {state.pods_running}/{state.pods_total}", "resolved"),
        ("Scaling complete - resources balanced", "resolved"),
    ]

    await run_timeline(tid + "-final", final_steps)
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success", "pods_added": new_pods}


@app.post("/api/operations/generate-alert")
async def generate_alert():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"alert-{random.randint(1000,9999)}"
    alert_types = [
        ("Pod CrashLoopBackOff", "Critical", "pod-crashloop", [
            "Pod analytics-worker entered CrashLoopBackOff",
            "Prometheus: kube_pod_container_status_restarts_total > 5",
            "AlertManager: CRITICAL alert generated",
            "kubectl logs showing OOMKilled errors",
            "Auto-scaling memory limits increased",
            "Pod restarted with new limits",
            "Crash loop resolved - pod running stable",
            "Incident closed automatically",
        ]),
        ("TLS Certificate Expiry", "Warning", "cert-expiry", [
            "TLS certificate expires in 7 days",
            "cert-manager detected upcoming expiry",
            "Automatic renewal initiated via Let's Encrypt",
            "New certificate issued successfully",
            "Certificate rotated across all ingress controllers",
            "Old certificate revoked",
            "Certificate renewal complete",
        ]),
        ("Database Connection Pool Exhausted", "Critical", "db-pool", [
            "Database connection pool at 100% utilization",
            "Prometheus: pg_stat_activity count exceeds threshold",
            "AlertManager: CRITICAL alert generated",
            "Connection pool size increased: 20 -> 50",
            "Idle connections terminated",
            "New connections established successfully",
            "Pool utilization normalized to 45%",
            "Cluster Healthy",
        ]),
    ]

    chosen = random.choice(alert_types)

    alert = {
        "id": len(state.alerts) + 1,
        "type": chosen[0],
        "severity": chosen[1],
        "message": chosen[2],
        "time": now(),
        "status": "active",
    }
    state.alerts.insert(0, alert)

    steps = [(msg, "alert" if i == 0 or "Alert" in msg else "system" if "Prometheus" in msg or "cert" in msg.lower() or "kubectl" in msg else "recovery" if any(w in msg.lower() for w in ["restart", "renew", "increas", "terminat", "establish", "rotat", "limit"]) else "alert") for i, msg in enumerate(chosen[3])]

    await run_timeline(tid, steps)

    alert["status"] = "resolved"
    state.timeline_queue.append({"type": "cluster_update", "data": state.get_cluster()})
    await broadcast("cluster_update", state.get_cluster())

    state.operation_in_progress = False
    return {"status": "success", "alert": alert}


@app.post("/api/operations/view-logs")
async def view_cluster_logs():
    if state.operation_in_progress:
        return {"status": "busy"}
    state.operation_in_progress = True
    tid = f"logs-{random.randint(1000,9999)}"

    steps = [
        ("Fetching logs from Kubernetes cluster", "system"),
        ("kubectl logs --tail=100 --all-namespaces", "system"),
        ("api-gateway: 200 GET /health - 2ms", "system"),
        ("order-service: INFO Order ORD-7821 created", "system"),
        ("payment-service: WARN Response time 1247ms > 1000ms threshold", "system"),
        ("inventory-service: ERROR Connection timeout to postgres-primary", "system"),
        ("auth-service: INFO JWT token validated", "system"),
        ("cache-service: INFO Cache hit ratio: 94.2%", "system"),
        ("notification-service: INFO Email sent to user-4521", "system"),
        (f"Retrieved {random.randint(800,1200)} log entries", "resolved"),
    ]

    await run_timeline(tid, steps)

    state.operation_in_progress = False
    return {"status": "success"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    state.active_connections.append(websocket)
    try:
        await websocket.send_text(json.dumps({"type": "initial", "data": state.get_status()}))
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            if msg.get("type") == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))
    except WebSocketDisconnect:
        if websocket in state.active_connections:
            state.active_connections.remove(websocket)
    except Exception:
        if websocket in state.active_connections:
            state.active_connections.remove(websocket)


if os.path.exists(STATIC_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(STATIC_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        file_path = os.path.join(STATIC_DIR, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(STATIC_DIR, "index.html"))
