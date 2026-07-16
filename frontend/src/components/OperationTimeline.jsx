import { useEffect, useRef } from 'react'
import {
  AlertTriangle, Shield, ArrowUp, TrendingUp, Server,
  CheckCircle2, Clock, Zap, Info, Activity
} from 'lucide-react'

const categoryConfig = {
  incident: { icon: AlertTriangle, color: 'text-sre-red', bg: 'bg-sre-red/10', border: 'border-sre-red/30', glow: 'shadow-[0_0_12px_rgba(239,68,68,0.3)]' },
  alert: { icon: Zap, color: 'text-sre-yellow', bg: 'bg-sre-yellow/10', border: 'border-sre-yellow/30', glow: 'shadow-[0_0_12px_rgba(245,158,11,0.3)]' },
  recovery: { icon: Shield, color: 'text-sre-green', bg: 'bg-sre-green/10', border: 'border-sre-green/30', glow: 'shadow-[0_0_12px_rgba(16,185,129,0.3)]' },
  deploy: { icon: ArrowUp, color: 'text-cloud-400', bg: 'bg-cloud-400/10', border: 'border-cloud-400/30', glow: 'shadow-[0_0_12px_rgba(56,189,248,0.3)]' },
  scaling: { icon: TrendingUp, color: 'text-sre-purple', bg: 'bg-sre-purple/10', border: 'border-sre-purple/30', glow: 'shadow-[0_0_12px_rgba(139,92,246,0.3)]' },
  system: { icon: Server, color: 'text-slate-400', bg: 'bg-slate-700/30', border: 'border-slate-500/30', glow: '' },
  resolved: { icon: CheckCircle2, color: 'text-sre-green', bg: 'bg-sre-green/10', border: 'border-sre-green/30', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.4)]' },
  info: { icon: Info, color: 'text-cloud-300', bg: 'bg-cloud-300/10', border: 'border-cloud-300/30', glow: '' },
}

function TimelineStep({ step, index, isLatest }) {
  const config = categoryConfig[step.category] || categoryConfig.info
  const Icon = config.icon
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current && isLatest) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [isLatest, index])

  return (
    <div
      ref={ref}
      className="flex items-start gap-4 py-2 animate-step-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex flex-col items-center shrink-0 pt-0.5">
        <div className={`w-8 h-8 rounded-lg ${config.bg} border ${config.border} flex items-center justify-center ${isLatest ? config.glow : ''}`}>
          <Icon className={`w-4 h-4 ${config.color} ${step.category === 'resolved' && isLatest ? 'animate-bounce' : ''}`} />
        </div>
        <div className="w-px h-6 bg-sre-border/50 mt-1" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 mono font-medium">{step.time}</span>
          <span className={`text-[9px] px-1.5 py-0.5 rounded ${config.bg} ${config.color} font-medium uppercase`}>
            {step.category}
          </span>
        </div>
        <p className={`text-sm mt-0.5 ${step.category === 'resolved' ? 'text-sre-green font-semibold' : 'text-slate-200'}`}>
          {step.message}
        </p>
      </div>
      <div className="shrink-0 pt-1">
        <div className={`w-2 h-2 rounded-full ${isLatest ? 'bg-white animate-pulse' : config.bg.replace('/10', '')}`} />
      </div>
    </div>
  )
}

export default function OperationTimeline({ steps, isActive, completedTimelines, onDone }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!isActive && completedTimelines.length > 0) {
      const timer = setTimeout(() => {
        if (onDone) onDone()
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [isActive, completedTimelines, onDone])

  if (steps.length === 0 && !isActive) return null

  return (
    <div className="bg-sre-card border border-sre-border rounded-xl overflow-hidden" style={{ animationDelay: '0ms' }}>
      <div className="px-4 py-3 border-b border-sre-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isActive ? (
            <Activity className="w-4 h-4 text-sre-green animate-pulse" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-sre-green" />
          )}
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            {isActive ? 'Operation in Progress' : 'Operation Complete'}
          </span>
        </div>
        {isActive && (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-sre-green animate-pulse" />
            <span className="text-[10px] text-sre-green mono">LIVE</span>
          </div>
        )}
      </div>
      <div className="p-4 max-h-[500px] overflow-auto" ref={containerRef}>
        {steps.map((step, i) => (
          <TimelineStep
            key={`${step.timeline_id}-${step.step_num}`}
            step={step}
            index={i}
            isLatest={i === steps.length - 1}
          />
        ))}
        {isActive && (
          <div className="flex items-center gap-2 py-2 text-slate-500">
            <div className="w-2 h-2 rounded-full bg-slate-500 animate-pulse" />
            <span className="text-xs mono">Waiting for next step...</span>
          </div>
        )}
      </div>
    </div>
  )
}
