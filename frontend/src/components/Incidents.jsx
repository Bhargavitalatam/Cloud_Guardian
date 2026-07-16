import { AlertTriangle, Clock, CheckCircle2, Shield, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

const severityColors = {
  Critical: 'bg-sre-red/10 text-sre-red border-sre-red/30',
  High: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  Medium: 'bg-sre-yellow/10 text-sre-yellow border-sre-yellow/30',
  Low: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
}

const statusColors = {
  Active: 'text-sre-red',
  Investigating: 'text-sre-yellow',
  Recovering: 'text-sre-yellow',
  Resolved: 'text-sre-green',
  Closed: 'text-slate-400',
}

function IncidentCard({ incident }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-sre-card border border-sre-border rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 text-left flex items-center gap-4 hover:bg-slate-800/30 transition-colors"
      >
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
          incident.status === 'Resolved' || incident.status === 'Closed'
            ? 'bg-sre-green/10'
            : 'bg-sre-red/10'
        }`}>
          {incident.status === 'Resolved' || incident.status === 'Closed' ? (
            <CheckCircle2 className="w-5 h-5 text-sre-green" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-sre-red" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-white">INC-{String(incident.id).padStart(4, '0')}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${severityColors[incident.severity] || severityColors.Medium}`}>
              {incident.severity}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 truncate">
            {incident.service} - {incident.type}
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className={`text-xs font-medium ${statusColors[incident.status] || 'text-slate-400'}`}>
            {incident.status}
          </div>
          <div className="text-[10px] text-slate-500 mono mt-0.5">{incident.time}</div>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        )}
      </button>

      {expanded && incident.timeline && (
        <div className="px-4 pb-4 border-t border-sre-border">
          <div className="pt-3 space-y-0">
            {incident.timeline.map((step, i) => (
              <div key={i} className="flex items-start gap-3 py-2">
                <div className="mt-1">
                  {i === incident.timeline.length - 1 && (incident.status === 'Resolved' || incident.status === 'Closed') ? (
                    <CheckCircle2 className="w-4 h-4 text-sre-green" />
                  ) : (
                    <Clock className="w-4 h-4 text-slate-500" />
                  )}
                </div>
                <div>
                  <p className="text-xs text-slate-300">{step.message}</p>
                  <p className="text-[10px] text-slate-500 mono">{step.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function Incidents({ incidents }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Incident Management</h2>
          <p className="text-xs text-slate-400 mt-0.5">Track and manage cloud incidents</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500">Total: <span className="text-white mono font-medium">{incidents.length}</span></span>
          <span className="text-slate-500">Active: <span className="text-sre-red mono font-medium">{incidents.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length}</span></span>
        </div>
      </div>

      {incidents.length > 0 ? (
        <div className="space-y-3">
          {incidents.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </div>
      ) : (
        <div className="bg-sre-card border border-sre-border rounded-xl p-12 text-center">
          <Shield className="w-10 h-10 text-sre-green mx-auto mb-3" />
          <p className="text-sm text-slate-300 font-medium">No Active Incidents</p>
          <p className="text-xs text-slate-500 mt-1">All services are operating normally</p>
        </div>
      )}
    </div>
  )
}
