import { Bell, AlertTriangle, CheckCircle2, Info, Clock, Zap } from 'lucide-react'

const severityConfig = {
  Critical: { icon: AlertTriangle, color: 'text-sre-red', bg: 'bg-sre-red/10', border: 'border-sre-red/30' },
  Warning: { icon: Zap, color: 'text-sre-yellow', bg: 'bg-sre-yellow/10', border: 'border-sre-yellow/30' },
  Info: { icon: Info, color: 'text-cloud-400', bg: 'bg-cloud-400/10', border: 'border-cloud-400/30' },
}

const statusConfig = {
  active: { label: 'ACTIVE', color: 'text-sre-red', bg: 'bg-sre-red/10' },
  resolved: { label: 'RESOLVED', color: 'text-sre-green', bg: 'bg-sre-green/10' },
}

export default function Alerts({ alerts }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Alert Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">Monitor and manage system alerts</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500">Active: <span className="text-sre-red mono font-medium">{alerts.filter(a => a.status === 'active').length}</span></span>
          <span className="text-slate-500">Resolved: <span className="text-sre-green mono font-medium">{alerts.filter(a => a.status === 'resolved').length}</span></span>
        </div>
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-2">
          {alerts.map((alert, i) => {
            const severity = severityConfig[alert.severity] || severityConfig.Info
            const status = statusConfig[alert.status] || statusConfig.resolved
            const Icon = severity.icon

            return (
              <div
                key={alert.id || i}
                className={`bg-sre-card border rounded-xl p-4 flex items-center gap-4 ${
                  alert.status === 'active' ? 'border-sre-border' : 'border-sre-border/50 opacity-70'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg ${severity.bg} border ${severity.border} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${severity.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-white">{alert.type}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${severity.bg} ${severity.color}`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{alert.message}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${status.bg} ${status.color}`}>
                    {status.label}
                  </span>
                  <div className="text-[10px] text-slate-500 mono mt-1">{alert.time}</div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-sre-card border border-sre-border rounded-xl p-12 text-center">
          <Bell className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-300 font-medium">No Alerts</p>
          <p className="text-xs text-slate-500 mt-1">System is operating within normal parameters</p>
        </div>
      )}
    </div>
  )
}
