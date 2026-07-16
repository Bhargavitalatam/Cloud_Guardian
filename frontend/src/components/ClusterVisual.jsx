export default function ClusterVisual({ cluster }) {
  const services = cluster?.services || {}
  const statusColors = {
    healthy: { bg: 'bg-sre-green/20', border: 'border-sre-green/40', dot: 'bg-sre-green', text: 'text-sre-green' },
    failed: { bg: 'bg-sre-red/20', border: 'border-sre-red/40', dot: 'bg-sre-red', text: 'text-sre-red' },
    degraded: { bg: 'bg-sre-yellow/20', border: 'border-sre-yellow/40', dot: 'bg-sre-yellow', text: 'text-sre-yellow' },
    restarting: { bg: 'bg-sre-yellow/20', border: 'border-sre-yellow/40', dot: 'bg-sre-yellow animate-pulse', text: 'text-sre-yellow' },
  }

  return (
    <div className="bg-sre-card border border-sre-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-slate-400 uppercase tracking-wider">Service Mesh - Pod Status</span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-sre-green" />
            <span className="text-[10px] text-slate-500">Healthy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-sre-yellow" />
            <span className="text-[10px] text-slate-500">Degraded</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-sre-red" />
            <span className="text-[10px] text-slate-500">Failed</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
        {Object.entries(services).map(([name, status]) => {
          const colors = statusColors[status] || statusColors.healthy
          return (
            <div
              key={name}
              className={`${colors.bg} border ${colors.border} rounded-lg p-2.5 text-center transition-all duration-300`}
            >
              <div className={`w-2 h-2 rounded-full ${colors.dot} mx-auto mb-1.5`} />
              <span className={`text-[10px] font-medium ${colors.text} block truncate`}>
                {name}
              </span>
              <span className="text-[9px] text-slate-500 uppercase block mt-0.5">{status}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
