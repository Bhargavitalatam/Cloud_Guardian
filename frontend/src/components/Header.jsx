import { Wifi, WifiOff, Clock, Server } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Header({ connected, cluster, mode }) {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const statusColor = cluster?.status === 'Healthy'
    ? 'text-sre-green'
    : cluster?.status === 'Degraded'
    ? 'text-sre-yellow'
    : 'text-sre-red'

  const connectionLabel = connected
    ? (mode === 'poll' ? 'LIVE (Polling)' : 'LIVE (WebSocket)')
    : 'CONNECTING...'

  return (
    <header className="h-12 bg-sre-dark/80 backdrop-blur-sm border-b border-sre-border flex items-center justify-between px-4 md:px-6 shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-sre-green animate-pulse' : 'bg-sre-yellow animate-pulse'}`} />
          <span className="text-xs font-medium text-slate-400 mono">
            {connectionLabel}
          </span>
        </div>
        <div className="h-4 w-px bg-sre-border" />
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Server className="w-3.5 h-3.5" />
          <span className="mono">prod-cluster-east-1</span>
        </div>
        <div className="h-4 w-px bg-sre-border hidden md:block" />
        <div className="hidden md:flex items-center gap-2 text-xs">
          <span className="text-slate-500">STATUS:</span>
          <span className={`font-semibold ${statusColor} mono`}>
            {cluster?.status || 'UNKNOWN'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400 mono">
          <Clock className="w-3.5 h-3.5" />
          <span>{time.toLocaleTimeString('en-US', { hour12: false })}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          {connected ? (
            <Wifi className="w-3.5 h-3.5 text-sre-green" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-sre-red" />
          )}
        </div>
      </div>
    </header>
  )
}
