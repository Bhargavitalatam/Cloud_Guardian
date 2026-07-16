import {
  AlertTriangle, Shield, ArrowUp, TrendingUp, Server,
  CheckCircle2, Clock, Zap, Info
} from 'lucide-react'

const typeConfig = {
  incident: { icon: AlertTriangle, color: 'text-sre-red', bg: 'bg-sre-red/10', border: 'border-sre-red/30' },
  alert: { icon: Zap, color: 'text-sre-yellow', bg: 'bg-sre-yellow/10', border: 'border-sre-yellow/30' },
  recovery: { icon: Shield, color: 'text-sre-green', bg: 'bg-sre-green/10', border: 'border-sre-green/30' },
  deploy: { icon: ArrowUp, color: 'text-cloud-400', bg: 'bg-cloud-400/10', border: 'border-cloud-400/30' },
  scaling: { icon: TrendingUp, color: 'text-sre-purple', bg: 'bg-sre-purple/10', border: 'border-sre-purple/30' },
  system: { icon: Server, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30' },
  resolved: { icon: CheckCircle2, color: 'text-sre-green', bg: 'bg-sre-green/10', border: 'border-sre-green/30' },
  info: { icon: Info, color: 'text-cloud-300', bg: 'bg-cloud-300/10', border: 'border-cloud-300/30' },
}

export default function EventsTimeline({ events }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Event Stream</h2>
          <p className="text-xs text-slate-400 mt-0.5">Live cluster event timeline</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-sre-green animate-pulse" />
          <span className="text-xs text-slate-400 mono">{events?.length || 0} events</span>
        </div>
      </div>

      <div className="bg-sre-card border border-sre-border rounded-xl p-5">
        {events && events.length > 0 ? (
          <div className="relative">
            <div className="absolute left-5 top-0 bottom-0 w-px bg-sre-border" />
            <div className="space-y-1">
              {events.map((event, i) => {
                const config = typeConfig[event.type] || typeConfig.info
                const Icon = config.icon
                return (
                  <div key={event.id || i} className="relative flex items-start gap-4 py-2.5">
                    <div className={`relative z-10 w-10 h-10 rounded-lg ${config.bg} border ${config.border} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-4 h-4 ${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm text-slate-200">{event.message}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] text-slate-500 mono">{event.time}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${config.bg} ${config.color} uppercase font-medium`}>
                          {event.type}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Clock className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No events recorded yet</p>
            <p className="text-xs text-slate-600 mt-1">Events will appear here when operations are triggered</p>
          </div>
        )}
      </div>
    </div>
  )
}
