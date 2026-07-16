import {
  LayoutDashboard, Activity, Terminal, Clock, AlertTriangle,
  Bell, Shield, Server, Cloud, ChevronRight, Boxes
} from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Cluster Overview', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Monitoring', icon: Activity },
  { id: 'operations', label: 'Operations', icon: Terminal },
  { id: 'events', label: 'Event Stream', icon: Clock },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'alerts', label: 'Alerts', icon: Bell },
]

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="w-64 bg-sre-dark border-r border-sre-border flex flex-col h-full shrink-0">
      <div className="p-4 border-b border-sre-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sre-green to-cloud-500 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide">CLOUDGUARDIAN</h1>
            <p className="text-[10px] text-slate-400 tracking-widest uppercase">SRE Platform</p>
          </div>
        </div>
      </div>

      <div className="p-3 border-b border-sre-border">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-sre-darker/60 text-xs">
          <Cloud className="w-3.5 h-3.5 text-cloud-400" />
          <span className="text-slate-400">Production Cluster</span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activePage === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group ${
                isActive
                  ? 'bg-sre-green/10 text-sre-green border border-sre-green/20'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-sre-green' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="flex-1 text-left">{item.label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-sre-green/60" />}
            </button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-sre-border">
        <div className="bg-sre-darker/60 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Boxes className="w-3.5 h-3.5" />
            <span>Kubernetes v1.28</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Server className="w-3.5 h-3.5" />
            <span>3 Nodes / 15 Pods</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
