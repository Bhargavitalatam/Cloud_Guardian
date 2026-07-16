import {
  AlertTriangle, Cpu, TrendingUp, Rocket, RotateCcw,
  RefreshCw, FileText, FileWarning, Scaling, HeartPulse,
  Bell, Activity, Loader2, Lock
} from 'lucide-react'
import OperationTimeline from './OperationTimeline'

const operations = [
  { id: 'trigger-failure', label: 'Trigger Service Failure', icon: AlertTriangle, color: 'from-red-600 to-red-800', borderHover: 'hover:border-red-500/50', desc: 'Simulate pod crash and auto-recovery', tags: ['Kubernetes', 'Auto Recovery'] },
  { id: 'high-cpu', label: 'Trigger High CPU Usage', icon: Cpu, color: 'from-yellow-600 to-orange-700', borderHover: 'hover:border-yellow-500/50', desc: 'CPU spike with auto-scaling response', tags: ['Prometheus', 'HPA'] },
  { id: 'high-traffic', label: 'Trigger High Traffic', icon: TrendingUp, color: 'from-purple-600 to-purple-800', borderHover: 'hover:border-purple-500/50', desc: 'Traffic surge with pod autoscaling', tags: ['AlertManager', 'Scaling'] },
  { id: 'deploy', label: 'Deploy New Version', icon: Rocket, color: 'from-blue-600 to-cyan-700', borderHover: 'hover:border-blue-500/50', desc: 'Full CI/CD pipeline with zero downtime', tags: ['GitHub Actions', 'Docker'] },
  { id: 'rolling-update', label: 'Rolling Update', icon: RotateCcw, color: 'from-cyan-600 to-blue-700', borderHover: 'hover:border-cyan-500/50', desc: 'Zero-downtime rolling deployment', tags: ['Kubernetes', 'Zero Downtime'] },
  { id: 'restart', label: 'Restart Failed Service', icon: RefreshCw, color: 'from-emerald-600 to-green-800', borderHover: 'hover:border-emerald-500/50', desc: 'Restart unhealthy pods gracefully', tags: ['Kubernetes', 'Self-Healing'] },
  { id: 'health-check', label: 'Health Check All Services', icon: HeartPulse, color: 'from-green-600 to-emerald-800', borderHover: 'hover:border-green-500/50', desc: 'Run liveness & readiness probes', tags: ['Kubernetes', 'Probes'] },
  { id: 'generate-incident', label: 'Generate Incident', icon: FileWarning, color: 'from-rose-600 to-red-800', borderHover: 'hover:border-rose-500/50', desc: 'Multi-service incident with auto-resolution', tags: ['Incident Mgmt', 'Runbook'] },
  { id: 'trigger-scaling', label: 'Trigger Auto Scaling', icon: Scaling, color: 'from-violet-600 to-purple-800', borderHover: 'hover:border-violet-500/50', desc: 'Manual HPA scale-up operation', tags: ['HPA', 'Autoscaling'] },
  { id: 'generate-alert', label: 'Generate Alert', icon: Bell, color: 'from-amber-600 to-yellow-800', borderHover: 'hover:border-amber-500/50', desc: 'Prometheus alerting pipeline', tags: ['Prometheus', 'AlertManager'] },
  { id: 'view-logs', label: 'View Cluster Logs', icon: FileText, color: 'from-slate-600 to-slate-800', borderHover: 'hover:border-slate-400/50', desc: 'Stream Kubernetes application logs', tags: ['Kubernetes', 'Logging'] },
  { id: 'rolling-update', label: 'Deployment History', icon: Activity, color: 'from-indigo-600 to-indigo-800', borderHover: 'hover:border-indigo-500/50', desc: 'View past deployment records', tags: ['CI/CD', 'History'] },
]

export default function OperationsPanel({ execute, loading, operationRunning, markOperationDone, timelineSteps, timelineActive, completedTimelines }) {
  const handleClick = async (opId) => {
    await execute(opId)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-white">Cloud Operations Center</h2>
        <p className="text-xs text-slate-400 mt-0.5">Click any operation to see the full incident lifecycle in real-time</p>
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${operationRunning ? 'opacity-60 pointer-events-none' : ''}`}>
        {operations.map((op, i) => {
          const Icon = op.icon
          const isLoading = loading === op.id
          const uniqueId = `${op.id}-${i}`
          return (
            <button
              key={uniqueId}
              onClick={() => handleClick(op.id)}
              disabled={operationRunning}
              className={`group relative bg-sre-card border border-sre-border rounded-xl p-4 text-left transition-all duration-200 ${op.borderHover} disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${op.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  ) : operationRunning ? (
                    <Lock className="w-5 h-5 text-white/50" />
                  ) : (
                    <Icon className="w-5 h-5 text-white" />
                  )}
                </div>
                {operationRunning && !isLoading && (
                  <span className="text-[9px] text-slate-600 mono">BUSY</span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{op.label}</h3>
              <p className="text-[11px] text-slate-500 mb-2">{op.desc}</p>
              <div className="flex flex-wrap gap-1">
                {op.tags.map(tag => (
                  <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 border border-slate-700">
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>

      <OperationTimeline
        steps={timelineSteps}
        isActive={timelineActive}
        completedTimelines={completedTimelines}
        onDone={markOperationDone}
      />
    </div>
  )
}
