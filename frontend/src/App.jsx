import { useState } from 'react'
import { useWebSocket, useOperations } from './hooks'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Monitoring from './components/Monitoring'
import OperationsPanel from './components/OperationsPanel'
import EventsTimeline from './components/EventsTimeline'
import Incidents from './components/Incidents'
import Alerts from './components/Alerts'
import Header from './components/Header'

function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const { events, cluster, connected, mode, timelineSteps, timelineActive, completedTimelines } = useWebSocket()
  const { execute, loading, operationRunning, markOperationDone } = useOperations()

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard cluster={cluster} events={events} />
      case 'monitoring':
        return <Monitoring cluster={cluster} />
      case 'operations':
        return (
          <OperationsPanel
            execute={execute}
            loading={loading}
            operationRunning={operationRunning}
            markOperationDone={markOperationDone}
            timelineSteps={timelineSteps}
            timelineActive={timelineActive}
            completedTimelines={completedTimelines}
          />
        )
      case 'events':
        return <EventsTimeline events={events} />
      case 'incidents':
        return <Incidents incidents={[]} />
      case 'alerts':
        return <Alerts alerts={[]} />
      default:
        return <Dashboard cluster={cluster} events={events} />
    }
  }

  return (
    <div className="flex h-screen bg-sre-darker overflow-hidden">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header connected={connected} cluster={cluster} mode={mode} />
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default App
