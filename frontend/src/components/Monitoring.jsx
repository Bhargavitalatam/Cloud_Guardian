import {
  Cpu, MemoryStick, HardDrive, Wifi, Server, Shield,
  Activity, TrendingUp, CheckCircle2, Gauge, Zap
} from 'lucide-react'

function GaugeCard({ icon: Icon, label, value, unit, color, max = 100 }) {
  const percentage = typeof value === 'number' ? value : 0
  const barColor = percentage > 80 ? 'bg-sre-red' : percentage > 60 ? 'bg-sre-yellow' : color

  return (
    <div className="bg-sre-card border border-sre-border rounded-xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center">
          <Icon className="w-5 h-5 text-cloud-400" />
        </div>
        <div>
          <span className="text-sm font-medium text-white">{label}</span>
          <div className="text-[11px] text-slate-500">{unit}</div>
        </div>
      </div>
      <div className="text-3xl font-bold mono text-white mb-3">{value}</div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-700`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="flex justify-between mt-2">
        <span className="text-[10px] text-slate-500">0{unit}</span>
        <span className="text-[10px] text-slate-500">100{unit}</span>
      </div>
    </div>
  )
}

function StatusRow({ icon: Icon, label, value, color = 'text-sre-green' }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-sre-border/50 last:border-0">
      <div className="flex items-center gap-3">
        <Icon className="w-4 h-4 text-slate-400" />
        <span className="text-sm text-slate-300">{label}</span>
      </div>
      <span className={`text-sm font-semibold mono ${color}`}>{value}</span>
    </div>
  )
}

export default function Monitoring({ cluster }) {
  if (!cluster) {
    return (
      <div className="flex items-center justify-center h-64">
        <Activity className="w-8 h-8 text-sre-green animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Cluster Monitoring</h2>
        <p className="text-xs text-slate-400 mt-0.5">Real-time resource utilization and cluster health</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GaugeCard
          icon={Cpu}
          label="CPU Usage"
          value={`${cluster.cpu_usage}%`}
          unit="%"
          color="bg-sre-green"
          max={100}
        />
        <GaugeCard
          icon={MemoryStick}
          label="Memory Usage"
          value={`${cluster.memory_usage}%`}
          unit="%"
          color="bg-cloud-400"
          max={100}
        />
        <GaugeCard
          icon={HardDrive}
          label="Disk Usage"
          value={`${cluster.disk_usage}%`}
          unit="%"
          color="bg-slate-400"
          max={100}
        />
        <GaugeCard
          icon={Activity}
          label="Health Score"
          value={`${cluster.health_score}%`}
          unit="%"
          color="bg-sre-green"
          max={100}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-sre-card border border-sre-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Resource Overview</h3>
          <div className="space-y-0">
            <StatusRow icon={Server} label="Pods Running" value={`${cluster.pods_running} / ${cluster.pods_total}`} />
            <StatusRow icon={Wifi} label="Network Traffic" value={cluster.network_status} />
            <StatusRow icon={Shield} label="Cluster Health" value={cluster.cluster_health}
              color={cluster.cluster_health === 'Healthy' ? 'text-sre-green' : cluster.cluster_health === 'Degraded' ? 'text-sre-yellow' : 'text-sre-red'} />
            <StatusRow icon={CheckCircle2} label="Deployment Status" value={cluster.deployment_status} />
            <StatusRow icon={TrendingUp} label="Auto Scaling" value={cluster.auto_scaling_enabled ? 'Enabled' : 'Disabled'} color="text-sre-purple" />
          </div>
        </div>

        <div className="bg-sre-card border border-sre-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Resource Utilization</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">CPU</span>
                <span className="text-white mono font-medium">{cluster.cpu_usage}%</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${
                  cluster.cpu_usage > 80 ? 'bg-sre-red' : cluster.cpu_usage > 60 ? 'bg-sre-yellow' : 'bg-sre-green'
                }`} style={{ width: `${cluster.cpu_usage}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Memory</span>
                <span className="text-white mono font-medium">{cluster.memory_usage}%</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${
                  cluster.memory_usage > 80 ? 'bg-sre-red' : cluster.memory_usage > 60 ? 'bg-sre-yellow' : 'bg-cloud-400'
                }`} style={{ width: `${cluster.memory_usage}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Disk</span>
                <span className="text-white mono font-medium">{cluster.disk_usage}%</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-slate-400 transition-all duration-500" style={{ width: `${cluster.disk_usage}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Network</span>
                <span className="text-white mono font-medium">Active</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-cloud-400 transition-all duration-500" style={{ width: '72%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
