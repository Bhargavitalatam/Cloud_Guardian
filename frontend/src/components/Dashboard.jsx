import {
  Activity, Cpu, MemoryStick, HardDrive, Wifi, Server,
  Shield, TrendingUp, AlertTriangle, CheckCircle2,
  ArrowUp, Zap, Clock
} from 'lucide-react'
import ClusterVisual from './ClusterVisual'

function MetricCard({ icon: Icon, label, value, status, color = 'text-sre-green', subtext }) {
  return (
    <div className="bg-sre-card border border-sre-border rounded-xl p-4 hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            color === 'text-sre-green' ? 'bg-sre-green/10' :
            color === 'text-sre-yellow' ? 'bg-sre-yellow/10' :
            color === 'text-sre-red' ? 'bg-sre-red/10' :
            'bg-cloud-500/10'
          }`}>
            <Icon className={`w-4 h-4 ${color}`} />
          </div>
          <span className="text-xs text-slate-400 uppercase tracking-wider">{label}</span>
        </div>
        {status && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
            status === 'healthy' ? 'bg-sre-green/10 text-sre-green' :
            status === 'warning' ? 'bg-sre-yellow/10 text-sre-yellow' :
            'bg-sre-red/10 text-sre-red'
          }`}>
            {status.toUpperCase()}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold mono text-white">{value}</div>
      {subtext && <div className="text-[11px] text-slate-500 mt-1">{subtext}</div>}
    </div>
  )
}

function HealthScore({ score }) {
  const getColor = (s) => {
    if (s >= 90) return { stroke: '#10b981', text: 'text-sre-green', bg: 'bg-sre-green' }
    if (s >= 70) return { stroke: '#f59e0b', text: 'text-sre-yellow', bg: 'bg-sre-yellow' }
    return { stroke: '#ef4444', text: 'text-sre-red', bg: 'bg-sre-red' }
  }
  const c = getColor(score)
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="bg-sre-card border border-sre-border rounded-xl p-6 flex flex-col items-center">
      <span className="text-xs text-slate-400 uppercase tracking-wider mb-4">Production Health Score</span>
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke={c.stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold mono ${c.text}`}>{score}</span>
          <span className="text-xs text-slate-500">% HEALTHY</span>
        </div>
      </div>
    </div>
  )
}

function MiniEvent({ event }) {
  const iconMap = {
    incident: <AlertTriangle className="w-3.5 h-3.5 text-sre-red" />,
    alert: <AlertTriangle className="w-3.5 h-3.5 text-sre-yellow" />,
    recovery: <Shield className="w-3.5 h-3.5 text-sre-green" />,
    deploy: <ArrowUp className="w-3.5 h-3.5 text-cloud-400" />,
    scaling: <TrendingUp className="w-3.5 h-3.5 text-sre-purple" />,
    system: <Server className="w-3.5 h-3.5 text-slate-400" />,
    resolved: <CheckCircle2 className="w-3.5 h-3.5 text-sre-green" />,
  }

  return (
    <div className="flex items-start gap-3 py-2 border-b border-sre-border/50 last:border-0">
      <div className="mt-0.5">{iconMap[event.type] || <Clock className="w-3.5 h-3.5 text-slate-500" />}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-300 truncate">{event.message}</p>
        <p className="text-[10px] text-slate-500 mono mt-0.5">{event.time}</p>
      </div>
    </div>
  )
}

export default function Dashboard({ cluster, events, execute, loading }) {
  if (!cluster) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Activity className="w-10 h-10 text-sre-green animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Connecting to cluster...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Cluster Overview</h2>
          <p className="text-xs text-slate-400 mt-0.5">Real-time production cluster status</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-sre-green animate-pulse" />
          <span className="text-xs text-sre-green mono font-medium">ALL SYSTEMS OPERATIONAL</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={Server}
          label="Running Pods"
          value={`${cluster.pods_running} / ${cluster.pods_total}`}
          color="text-cloud-400"
          subtext="Kubernetes Pods"
        />
        <MetricCard
          icon={Cpu}
          label="CPU Usage"
          value={`${cluster.cpu_usage}%`}
          status={cluster.cpu_usage > 80 ? 'warning' : 'healthy'}
          color={cluster.cpu_usage > 80 ? 'text-sre-yellow' : 'text-sre-green'}
          subtext="Across all nodes"
        />
        <MetricCard
          icon={MemoryStick}
          label="Memory Usage"
          value={`${cluster.memory_usage}%`}
          status={cluster.memory_usage > 80 ? 'warning' : 'healthy'}
          color={cluster.memory_usage > 80 ? 'text-sre-yellow' : 'text-cloud-400'}
          subtext="Cluster-wide"
        />
        <MetricCard
          icon={HardDrive}
          label="Disk Usage"
          value={`${cluster.disk_usage}%`}
          color="text-slate-400"
          subtext="Persistent volumes"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-sre-card border border-sre-border rounded-xl p-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Network</span>
              <div className="flex items-center gap-2 mt-1">
                <Wifi className="w-4 h-4 text-sre-green" />
                <span className="text-sm font-semibold text-sre-green mono">{cluster.network_status}</span>
              </div>
            </div>
            <div className="bg-sre-card border border-sre-border rounded-xl p-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Deploy Status</span>
              <div className="flex items-center gap-2 mt-1">
                <CheckCircle2 className="w-4 h-4 text-sre-green" />
                <span className="text-sm font-semibold text-sre-green mono">{cluster.deployment_status}</span>
              </div>
            </div>
            <div className="bg-sre-card border border-sre-border rounded-xl p-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Auto Scaling</span>
              <div className="flex items-center gap-2 mt-1">
                <TrendingUp className="w-4 h-4 text-sre-purple" />
                <span className="text-sm font-semibold text-sre-purple mono">
                  {cluster.auto_scaling_enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
            <div className="bg-sre-card border border-sre-border rounded-xl p-3">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Failed Svc</span>
              <div className="flex items-center gap-2 mt-1">
                {cluster.failed_services > 0 ? (
                  <AlertTriangle className="w-4 h-4 text-sre-red" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-sre-green" />
                )}
                <span className={`text-sm font-semibold mono ${cluster.failed_services > 0 ? 'text-sre-red' : 'text-sre-green'}`}>
                  {cluster.failed_services}
                </span>
              </div>
            </div>
          </div>

          <ClusterVisual cluster={cluster} />
        </div>

        <div className="space-y-4">
          <HealthScore score={cluster.health_score} />

          <div className="bg-sre-card border border-sre-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-400 uppercase tracking-wider">Recent Events</span>
              <span className="text-[10px] text-slate-500 mono">{events?.length || 0} events</span>
            </div>
            <div className="max-h-64 overflow-auto">
              {events && events.length > 0 ? (
                events.slice(0, 10).map((event, i) => (
                  <MiniEvent key={event.id || i} event={event} />
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">No recent events</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
